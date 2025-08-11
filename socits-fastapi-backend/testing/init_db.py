from db_interface.session import get_session
from db_interface.scheme.user import User_Role, User 


def init_test_db():
    _init_roles()

def _init_roles():
    admin_role = User_Role(roleName="Admin")
    verified_role = User_Role(roleName="Verified User")

    session = get_session()
    
