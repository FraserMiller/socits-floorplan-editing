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

async def get_all_users():
    """Get all users from the database"""
    for sesh in get_session():
        statement = select(User)
        results = sesh.exec(statement).all()
        return results
    return []

async def init_test_users():
    print("Starting DB init")

    SQLModel.__table_args__ = {"extend_existing": True}

    # Check if roles already exist, create only if they don't
    admin_role = await get_role("Admin")
    if not admin_role:
        admin_role = User_Role(roleName="Admin")
        for sesh in get_session():
            sesh.add(admin_role)
            sesh.commit()
            print("Created Admin role")

    verified_role = await get_role("Verified")
    if not verified_role:
        verified_role = User_Role(roleName="Verified")
        for sesh in get_session():
            sesh.add(verified_role)
            sesh.commit()
            print("Created Verified role")

    unverified_role = await get_role("Unverified")
    if not unverified_role:
        unverified_role = User_Role(roleName="Unverified")
        for sesh in get_session():
            sesh.add(unverified_role)
            sesh.commit()
            print("Created Unverified role")

    # Check if users already exist, create only if they don't
    user1 = await get_user("joe@email.com")
    if not user1:
        user1_model = user_models.Validate_User(email = "joe@email.com", password= "joepass123", role= "Admin")
        await create_user(user1_model)
        print("Created admin user: joe@email.com")

    user2 = await get_user("smith@email.com")
    if not user2:
        user2_model = user_models.Validate_User(email = "smith@email.com", password= "smithpass123", role= "Verified")
        await create_user(user2_model)
        print("Created verified user: smith@email.com")

    user3 = await get_user("jane@emai.com")
    if not user3:
        user3_model = user_models.Validate_User(email = "jane@emai.com", password= "janepass123", role= "Unverified")
        await create_user(user3_model)
        print("Created unverified user: jane@emai.com")

    print("DB init completed successfully")
    

    
