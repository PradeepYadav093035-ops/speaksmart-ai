"""Entry point for the SpeakSmart AI FastAPI backend.

Run locally from the backend/ directory with:
    uvicorn app.main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.health import router as health_router
from app.core.config import settings


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "Backend API for SpeakSmart AI — an English communication and "
            "interview preparation platform for college students and freshers."
        ),
    )

    # Allow only explicitly configured local origins (no wildcard credentials)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Register active Step 2A routes
    application.include_router(health_router)

    return application


app = create_app()
