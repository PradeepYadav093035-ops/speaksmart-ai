"""SQLAlchemy 2.x ORM model for SpeakSmart AI users.

Security note:
- Always store an Argon2 hash (generated via `app.core.security.hash_password`)
  in `password_hash`. Never store plaintext passwords.
- Never include `password_hash` in API responses or `__repr__`.

Timestamp note:
- MySQL DATETIME columns do not store timezone offsets natively.
  This model consistently generates UTC timestamps via `utc_now()` and
  uses `DateTime(timezone=True)` so application-level timestamps stay UTC.
"""

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, false, func, true
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base


def utc_now() -> datetime:
    """Return the current time in UTC."""
    return datetime.now(timezone.utc)


class User(Base):
    """Database model representing a registered SpeakSmart AI user."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False,
    )
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    learning_goal: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
        default=None,
    )
    role: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="student",
        server_default="student",
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default=true(),
    )
    email_verified: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=False,
        server_default=false(),
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        server_default=func.now(),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=utc_now,
        onupdate=utc_now,
        server_default=func.now(),
    )

    def __repr__(self) -> str:
        return (
            f"<User id={self.id!r} email={self.email!r} "
            f"role={self.role!r} is_active={self.is_active!r}>"
        )
