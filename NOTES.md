# Task Brief for Claude Code: Generic FastAPI + MCP Backend Boilerplate

Read `python-architecture-chat-notes.md` alongside this file for the
reasoning behind the pattern choice below.

## Goal

Scaffold a **minimal, reusable Python backend template** that will later be
extended into a SPIFFE/SPIRE-secured, MCP-capable service. This pass should
produce only:

1. A REST healthcheck endpoint (`GET /health`)
2. An MCP tool that reports the same health status (`health_check`)
3. Clean extension seams for identity (SPIFFE/SPIRE) and future MCP tools,
   left as stubs — **do not implement SPIFFE/SPIRE or auth yet**

The result should be generic enough to clone and rename for future,
unrelated projects — no project-specific naming baked into the logic.

## Architecture pattern to use

**Service-layer architecture with a light ports-and-adapters seam** — the
2026-era default for small, well-built Python backends (see chat notes for
why this beats copying literal MVC from C#/.NET).

Concretely: two thin "adapters" — a FastAPI route and an MCP tool — both
call into **one shared service function**. Business logic lives in exactly
one place; HTTP and MCP are just two front doors onto it. This also means
adding auth, identity, or persistence later touches the service/identity
layers, not the adapters.

```
HTTP request  ──▶ api/health.py  ──┐
                                    ├──▶ services/health_service.py (single source of truth)
MCP tool call ──▶ mcp/tools.py  ───┘
```

## Tooling (2026 default stack)

- **uv** for env, dependency management, and locking (`uv init`, `uv add`, `uv run`)
- **Ruff** for lint + format (`ruff check`, `ruff format`)
- **mypy** or **ty** for type checking (strict mode)
- **pytest** + **pytest-asyncio** + **httpx** for testing
- **Pydantic v2** for schemas/settings
- **FastAPI** for the HTTP layer
- **FastMCP** (`fastmcp` package, v3.x) mounted as an ASGI sub-app for the
  MCP layer — verify current mounting/lifespan syntax against
  https://gofastmcp.com/integrations/fastapi before finalizing, since this
  API has moved fast; don't rely solely on the snippet below if the docs
  show something newer.
- Target **Python 3.12+**, `src/` layout, single `pyproject.toml` as the
  source of truth for all tool config (PEP 621).

## Directory layout

```
project-root/
├── pyproject.toml
├── README.md
├── .env.example
├── .gitignore
├── src/
│   └── app/                       # rename this package per-project
│       ├── __init__.py
│       ├── main.py                # app factory, lifespan, mounts MCP sub-app
│       ├── api/
│       │   ├── __init__.py
│       │   └── health.py          # controller/adapter #1 (HTTP)
│       ├── mcp/
│       │   ├── __init__.py
│       │   └── tools.py           # controller/adapter #2 (MCP)
│       ├── services/
│       │   ├── __init__.py
│       │   └── health_service.py  # shared business logic (single source of truth)
│       ├── core/
│       │   ├── __init__.py
│       │   ├── config.py          # pydantic-settings
│       │   └── logging.py         # structured logging setup
│       └── identity/              # extension seam — SPIFFE/SPIRE goes here later
│           ├── __init__.py
│           └── provider.py
└── tests/
    ├── __init__.py
    ├── test_health_api.py
    └── test_health_service.py
```

## Reference implementation

These are reference sketches, not gospel — adapt to whatever the current
FastAPI/FastMCP APIs actually require, and prefer library idioms over
copying verbatim if they've moved on.

**`services/health_service.py`** — the single source of truth:

```python
import time
from pydantic import BaseModel

_START_TIME = time.monotonic()


class HealthStatus(BaseModel):
    status: str
    uptime_seconds: float
    version: str


def get_health(version: str = "0.1.0") -> HealthStatus:
    return HealthStatus(
        status="ok",
        uptime_seconds=round(time.monotonic() - _START_TIME, 2),
        version=version,
    )
```

**`api/health.py`** — HTTP adapter:

```python
from fastapi import APIRouter

from app.services.health_service import HealthStatus, get_health

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthStatus)
async def health() -> HealthStatus:
    return get_health()
```

**`mcp/tools.py`** — MCP adapter, same underlying logic:

```python
from fastmcp import FastMCP

from app.services.health_service import get_health

mcp = FastMCP("service-template")


@mcp.tool()
def health_check() -> dict:
    """Report service health, uptime, and version."""
    return get_health().model_dump()
```

**`identity/provider.py`** — extension seam, no-op today:

```python
"""
Extension seam for workload identity.

This is a no-op placeholder. When this boilerplate is used to build the
SPIFFE/SPIRE-secured backend, replace NullIdentityProvider with a real
implementation backed by the `spiffe` package (py-spiffe), e.g. via
spiffe.WorkloadApiClient or spiffe.X509Source, fetching SVIDs from the
SPIRE Workload API socket (SPIFFE_ENDPOINT_SOCKET env var).

Nothing else in the app should need to change when this is wired up —
routes and MCP tools should depend on this interface, not on SPIFFE
directly.
"""
from typing import Protocol


class IdentityProvider(Protocol):
    def get_spiffe_id(self) -> str | None: ...


class NullIdentityProvider:
    def get_spiffe_id(self) -> str | None:
        return None


def get_identity_provider() -> IdentityProvider:
    return NullIdentityProvider()
```

**`core/config.py`**:

```python
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "service-template"
    version: str = "0.1.0"

    model_config = SettingsConfigDict(env_file=".env", env_prefix="APP_")


@lru_cache
def get_settings() -> Settings:
    return Settings()
```

**`main.py`** — wires the two adapters together; confirm the exact
lifespan-merging call against current FastMCP docs:

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.health import router as health_router
from app.core.config import get_settings
from app.core.logging import configure_logging
from app.mcp.tools import mcp


@asynccontextmanager
async def lifespan(app: FastAPI):
    configure_logging()
    async with mcp.session_manager.run():  # verify against current FastMCP docs
        yield


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(title=settings.app_name, lifespan=lifespan)
    app.include_router(health_router)
    app.mount("/mcp", mcp.http_app(path="/"))
    return app


app = create_app()
```

## Testing requirements

- `test_health_api.py`: use `httpx.AsyncClient` with `ASGITransport(app=app)`
  to hit `GET /health`, assert `200` and `status == "ok"`.
- `test_health_service.py`: unit test `get_health()` directly (this is the
  logic both adapters share, so it's the most valuable thing to test).
- Optional stretch: a test that calls the MCP tool through FastMCP's
  in-memory test client if the installed version supports one — check
  current FastMCP testing docs rather than assuming an API.

## Non-goals for this pass

- No SPIFFE/SPIRE wiring yet — `identity/provider.py` stays a stub.
- No database, no persistence.
- No auth/authorization middleware.
- No Dockerfile yet unless you want to add a minimal one — keep it optional.

## Setup commands (uv-based)

```bash
uv init --package project-root
uv add fastapi "uvicorn[standard]" fastmcp pydantic pydantic-settings
uv add --dev pytest pytest-asyncio httpx ruff mypy
uv run pytest
uv run ruff check .
uv run uvicorn app.main:app --reload
```

## Reuse notes

- Rename the `app` package and `service-template` name per project — nothing
  in the logic should reference this specific project.
- Keep the `identity/` and `mcp/tools.py` modules as the two places future
  projects extend: new MCP tools go in `mcp/tools.py` (or split into more
  modules under `mcp/`), and SPIFFE/SPIRE identity work goes in
  `identity/provider.py` without touching `api/` or `services/`.
