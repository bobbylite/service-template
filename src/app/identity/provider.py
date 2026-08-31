"""Extension seam for workload identity.

This is a no-op placeholder. When this template is used to build the
SPIFFE/SPIRE-secured backend, replace ``NullIdentityProvider`` with a real
implementation backed by the ``spiffe`` package (py-spiffe), e.g. via
``spiffe.WorkloadApiClient`` or ``spiffe.X509Source``, fetching SVIDs from
the SPIRE Workload API socket (``SPIFFE_ENDPOINT_SOCKET`` env var).

Nothing else in the app should need to change when this is wired up: routes
and MCP tools depend on this interface, not on SPIFFE directly.
"""

from typing import Protocol


class IdentityProvider(Protocol):
    def get_spiffe_id(self) -> str | None: ...


class NullIdentityProvider:
    """Stand-in used until real workload identity is wired up."""

    def get_spiffe_id(self) -> str | None:
        return None


def get_identity_provider() -> IdentityProvider:
    """Dependency-injection entry point. Swap the return value, not the callers."""
    return NullIdentityProvider()
