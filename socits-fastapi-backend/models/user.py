from sqlmodel import SQLModel, Field
from pydantic import EmailStr
from fastapi import Form
from typing import Annotated

class Validate_User(SQLModel):
    email : EmailStr = Field(max_length=50)
    password : str = Field(min_length=8) 
    role : str 

class New_User(SQLModel):
    email : str
    password : str
    role : str = Field(default = "Unverified")

class New_User_Form(SQLModel):
    email : str 
    password : str
    role : str = Field(default = "Unverified")

class Public_User(SQLModel):
    id : int
    email : str
    role : str


