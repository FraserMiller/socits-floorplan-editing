from sqlalchemy import URL
#URL must follow a spesific format, see https://docs.sqlalchemy.org/en/14/core/engines.html for details
_DB_NAME = "postgresql"
_DB_DRIVER = "pyscopg2"
_DB_PASSWORD = "example"
_DB_USERNAME = "postgres"
_DB_HOST = "0.0.0.0"
_DB_PORT = 5432 
_DB_FILE = "socits_db"

DB_URL = URL.create(
        drivername=_DB_NAME,
        username= _DB_USERNAME,
        password= _DB_PASSWORD,
        host=_DB_HOST,
        port=_DB_PORT,
        database=_DB_FILE
        )
