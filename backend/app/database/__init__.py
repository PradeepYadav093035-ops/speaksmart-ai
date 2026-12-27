"""Database package for SpeakSmart AI (SQLAlchemy 2.x + MySQL/PyMySQL)."""

from app.database.base import Base
from app.database.connection import (
    check_database_connection,
    dispose_engine,
    get_db,
    get_engine,
    get_session_factory,
)

__all__ = [
    "Base",
    "check_database_connection",
    "dispose_engine",
    "get_db",
    "get_engine",
    "get_session_factory",
]
