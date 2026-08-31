from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.health import router as health_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.mcp.tools import mcp


def create_app() -> FastAPI:
    settings = get_settings()

    # FastMCP's ASGI app carries its own lifespan (session manager, transport
    # setup). It MUST run, so we nest it inside ours rather than replacing it.
    mcp_app = mcp.http_app(path="/")

    @asynccontextmanager
    async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
        configure_logging()
        async with mcp_app.lifespan(app):
            yield

    app = FastAPI(
        title=settings.app_name,
        version=settings.version,
        lifespan=lifespan,
    )
    app.include_router(health_router)
    app.mount("/mcp", mcp_app)
    return app


app = create_app()
