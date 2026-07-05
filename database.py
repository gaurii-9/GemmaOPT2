import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from dotenv import load_dotenv

load_dotenv()

# We default to a local SQLite database if no DATABASE_URL is provided.
# For Hugging Face Spaces production, provide a PostgreSQL/Supabase URL via Secrets.
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./gemmaopt.db")

# SQLite needs check_same_thread=False, but Postgres doesn't.
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
