"""Authentication request and response schemas.

Validation rules align with the frontend auth forms (frontend/auth.js).
"""

import re

from pydantic import BaseModel, EmailStr, Field, field_validator


class RegisterRequest(BaseModel):
    """Data required to register a new student account."""

    full_name: str = Field(..., min_length=2, max_length=100, examples=["Aarav Sharma"])
    email: EmailStr = Field(..., examples=["student@example.com"])
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("full_name")
    @classmethod
    def clean_full_name(cls, value: str) -> str:
        trimmed = value.strip()
        if len(trimmed) < 2:
            raise ValueError("Full name must be at least 2 characters long.")
        return trimmed

    @field_validator("password")
    @classmethod
    def require_letter_and_number(cls, value: str) -> str:
        if not re.search(r"[A-Za-z]", value) or not re.search(r"\d", value):
            raise ValueError("Password must include at least one letter and one number.")
        return value


class LoginRequest(BaseModel):
    """Data required to authenticate an existing user."""

    email: EmailStr = Field(..., examples=["student@example.com"])
    password: str = Field(..., min_length=1, max_length=128)


class TokenResponse(BaseModel):
    """JWT access token returned after a successful login."""

    access_token: str
    token_type: str = "bearer"
    expires_in_minutes: int
