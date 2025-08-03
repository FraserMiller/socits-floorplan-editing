from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

from argon2 import PasswordHasher
from typing import Annotated
from pydantic import BaseModel
from sqlmodel import SQLModel,create_engine 
from db_interface.constants import DB_URL

# Initiates FASTAPI instance
app = FastAPI()

# Initiats DB instance
engine = create_engine(DB_URL, echo=True)
SQLModel.metadata.create_all(engine)


# Secret key used for JWT token signing
JWT_KEY = "replace me with EdDSA"
# Secret key used for peppering password table 
PEPPER = "make this a secure enviroment var maybe?"

#CORS config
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

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/token")
async def login(form_data : Annotated[OAuth2PasswordRequestForm, Depends()]):
    print("login attempt:" + form_data.username)
    token= "fake token"
    return {"token": token}
