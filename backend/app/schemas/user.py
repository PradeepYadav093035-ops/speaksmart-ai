"""User profile schemas.

Notice that password hashes are never included in response schemas.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class UserResponse(BaseModel):
    """Safe public representation of a user profile."""

    id: int
    full_name: str
    email: EmailStr
    learning_goal: str | None = None
    is_active: bool = True
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class UserUpdateRequest(BaseModel):
    """Fields a student can update on their own profile."""

    full_name: str | None = Field(default=None, min_length=2, max_length=100)
    learning_goal: str | None = Field(default=None, max_length=200)

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        trimmed = value.strip()
        if len(trimmed) < 2:
            raise ValueError("Full name must be at least 2 characters long.")
        return trimmed
