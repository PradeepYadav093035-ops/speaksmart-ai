"""SQLAlchemy 2.x declarative base class.

Future ORM models (users, learning activities, skill progress) will inherit
from `Base` so Alembic can detect and migrate them cleanly.
No application tables are defined in this milestone.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Shared declarative base for all SQLAlchemy ORM models."""
