"""Liveness endpoint required by API_SPECIFICATION.md."""
from datetime import datetime, timezone

from fastapi import APIRouter

from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health() -> HealthResponse:
    """Return process liveness without coupling the skeleton to database startup."""
    return HealthResponse(status="ok", timestamp=datetime.now(timezone.utc))
