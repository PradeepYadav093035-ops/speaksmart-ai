"""Health check endpoint to verify the API server is running."""

from fastapi import APIRouter

from app.core.config import settings

router = APIRouter(tags=["Health"])


@router.get("/health", summary="Check API health")
def health_check() -> dict[str, str]:
    """Return basic service status without requiring authentication or a database."""
    return {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.app_env,
        "database": "not_configured",
    }
