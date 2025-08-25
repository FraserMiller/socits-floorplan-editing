from sqlmodel import Field, SQLModel, Relationship, Column, LargeBinary, select
from db_interface.session import get_session
from argon2 import PasswordHasher
from os import urandom 
from pydantic import EmailStr
from models import user as user_models

print("Creating user roles table...")
class User_Role(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    roleName: str = Field(unique=True)
    users: list["User"] = Relationship(back_populates="user_role")

print("Creating Users table...")
class User(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    email : EmailStr = Field(unique=True)
    user_role_id: int | None = Field(default= None, foreign_key="user_role.id")
    user_role : User_Role | None = Relationship(back_populates="users", sa_relationship_kwargs={"lazy": "selectin"})

print("Creating user passwords table...")
class User_Password(SQLModel, table=True):
    id : int | None = Field(primary_key=True, default=None)
    user_id : int | None = Field(foreign_key="user.id", default=None)
    password : str
    salt : bytes = Field(sa_column=Column(LargeBinary))

async def get_user(username : str):
    for sesh in get_session():
        statement = select(User).where(User.email == username)
        result = sesh.exec(statement).first()
        return result

async def user_exists(username : str) -> bool:
    result = await get_user(username)
    if result is None:
        return False
    return True


async def get_user_password(user_id : int):
    for sesh in get_session():
        statement = select(User_Password).where(User_Password.user_id == user_id)
        result = sesh.exec(statement).first()
        if result:
            return result
        return None

async def generate_password(password: str) -> User_Password:
    pass_salt = urandom(16)
    pass_hash = PasswordHasher().hash(password = password, salt=pass_salt)
    return User_Password(password = pass_hash, salt=pass_salt)

async def create_user(new_user :user_models.Validate_User):
    for sesh in get_session():
        statement = select(User_Role).where(User_Role.roleName == new_user.role)
        result = sesh.exec(statement).first()

        if result is None:
            print("User Role not found!")
            return None

        user_info = User(email= new_user.email, user_role= result)
        user_pass =  await generate_password(new_user.password)

        sesh.add(user_info)
        sesh.commit()
        sesh.refresh(user_info)
        user_pass.user_id = user_info.id
        sesh.add(user_pass)
        sesh.commit()
        print(f"Created user {user_info.email}")
        return user_info

async def get_role(role_name : str):
    for sesh in get_session():
        statement = select(User_Role).where(User_Role.roleName == role_name)
        result = sesh.exec(statement).first()
        if result:
            return result
    return None

async def init_test_users():
    print("Starting DB init")

    SQLModel.__table_args__ = {"extend_existing": True}

    admin_role = User_Role(roleName="Admin")
    verified_role = User_Role(roleName="Verified")
    unverified_role = User_Role(roleName="Unverified")

    user1 = user_models.Validate_User(email = "joe@email.com", password= "joepass123", role= "Admin")
    user2 = user_models.Validate_User(email = "smith@email.com", password= "smithpass123", role= "Verified")
    user3 = user_models.Validate_User(email = "jane@emai.com", password= "janepass123", role= "Unverified")

    for sesh in get_session():
        sesh.add(admin_role)
        sesh.add(verified_role)
        sesh.add(unverified_role)
        sesh.commit()

    await create_user(user1)
    await create_user(user2)
    await create_user(user3)
    

    
