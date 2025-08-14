from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from contextlib import asynccontextmanager

from argon2 import PasswordHasher
from typing import Annotated

from db_interface.startup import create_tables 
from init_db import init_test_db
# Initiates FASTAPI instance

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load db scheme
    create_tables()
    init_test_db()
    yield

app = FastAPI(lifespan=lifespan)

# Secret key used for JWT token signing
JWT_KEY = "replace me with EdDSA"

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
def verify_password(passwrd: str, slt: bytes,stored_passwrd: str) -> bool:
    try:
        result = password_hasher.verify(password_hasher.hash(password=passwrd,salt=slt),stored_passwrd)
        return result 
    except: 
        return False

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/token")
async def login(form_data : Annotated[OAuth2PasswordRequestForm, Depends()]):

