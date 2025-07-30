from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

from argon2 import PasswordHasher
from typing import Annotated
from pydantic import BaseModel

app = FastAPI()

# Secret key used for JWT token signing
JWT_KEY = "replace me with EdDSA"
# Secret key used for peppering password table 
PEPPER = "make this a secure enviroment var maybe?"

#CORS config
origins= [
        "http://localhost:3000",
        "http://localhost"
        ]
origins_regex = "http://localhost:[0-9]{1,5}"
        
app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_origin_regex=origins_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"]
        )

Oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
password_hasher = PasswordHasher() # Argon2

# Model for reading user info from frontend
class UserLogin(BaseModel):
    email_hashed: str
    password_hashed: str
# Extention of UserLogin model to hold password salt on DB entries
class UserLoginDb(UserLogin):
    salt: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None=None

# Takes password, salt and stored_password
# returns: 
#   TRUE if hash(hash(password+salt)+pepper) matches sorted_password
#   FALSE otherwise
def verify_password(passwrd: str, salt: str,stored_passwrd: str) -> bool:
    try:
        passwrd_salted = password_hasher.hash(f'{passwrd}{salt}')    
        result = password_hasher.verify(password_hasher.hash(f'{passwrd_salted}{PEPPER}'),stored_passwrd)
        return result 
    except: 
        return False


def get_user_login_info(email: str) -> UserLoginDb | None:
    return None

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/token")
async def login(token : Annotated[str, Depends(Oauth2_scheme)]):
    print(token)
    return {"token": token} 

