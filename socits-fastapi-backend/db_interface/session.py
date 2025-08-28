from sqlmodel import create_engine, Session
from db_interface.db_url import DB_URL

engine = create_engine(DB_URL,echo=False)

def get_session():
    with Session(engine) as session:
        yield session

