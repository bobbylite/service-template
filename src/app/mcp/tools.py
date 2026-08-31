from fastmcp import FastMCP

from app.core.config import get_settings
from app.services.health_service import HealthStatus, get_health

mcp: FastMCP[None] = FastMCP(get_settings().app_name)


@mcp.tool
def health_check() -> HealthStatus:
    """Report service health, uptime, and version."""
    return get_health()
