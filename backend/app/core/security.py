"""Security helpers for password hashing and JWT access tokens.

- Passwords are hashed with Argon2 via `pwdlib` (never store plaintext passwords).
- JWT tokens are signed and verified via `PyJWT`.
- Secrets are read from environment configuration (`settings.secret_key`),
  never hardcoded in source code.
"""

from datetime import datetime, timedelta, timezone
from typing import Any

import jwt
from pwdlib import PasswordHash

from app.core.config import settings

# Recommended Argon2 password hasher configuration from pwdlib
password_hash = PasswordHash.recommended()


def hash_password(plain_password: str) -> str:
    """Hash a plaintext password using Argon2."""
    if not plain_password:
        raise ValueError("Password must not be empty.")
    return password_hash.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check whether a plaintext password matches a stored Argon2 hash."""
    if not plain_password or not hashed_password:
        return False
    return password_hash.verify(plain_password, hashed_password)


def _resolve_secret_key(secret_key: str | None) -> str:
    """Return the signing key or fail loudly if none is configured."""
    resolved = secret_key if secret_key is not None else settings.secret_key
    if not resolved or not resolved.strip():
        raise RuntimeError(
            "SECRET_KEY is not configured. Set SECRET_KEY in your .env file "
            "before creating or verifying JWT tokens."
        )
    return resolved


def create_access_token(
    subject: str,
    expires_delta: timedelta | None = None,
    secret_key: str | None = None,
    algorithm: str | None = None,
) -> str:
    """Create a signed JWT access token for a user identifier (`sub`)."""
    if not subject or not subject.strip():
        raise ValueError("Token subject must not be empty.")

    key = _resolve_secret_key(secret_key)
    algo = algorithm or settings.jwt_algorithm

    now = datetime.now(timezone.utc)
    lifetime = expires_delta or timedelta(minutes=settings.access_token_expire_minutes)
    expire_at = now + lifetime

    payload: dict[str, Any] = {
        "sub": subject,
        "iat": now,
        "exp": expire_at,
    }
    return jwt.encode(payload, key, algorithm=algo)


def decode_access_token(
    token: str,
    secret_key: str | None = None,
    algorithm: str | None = None,
) -> dict[str, Any]:
    """Decode and validate a signed JWT access token.

    Raises `jwt.InvalidTokenError` (including `ExpiredSignatureError`)
    if the token is invalid, tampered with, or expired.
    """
    key = _resolve_secret_key(secret_key)
    algo = algorithm or settings.jwt_algorithm
    return jwt.decode(token, key, algorithms=[algo])
