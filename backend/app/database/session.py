"""SQLAlchemy engine and session lifecycle."""
from __future__ import annotations

import os
from collections.abc import Generator

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

load_dotenv("../.env")

def database_url() -> str:
    """Return the configured database URL, with a local-safe development default."""
    url = os.getenv("DATABASE_URL", "sqlite:///./athena_dev.db")

    if url.startswith("postgresql://"):
        url = url.replace("postgresql://", "postgresql+psycopg://", 1)

    return url


def _engine_options(url: str) -> dict:
    # SQLite needs this for FastAPI's multi-threaded TestClient; PostgreSQL does not.
    return {"connect_args": {"check_same_thread": False}} if url.startswith("sqlite") else {}


engine = create_engine(database_url(), pool_pre_ping=True, **_engine_options(database_url()))
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


def get_session() -> Generator[Session, None, None]:
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()


def initialize_database() -> None:
    """Create the MVP schema. Alembic can replace this for a post-hackathon migration flow."""
    # Import registers all model metadata before create_all is evaluated.
    from app import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
