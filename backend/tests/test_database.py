"""Unit tests for SQLAlchemy 2.x database configuration and session handling.

These tests use an isolated in-memory SQLite database and mocking so they do
not require a live MySQL server to run.
"""

from unittest.mock import MagicMock, patch

import pytest
from sqlalchemy import text
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import DeclarativeBase, Session

from app.database import (
    Base,
    check_database_connection,
    dispose_engine,
    get_db,
    get_engine,
    get_session_factory,
)


def teardown_function() -> None:
    """Reset any cached global engine/session state after each test."""
    dispose_engine()


def test_base_is_sqlalchemy_declarative_base() -> None:
    assert issubclass(Base, DeclarativeBase)


def test_get_engine_raises_when_database_url_missing() -> None:
    with patch("app.database.connection.settings") as mock_settings:
        mock_settings.database_url = ""
        with pytest.raises(RuntimeError, match="DATABASE_URL"):
            get_engine()


def test_check_connection_returns_safe_error_when_url_missing() -> None:
    with patch("app.database.connection.settings") as mock_settings:
        mock_settings.database_url = "   "
        ok, message = check_database_connection()

    assert ok is False
    assert message == "Database configuration is missing."


def test_check_connection_succeeds_with_in_memory_database() -> None:
    test_engine = get_engine("sqlite+pysqlite:///:memory:")
    try:
        ok, message = check_database_connection(engine=test_engine)
        assert ok is True
        assert message == "Database connection successful."
    finally:
        test_engine.dispose()


def test_check_connection_does_not_leak_credentials_on_failure() -> None:
    sensitive_marker = "super-secret-placeholder"
    mock_engine = MagicMock()
    mock_engine.connect.side_effect = OperationalError(
        statement="SELECT 1",
        params={},
        orig=Exception(f"Access denied using password '{sensitive_marker}'"),
    )

    ok, message = check_database_connection(engine=mock_engine)

    assert ok is False
    assert message == "Database connection failed."
    assert sensitive_marker not in message
    assert "Access denied" not in message


def test_get_session_factory_executes_query() -> None:
    test_engine = get_engine("sqlite+pysqlite:///:memory:")
    try:
        session_local = get_session_factory(engine=test_engine)
        with session_local() as session:
            assert isinstance(session, Session)
            result = session.execute(text("SELECT 1")).scalar_one()
            assert result == 1
    finally:
        test_engine.dispose()


def test_get_db_yields_session_and_closes_on_exit() -> None:
    mock_session = MagicMock(spec=Session)
    mock_factory = MagicMock(return_value=mock_session)

    with patch("app.database.connection.get_session_factory", return_value=mock_factory):
        generator = get_db()
        yielded = next(generator)
        assert yielded is mock_session

        # Simulate FastAPI finishing the request and exhausting the generator
        with pytest.raises(StopIteration):
            next(generator)

    mock_session.close.assert_called_once()


def test_get_db_closes_session_even_when_endpoint_raises() -> None:
    mock_session = MagicMock(spec=Session)
    mock_factory = MagicMock(return_value=mock_session)

    with patch("app.database.connection.get_session_factory", return_value=mock_factory):
        generator = get_db()
        next(generator)

        with pytest.raises(ValueError, match="boom"):
            generator.throw(ValueError("boom"))

    mock_session.close.assert_called_once()
