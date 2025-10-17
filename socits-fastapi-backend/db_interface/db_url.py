from sqlalchemy import URL
from env_util import get_env_var
#URL must follow a spesific format, see https://docs.sqlalchemy.org/en/14/core/engines.html for details

_db_name = get_env_var("DB_NAME")
_db_username = get_env_var("DB_USERNAME")
_db_host = get_env_var("DB_HOST") 
_db_port = get_env_var("DB_PORT")
_db_file = get_env_var("DB_FILE")
_db_password = get_env_var("DB_PASS")


DB_URL = URL.create(
        drivername=_db_name,
        username= _db_username,
        password= _db_password,
        host=_db_host,
        port=int(_db_port),
        database=_db_file
        )

