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

from db_interface.user import get_user, get_user_password, init_test_users
from db_interface.db_url import DB_URL 
from models.token import Token, TokenPayload

# Initiates FASTAPI instance
@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = create_engine(DB_URL)
    SQLModel.metadata.create_all(engine)
    init_test_users()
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


def verify_password(passwrd: str, slt: bytes,stored_passwrd: str) -> bool:
    result = password_hasher.hash(password=passwrd,salt=slt) == stored_passwrd
    return result 

def verify_user(username: str, password : str):
    res_get_user = get_user(username)
    if res_get_user == None or res_get_user.id == None:
        print(f"User \"{username}\" not found!")
        return None
    else:
        print(f"User found!: {res_get_user}")
        res_get_user_pass = get_user_password(res_get_user.id)
        if res_get_user_pass == None:
            print("USER PASS NOT FOUND. THIS SHOULD NOT HAPPEN")
            return None
        else:
            user_pass = res_get_user_pass
            if verify_password(stored_passwrd = user_pass.password, passwrd = password, slt = user_pass.salt):
                return res_get_user
            else:
                print("Password validation failed!")
                return None

def create_access_token(username: str, role : str ,expire_delta: timedelta | None):
            
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXP)
    if expire_delta != None:
            expire = datetime.now(timezone.utc) + expire_delta
    
    tpl = TokenPayload(
            sub = username,
            exp = expire,
            role = role,
            )
    tpl_dict = dict(tpl)
    jwt_encoded = jwt.encode(tpl_dict,JWT_KEY,JWT_ALG)
    return jwt_encoded

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/token")
async def login(form_data : Annotated[OAuth2PasswordRequestForm, Depends()]) -> Token:
    user = verify_user(form_data.username, form_data.password)
    if not user :
        raise HTTPException(
                    status_code = status.HTTP_401_UNAUTHORIZED,
                    detail = "Invalid email or password",
                    headers = {"WWW-Authenticate": "Bearer"}
                )
    print(f"Login attempt for {user.email} successful!")
    if user.user_role:
        access_token = create_access_token(username=user.email, role=user.user_role.roleName, expire_delta=None)
        token = Token(access_token = access_token, token_type="bearer")
        print(f"Token: {token}")
        return token
    else:
        raise HTTPException(
                status_code= status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail= "Failed to retreave user role",
                headers = {"WWW-Authenticate": "bearer"},
                )
