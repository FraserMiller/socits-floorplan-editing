from sqlmodel import Field, SQLModel, Relationship, Column, LargeBinary, select
from db_interface.session import get_session
from argon2 import PasswordHasher
from os import urandom 
from sqlalchemy.orm import selectinload

print("Creating user roles table...")
class User_Role(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    roleName: str = Field(unique=True)
    users: list["User"] = Relationship(back_populates="user_role")

print("Creating Users table...")
class User(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    email : str = Field(unique=True)
    user_role_id: int | None = Field(default= None, foreign_key="user_role.id")
    user_role : User_Role | None = Relationship(back_populates="users", sa_relationship_kwargs={"lazy": "selectin"})

print("Creating user passwords table...")
class User_Password(SQLModel, table=True):
    id : int | None = Field(primary_key=True, default=None)
    user_id : int | None = Field(foreign_key="user.id", default=None)
    password : str
    salt : bytes = Field(sa_column=Column(LargeBinary))


def get_user(username : str):
    for sesh in get_session():
        statement = select(User).where(User.email == username)
        result = sesh.exec(statement).first()
        return result

def get_user_password(user_id : int):
    for sesh in get_session():
        statement = select(User_Password).where(User_Password.user_id == user_id)
        result = sesh.exec(statement).first()
        return result

def init_test_users():
    print("Starting DB init")

    SQLModel.__table_args__ = {"extend_existing": True}
    ph = PasswordHasher()

    admin_role = User_Role(roleName="Admin")
    verified_role = User_Role(roleName="Verified User")
    unverified_role = User_Role(roleName="Unverified User")

    user1 = User(email="joe@email.com", user_role=verified_role)
    user2 = User(email="smith@email.com", user_role=admin_role)
    user3 = User(email="jane@email.com", user_role=unverified_role)

    user1_pass_salt = urandom(16)
    user1_pass_hash = ph.hash(password="joepass", salt=user1_pass_salt)
    user1_pass = User_Password(password=user1_pass_hash, salt=user1_pass_salt)

    user2_pass_salt = urandom(16)
    user2_pass_hash = ph.hash(password="smithpass", salt=user2_pass_salt)
    user2_pass = User_Password(password=user2_pass_hash, salt=user2_pass_salt)

    user3_pass_salt = urandom(16)
    user3_pass_hash = ph.hash(password="janepass", salt=user3_pass_salt)
    user3_pass = User_Password(password=user3_pass_hash, salt=user3_pass_salt)

    for sesh in get_session():
        print("Creating roles...")
        
        sesh.add(admin_role)
        sesh.add(verified_role)
        sesh.add(unverified_role)
        sesh.commit()
        print("Roles created")

        print("Creating users...")
        sesh.add(user1)
        sesh.add(user2)
        sesh.add(user3)
        sesh.commit()
        sesh.refresh(user1)
        sesh.refresh(user2)
        sesh.refresh(user3)
        print("Users created")

        user1_pass.user_id = user1.id
        user2_pass.user_id = user2.id
        user3_pass.user_id = user3.id

        print("Creating passwords...")
        sesh.add(user1_pass)
        sesh.add(user2_pass)
        sesh.add(user3_pass)
        sesh.commit()
        print("Passwords created")

        print("All rows added!")



