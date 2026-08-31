import { AUTH_BYPASS_ENABLED, useBypassAuth } from "./bypass-provider";
import { useOidcAuth } from "./oidc-provider";
import type { AuthProvider } from "./types";

/**
 * The one hook feature code should call. Which provider backs it is decided
 * once, at build time, by `AUTH_BYPASS_ENABLED` — the same constant that
 * gates which provider `AppProviders` mounts (see app/providers.tsx) — so
 * the branch taken here never changes across a mounted component's
 * lifetime.
 */
export function useAuth(): AuthProvider {
  if (AUTH_BYPASS_ENABLED) {
    return useBypassAuth();
  }
  return useOidcAuth();
}
