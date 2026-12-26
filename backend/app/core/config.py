"""Application settings loaded from environment variables (.env).

No real secrets or database credentials are stored in this file.
Copy backend/.env.example to backend/.env and fill in your local values.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Typed configuration for the SpeakSmart AI API."""

    # General app metadata
    app_name: str = "SpeakSmart AI API"
    app_version: str = "0.1.0"
    app_env: str = "development"
    api_v1_prefix: str = "/api/v1"

    # Comma-separated origins allowed to call the API during local development
    allowed_origins: str = (
        "http://localhost:8000,"
        "http://127.0.0.1:8000,"
        "http://localhost:5500,"
        "http://127.0.0.1:5500"
    )

    # JWT configuration (must be provided via .env before issuing/verifying tokens)
    secret_key: str = ""
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # Reserved for Step 2B (PostgreSQL integration — not used in Step 2A yet)
    database_url: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def allowed_origins_list(self) -> list[str]:
        """Return ALLOWED_ORIGINS as a clean list of origin URLs."""
        return [
            origin.strip()
            for origin in self.allowed_origins.split(",")
            if origin.strip()
        ]


# Shared settings instance used across the application
settings = Settings()
