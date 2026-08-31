from fastapi import APIRouter

from app.services.health_service import HealthStatus, get_health

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthStatus)
async def health() -> HealthStatus:
    """HTTP adapter over the shared health service."""
    return get_health()
