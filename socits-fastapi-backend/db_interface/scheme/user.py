from sqlmodel import Field, SQLModel, Relationship, Column, LargeBinary

class User_Role(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    roleName: str = Field(unique=True)
    users: list["User"] = Relationship(back_populates="user_role")

class User(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    email : str = Field(unique=True)
    user_role_id: int | None = Field(default= None, foreign_key="user_role.id")
    user_role : User_Role | None = Relationship(back_populates="users")

class User_Password(SQLModel, table=True):
    id : int | None = Field(primary_key=True, default=None)
    user_id : int | None = Field(foreign_key="user.id", default=None)
    password : str
    salt : bytes = Field(sa_column=Column(LargeBinary))

