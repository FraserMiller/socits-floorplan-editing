from db_interface.session import get_session 
from db_interface.scheme.user import User_Role, User, User_Password

from argon2 import PasswordHasher
from os import urandom 


def init_test_db():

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
        sesh.add(admin_role)
        sesh.add(verified_role)
        sesh.add(unverified_role)
        sesh.commit()

        sesh.add(user1)
        sesh.add(user2)
        sesh.add(user3)
        sesh.commit()
        sesh.refresh(user1)
        sesh.refresh(user2)
        sesh.refresh(user3)

        user1_pass.user_id = user1.id
        user2_pass.user_id = user2.id
        user3_pass.user_id = user3.id

        sesh.add(user1_pass)
        sesh.add(user2_pass)
        sesh.add(user3_pass)
        sesh.commit()



