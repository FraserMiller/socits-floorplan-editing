from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import List 

from argon2 import PasswordHasher
from typing import Annotated
from contextlib import asynccontextmanager
import jwt
from jwt.exceptions import InvalidTokenError
from datetime import timedelta, datetime, timezone
import uvicorn
from sqlmodel import create_engine, SQLModel
from pydantic import ValidationError
from fastapi_mail import FastMail, MessageSchema, MessageType

from db_interface import user as user_db
from db_interface import layout as layout_db
from db_interface.db_url import DB_URL 
import models
import models.layout as layout_models
import mail

# Initiates FASTAPI instance
@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_engine(DB_URL)
    SQLModel.metadata.create_all(engine)
    await user_db.init_test_users()
    yield
    SQLModel.metadata.drop_all(engine)


app = FastAPI(lifespan=lifespan)

if __name__=="__main__":
    print("Starting app")
    uvicorn.run(app, port=8000)

JWT_KEY = "replace me with EdDSA" # Secret key used for JWT token signing
JWT_ALG = "HS256"
JWT_EXP = 15 # default JWT time duration in minutes

#CORS confi
origins= ['http://localhost:3000',]
        
app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"]
        )

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
password_hasher = PasswordHasher() # Argon2


async def verify_password(passwrd: str, slt: bytes,stored_passwrd: str) -> bool:
    result = password_hasher.hash(password=passwrd,salt=slt) == stored_passwrd
    return result 

async def verify_user(username: str, password : str):
    res_get_user = await user_db.get_user(username)
    if res_get_user == None or res_get_user.id == None:
        print(f"User \"{username}\" not found!")
        return None
    else:
        print(f"User found!: {res_get_user}")
        res_get_user_pass = await user_db.get_user_password(res_get_user.id)
        if res_get_user_pass == None:
            print("USER PASS NOT FOUND. THIS SHOULD NOT HAPPEN")
            return None
        else:
            user_pass = res_get_user_pass
            if await verify_password(stored_passwrd = user_pass.password, passwrd = password, slt = user_pass.salt):
                return res_get_user
            else:
                print("Password validation failed!")
                return None

async def create_access_token(username: str, role : str ,expire_delta: timedelta | None):
            
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXP)
    if expire_delta != None:
            expire = datetime.now(timezone.utc) + expire_delta
    
    tpl = models.token.TokenPayload(
            sub = username,
            exp = expire,
            role = role,
            )
    tpl_dict = dict(tpl)
    jwt_encoded = jwt.encode(tpl_dict,JWT_KEY,JWT_ALG)
    return jwt_encoded

async def get_current_user(token : Annotated[str, Depends(oauth2_scheme)]):
    cred_except = HTTPException(
            status_code = status.HTTP_401_UNAUTHORIZED,
            detail = "Issue involving user credentials",
            headers = {"WWW-Authenticate" : "bearer"}
            )
    try:
        payload = dict(jwt.decode(token,key=JWT_KEY, algorithms=[JWT_ALG]))
        email  = payload.get("sub")
        if email is None:
            raise cred_except
    except InvalidTokenError:
        raise cred_except
    user = await user_db.get_user(username = email)
    if user is None:
        raise cred_except
    return user

async def get_current_verified_user(user : Annotated[user_db.User, Depends(get_current_user)]):
    # Double checks that this role exists
    unverified_role = await user_db.get_role("Unverified")
    if unverified_role is None:
        raise HTTPException(
                status_code = status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail = "\"Unverified\" role used for verification check does not exist!",
                headers = {"WWW-Authenticate" : "bearer"}
                )
    else:
        if user.user_role and user.user_role.roleName is "Unverified":
            return None
        return user

#async def create_password_reset_token(username: str, expire_delta: timedelta | None):
#    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXP)
#    if expire_delta != None:
#            expire = datetime.now(timezone.utc) + expire_delta
#
#    rpt = dict(models.token.ResetPassword(
#            sub = username,
#            exp = expire
#            ))
#
#    jwt_encoded = jwt.encode(rpt, JWT_KEY, JWT_ALG)
#    return jwt_encoded


@app.get("/current_user")
async def get_user_dashboard(user : Annotated[user_db.User, Depends(get_current_user)]):
    return {"current_user": user}

@app.post("/token", response_model = models.token.Token)
async def login(form_data : Annotated[OAuth2PasswordRequestForm, Depends()]) -> models.token.Token:
    user = await verify_user(form_data.username, form_data.password)
    if not user :
        raise HTTPException(
                    status_code = status.HTTP_401_UNAUTHORIZED,
                    detail = "Invalid email or password",
                    headers = {"WWW-Authenticate": "Bearer"}
                )
    print(f"Login attempt for {user.email} successful!")
    if user.user_role:
        access_token = await create_access_token(username=user.email, role=user.user_role.roleName, expire_delta=None)
        token = models.token.Token(access_token = access_token, token_type="bearer")
        print(f"Token: {token}")
        return token
    else:
        raise HTTPException(
                status_code= status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail= "Failed to retreave user role",
                headers = {"WWW-Authenticate": "bearer"},
                )

@app.post("/sign_up")
async def sign_up(new_user : models.user.New_User) -> models.user.Public_User:

    try:
        valid_user = models.user.Validate_User.model_validate(new_user)
    except ValidationError as ve:
        print(ve.errors())
        error_deets = models.error.Error_Obj(
                error_type = f"{ve.errors()[0]['type']}",
                error_msg = f"{ve.errors()[0]['msg']}",
                error_loc = f"{await models.error.loc_to_dot_sep(ve.errors()[0]['loc'])}"
                )
        raise HTTPException(
                status_code = status.HTTP_400_BAD_REQUEST,
                detail = error_deets.model_dump(), 
                headers = {"WWW-Authenticate" : "bearer"}
                )
    else:
        if valid_user.role != "Unverified":
            raise HTTPException(
                    status_code = status.HTTP_400_BAD_REQUEST,
                    detail = "Invalid user role. Must be unverified.",
                    headers = {"WWW-Authenticate" : "bearer"}
                    )

        user = await user_db.create_user(valid_user)
        if user and user.id and user.user_role:
            return models.user.Public_User(id = user.id, email= user.email, role=user.user_role.roleName) 
        else:
           raise HTTPException(
                    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail = "Unable to create user due to server error",
                    headers = {"WWW-Authenticate" : "bearer"}
                   )

#@app.get("/forgot_password")
#async def forgot_passowrd(request : models.password_reset.PasswordResetRequest):
#    user = await user_db.get_user(username= request.email)
#    if user:
#        print(f"Password Reset Request: User {request.email} not found, nothing to do...")
#        return None
#
#    token = await create_password_reset_token(username=request.email, expire_delta= None )
#    url = f"http://localhost:8000/reset_password/{token}"
#
#    email = {"reset link" : url}
#
#    message = MessageSchema(
#            subject= "Socits Password Reset",
#            recipients = ["fraser.miller@glasgow.ac.uk"],
#            template_body= email,
#            subtype = MessageType.html
#            )
#
#
#@app.post("/reset_password")
#async def reset_password(token)

# Layout endpoints
@app.get("/layouts", response_model=List[layout_models.Layout_Response])
async def get_user_layouts(user: Annotated[user_db.User, Depends(get_current_user)]):
    """Get all layouts for the current user"""
    layouts = await layout_db.get_user_layouts(user.id)
    return layouts

@app.get("/layouts/{layout_id}", response_model=layout_models.Layout_Response)
async def get_layout(layout_id: int, user: Annotated[user_db.User, Depends(get_current_user)]):
    """Get a specific layout by ID"""
    layout = await layout_db.get_layout_by_id(layout_id, user.id)
    if not layout:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Layout not found"
        )
    return layout

@app.post("/layouts", response_model=layout_models.Layout_Response)
async def create_layout(layout_data: layout_models.Layout_Create, user: Annotated[user_db.User, Depends(get_current_user)]):
    """Create a new layout for the current user"""
    print(f"=== CREATE LAYOUT BACKEND ===")
    print(f"User ID: {user.id}")
    print(f"Layout data: {layout_data}")
    print(f"Layout data model dump: {layout_data.model_dump()}")
    
    try:
        layout = await layout_db.create_layout(user.id, layout_data)
        print(f"Layout created successfully: {layout}")
        return layout
    except Exception as e:
        print(f"Error creating layout: {e}")
        print(f"Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        raise e

@app.put("/layouts/{layout_id}", response_model=layout_models.Layout_Response)
async def update_layout(layout_id: int, layout_data: layout_models.Layout_Update, user: Annotated[user_db.User, Depends(get_current_user)]):
    """Update an existing layout"""
    print(f"=== UPDATE LAYOUT BACKEND ===")
    print(f"Layout ID: {layout_id}")
    print(f"User ID: {user.id}")
    print(f"Layout data: {layout_data}")
    print(f"Layout data model dump: {layout_data.model_dump()}")
    
    try:
        layout = await layout_db.update_layout(layout_id, user.id, layout_data)
        print(f"Layout update result: {layout}")
        
        if not layout:
            print("Layout not found for update")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Layout not found"
            )
        return layout
    except Exception as e:
        print(f"Error updating layout: {e}")
        print(f"Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        raise e

@app.delete("/layouts/{layout_id}")
async def delete_layout(layout_id: int, user: Annotated[user_db.User, Depends(get_current_user)]):
    """Delete a layout"""
    success = await layout_db.delete_layout(layout_id, user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Layout not found"
        )
    return {"message": "Layout deleted successfully"}

    
