"""Unit tests for the SQLAlchemy User ORM model.

Uses an isolated in-memory SQLite database so no live MySQL connection is needed.
"""

from datetime import datetime, timezone

import pytest
from sqlalchemy import Boolean, DateTime, Integer, String, create_engine, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, sessionmaker

from app.core.security import hash_password, verify_password
from app.database.base import Base
from app.models import User
from app.schemas.user import UserResponse


@pytest.fixture()
def db_session() -> Session:
    """Provide a clean in-memory SQLite session with tables created for each test."""
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(bind=engine)
    session_local = sessionmaker(bind=engine, class_=Session, expire_on_commit=False)

    with session_local() as session:
        yield session

    engine.dispose()


def test_user_table_metadata_and_columns() -> None:
    assert "users" in Base.metadata.tables
    table = User.__table__

    columns = table.columns
    assert set(columns.keys()) == {
        "id",
        "full_name",
        "email",
        "password_hash",
        "learning_goal",
        "role",
        "is_active",
        "email_verified",
        "created_at",
        "updated_at",
    }

    assert isinstance(columns["id"].type, Integer)
    assert columns["id"].primary_key is True

    assert isinstance(columns["full_name"].type, String)
    assert columns["full_name"].type.length == 100
    assert columns["full_name"].nullable is False

    assert isinstance(columns["email"].type, String)
    assert columns["email"].type.length == 255
    assert columns["email"].nullable is False
    assert columns["email"].unique is True
    assert columns["email"].index is True

    assert isinstance(columns["password_hash"].type, String)
    assert columns["password_hash"].type.length == 255
    assert columns["password_hash"].nullable is False

    assert isinstance(columns["learning_goal"].type, String)
    assert columns["learning_goal"].type.length == 200
    assert columns["learning_goal"].nullable is True

    assert isinstance(columns["role"].type, String)
    assert columns["role"].type.length == 20
    assert columns["role"].nullable is False

    assert isinstance(columns["is_active"].type, Boolean)
    assert columns["is_active"].nullable is False

    assert isinstance(columns["email_verified"].type, Boolean)
    assert columns["email_verified"].nullable is False

    assert isinstance(columns["created_at"].type, DateTime)
    assert columns["created_at"].type.timezone is True
    assert columns["created_at"].nullable is False

    assert isinstance(columns["updated_at"].type, DateTime)
    assert columns["updated_at"].type.timezone is True
    assert columns["updated_at"].nullable is False


def test_create_user_applies_defaults_and_utc_timestamps(db_session: Session) -> None:
    raw_password = "StrongPassword1"
    user = User(
        full_name="Aarav Sharma",
        email="aarav@example.com",
        password_hash=hash_password(raw_password),
    )

    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    saved = db_session.execute(
        select(User).where(User.email == "aarav@example.com")
    ).scalar_one()

    assert saved.id is not None
    assert saved.full_name == "Aarav Sharma"
    assert saved.learning_goal is None
    assert saved.role == "student"
    assert saved.is_active is True
    assert saved.email_verified is False
    assert saved.password_hash != raw_password
    assert verify_password(raw_password, saved.password_hash) is True
    assert isinstance(saved.created_at, datetime)
    assert isinstance(saved.updated_at, datetime)


def test_user_email_must_be_unique(db_session: Session) -> None:
    first = User(
        full_name="First Student",
        email="duplicate@example.com",
        password_hash=hash_password("Password1"),
    )
    second = User(
        full_name="Second Student",
        email="duplicate@example.com",
        password_hash=hash_password("Password2"),
    )

    db_session.add(first)
    db_session.commit()

    db_session.add(second)
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_user_updated_at_changes_on_update(db_session: Session) -> None:
    earlier = datetime(2025, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
    user = User(
        full_name="Priya Nair",
        email="priya@example.com",
        password_hash=hash_password("SecurePass1"),
        created_at=earlier,
        updated_at=earlier,
    )
    db_session.add(user)
    db_session.commit()

    user.learning_goal = "Crack placement HR interviews"
    db_session.commit()
    db_session.refresh(user)

    # SQLite drops tzinfo on round-trip, so compare naive UTC values
    assert user.updated_at.replace(tzinfo=None) > earlier.replace(tzinfo=None)


def test_user_repr_hides_password_hash() -> None:
    hashed = hash_password("HiddenPass1")
    user = User(
        id=7,
        full_name="Test Student",
        email="test@example.com",
        password_hash=hashed,
    )
    rendered = repr(user)
    assert "test@example.com" in rendered
    assert hashed not in rendered
    assert "HiddenPass1" not in rendered


def test_user_maps_cleanly_to_user_response_schema(db_session: Session) -> None:
    user = User(
        full_name="Rohan Verma",
        email="rohan@example.com",
        password_hash=hash_password("ValidPass9"),
        learning_goal="Improve fluency",
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    response = UserResponse.model_validate(user)
    dumped = response.model_dump()

    assert dumped["id"] == user.id
    assert dumped["full_name"] == "Rohan Verma"
    assert dumped["email"] == "rohan@example.com"
    assert dumped["learning_goal"] == "Improve fluency"
    assert dumped["is_active"] is True
    assert "password_hash" not in dumped
    assert "password" not in dumped
