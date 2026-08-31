import time

from pydantic import BaseModel

from app.core.config import get_settings

_START_TIME = time.monotonic()


class HealthStatus(BaseModel):
    status: str
    uptime_seconds: float
    version: str


def get_health(version: str | None = None) -> HealthStatus:
    """Report service health. Single source of truth for every adapter."""
    resolved_version = version if version is not None else get_settings().version
    return HealthStatus(
        status="ok",
        uptime_seconds=round(time.monotonic() - _START_TIME, 2),
        version=resolved_version,
    )
