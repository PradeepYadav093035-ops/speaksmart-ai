"""Tests for password hashing and JWT helper functions."""

import secrets
from datetime import timedelta

import jwt
import pytest

from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hash_and_verify() -> None:
    raw = "StrongPass1"
    hashed = hash_password(raw)

    assert hashed != raw
    assert verify_password(raw, hashed) is True
    assert verify_password("WrongPass9", hashed) is False


def test_hash_password_rejects_empty() -> None:
    with pytest.raises(ValueError):
        hash_password("")


def test_jwt_create_and_decode_roundtrip() -> None:
    # Ephemeral key generated at test runtime (no hardcoded secrets)
    test_secret = secrets.token_urlsafe(32)
    token = create_access_token(
        subject="42",
        expires_delta=timedelta(minutes=5),
        secret_key=test_secret,
    )

    payload = decode_access_token(token, secret_key=test_secret)
    assert payload["sub"] == "42"
    assert "exp" in payload
    assert "iat" in payload


def test_jwt_fails_with_wrong_secret() -> None:
    token = create_access_token(
        subject="42",
        secret_key=secrets.token_urlsafe(32),
    )

    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(token, secret_key=secrets.token_urlsafe(32))


def test_jwt_requires_configured_secret() -> None:
    with pytest.raises(RuntimeError, match="SECRET_KEY"):
        create_access_token(subject="42", secret_key="")
