from sqlalchemy import URL
#URL must follow a spesific format, see https://docs.sqlalchemy.org/en/14/core/engines.html for details
testing = True # should be replaced with env var

_db_name = "postgresql+psycopg2"
_db_username = "postgres"

if testing:
    _db_password = "test"
    _db_host = "test_db"
    _db_port = 5431
    _db_file = "socits_test_db"
else:
    _db_host = "db"
    _db_port = 5432 
    _db_file = "socits_db"
    _db_password = "example"


DB_URL = URL.create(
        drivername=_db_name,
        username= _db_username,
        password= _db_password,
        host=_db_host,
        port=_db_port,
        database=_db_file
        )


