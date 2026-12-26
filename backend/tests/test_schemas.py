"""Tests for Pydantic request/response schemas."""

from datetime import datetime, timezone

import pytest
from pydantic import ValidationError

from app.schemas.auth import LoginRequest, RegisterRequest
from app.schemas.dashboard import ActivityCreateRequest, SkillProgressItem
from app.schemas.user import UserResponse


def test_register_request_valid() -> None:
    payload = RegisterRequest(
        full_name="  Aarav Sharma  ",
        email="student@example.com",
        password="Password1",
    )
    assert payload.full_name == "Aarav Sharma"
    assert payload.email == "student@example.com"


def test_register_request_rejects_short_name() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(full_name="A", email="student@example.com", password="Password1")


def test_register_request_rejects_weak_password() -> None:
    # Missing number
    with pytest.raises(ValidationError):
        RegisterRequest(
            full_name="Aarav Sharma",
            email="student@example.com",
            password="OnlyLettersPassword",
        )
    # Too short
    with pytest.raises(ValidationError):
        RegisterRequest(
            full_name="Aarav Sharma",
            email="student@example.com",
            password="Ab1",
        )


def test_login_request_rejects_invalid_email() -> None:
    with pytest.raises(ValidationError):
        LoginRequest(email="not-an-email", password="any-password")


def test_user_response_omits_password_hash() -> None:
    user = UserResponse(
        id=1,
        full_name="Aarav Sharma",
        email="student@example.com",
        learning_goal="Placement prep",
        created_at=datetime.now(timezone.utc),
    )
    dumped = user.model_dump()
    assert "password" not in dumped
    assert "password_hash" not in dumped


def test_dashboard_schemas_validate_ranges() -> None:
    activity = ActivityCreateRequest(
        title="Mock HR Interview",
        category="Interview",
        duration_minutes=20,
    )
    assert activity.category == "Interview"

    with pytest.raises(ValidationError):
        ActivityCreateRequest(title="Bad Entry", category="Unknown", duration_minutes=15)

    with pytest.raises(ValidationError):
        SkillProgressItem(name="Grammar", score_percent=120, stage_label="Invalid")
