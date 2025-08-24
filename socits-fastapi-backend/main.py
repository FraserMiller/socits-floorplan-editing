from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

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
from db_interface.db_url import DB_URL 
import models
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

Oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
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

async def create_password_reset_token(username: str, expire_delta: timedelta | None):
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXP)
    if expire_delta != None:
            expire = datetime.now(timezone.utc) + expire_delta

    rpt = dict(models.token.ResetPassword(
            sub = username,
            exp = expire
            ))

    jwt_encoded = jwt.encode(rpt, JWT_KEY, JWT_ALG)
    return jwt_encoded


@app.get("/")
async def root():
    return {"message": "Hello World"}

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

# TODO add security to this so ppl cant just send jsons with random admins
@app.post("/create_user")
async def create_user(new_user : models.user.New_User) -> models.user.Public_User:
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
       user = await user_db.create_user(valid_user) 
       if user and user.id and user.user_role:
           return models.user.Public_User(id = user.id, email= user.email, role=user.user_role.roleName) 
       else:
           raise HTTPException(
                    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail = "Unable to create user due to server error",
                    headers = {"WWW-Authenticate" : "bearer"}
                   )

@app.get("/forgot_password")
async def forgot_passowrd(request : models.password_reset.PasswordResetRequest):
    user = await user_db.get_user(username= request.email)
    if user:
        print(f"Password Reset Request: User {request.email} not found, nothing to do...")
        return None

    token = await create_password_reset_token(username=request.email, expire_delta= None )
    url = f"http://localhost:8000/reset_password/{token}"

    email = {"reset link" : url}

    message = MessageSchema(
            subject= "Socits Password Reset",
            recipients = ["fraser.miller@glasgow.ac.uk"],
            template_body= email,
            subtype = MessageType.html
            )


@app.post("/reset_password")
async def reset_password(token)


    
