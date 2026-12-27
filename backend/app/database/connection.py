"""SQLAlchemy 2.x database engine, session factory, and FastAPI dependency.

- Reads `DATABASE_URL` securely from environment settings (backend/.env).
- Never hardcodes database usernames, passwords, or connection strings.
- Never exposes credentials or raw driver details in errors or logs.
- Uses lazy initialization so importing this module works even before
  DATABASE_URL is configured (for example, during isolated unit tests).
"""

from collections.abc import Generator
import logging

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings

logger = logging.getLogger(__name__)

# Lazily initialized shared engine and session factory
_engine: Engine | None = None
_session_factory: sessionmaker[Session] | None = None


def _resolve_database_url(database_url: str | None = None) -> str:
    """Return a configured database URL or raise a safe RuntimeError."""
    resolved = database_url if database_url is not None else settings.database_url
    if not resolved or not resolved.strip():
        raise RuntimeError(
            "DATABASE_URL is not configured. Set DATABASE_URL in backend/.env."
        )
    return resolved.strip()


def get_engine(database_url: str | None = None) -> Engine:
    """Return the shared SQLAlchemy Engine, creating it on first use.

    Passing an explicit `database_url` creates a standalone Engine without
    replacing the shared application engine (useful for isolated tests).
    """
    if database_url is not None:
        return create_engine(
            _resolve_database_url(database_url),
            pool_pre_ping=True,
            pool_recycle=1800,
        )

    global _engine
    if _engine is None:
        _engine = create_engine(
            _resolve_database_url(),
            pool_pre_ping=True,
            pool_recycle=1800,
        )
    return _engine


def get_session_factory(engine: Engine | None = None) -> sessionmaker[Session]:
    """Return a SQLAlchemy `sessionmaker` bound to the active Engine."""
    if engine is not None:
        return sessionmaker(
            bind=engine,
            autocommit=False,
            autoflush=False,
            expire_on_commit=False,
            class_=Session,
        )

    global _session_factory
    if _session_factory is None:
        _session_factory = sessionmaker(
            bind=get_engine(),
            autocommit=False,
            autoflush=False,
            expire_on_commit=False,
            class_=Session,
        )
    return _session_factory


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency that yields a database session and always closes it."""
    session_local = get_session_factory()
    db: Session = session_local()
    try:
        yield db
    finally:
        db.close()


def check_database_connection(engine: Engine | None = None) -> tuple[bool, str]:
    """Test database connectivity with a lightweight `SELECT 1` query.

    Returns `(True, message)` on success or `(False, safe_message)` on failure.
    Never exposes database passwords, usernames, or full connection URLs.
    """
    try:
        target_engine = engine if engine is not None else get_engine()
        with target_engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return True, "Database connection successful."
    except RuntimeError:
        return False, "Database configuration is missing."
    except (SQLAlchemyError, OSError) as exc:
        logger.error("Database connectivity check failed (%s).", type(exc).__name__)
        return False, "Database connection failed."


def dispose_engine() -> None:
    """Dispose the shared Engine and clear cached session state."""
    global _engine, _session_factory
    if _engine is not None:
        _engine.dispose()
    _engine = None
    _session_factory = None
