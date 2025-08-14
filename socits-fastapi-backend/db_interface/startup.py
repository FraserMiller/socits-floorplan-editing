from sqlmodel import create_engine, SQLModel
from .constants import DB_URL

def create_tables():
    # Initiats DB instance
    engine = create_engine(DB_URL, echo=True)
    SQLModel.metadata.create_all(engine)
