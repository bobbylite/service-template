import { createContext, useContext, type ReactNode } from "react";
import type { AuthProvider, AuthUser } from "./types";

/**
 * Fails closed by construction, not just by convention:
 *
 * 1. `import.meta.env.DEV` is replaced with the literal `false` by Vite in
 *    any production build, so `AUTH_BYPASS_ENABLED` folds to `false` at
 *    build time and every branch guarded by it — the fake user, the banner,
 *    this entire module's behavior — is unreachable dead code that gets
 *    tree-shaken out. It is not merely unused; it is not present.
 * 2. vite.config.ts additionally throws if `VITE_AUTH_BYPASS=true` is set
 *    while building with `--mode production`, so a misconfigured prod build
 *    fails loudly instead of silently shipping without the bypass.
 * 3. `BypassAuthProvider` itself throws if mounted when the flag resolves
 *    false, so a caller can't route around the check by importing the
 *    component directly.
 */
export const AUTH_BYPASS_ENABLED: boolean =
  import.meta.env.DEV && import.meta.env.VITE_AUTH_BYPASS === "true";

const BYPASS_USER: AuthUser = {
  id: "bypass-user",
  displayName: "Local Dev User",
  email: "dev@localhost",
  roles: ["admin"],
};

const BypassAuthContext = createContext<AuthProvider | null>(null);

export function BypassAuthProvider({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  if (!AUTH_BYPASS_ENABLED) {
    throw new Error(
      "BypassAuthProvider must not be mounted unless VITE_AUTH_BYPASS=true " +
        "in a non-production Vite mode.",
    );
  }

  const value: AuthProvider = {
    isAuthenticated: true,
    isLoading: false,
    user: BYPASS_USER,
    signIn: () => {},
    signOut: () => {},
  };

  return (
    <BypassAuthContext.Provider value={value}>
      <BypassBanner />
      {children}
    </BypassAuthContext.Provider>
  );
}

function BypassBanner(): React.ReactElement {
  return (
    <div
      role="alert"
      data-testid="auth-bypass-banner"
      style={{
        background: "var(--danger)",
        color: "#fff",
        fontWeight: 600,
        textAlign: "center",
        padding: "0.5rem 1rem",
        letterSpacing: "0.02em",
      }}
    >
      AUTH BYPASS ACTIVE — signed in as a fake local user (VITE_AUTH_BYPASS).
      Never enable this in production.
    </div>
  );
}

export function useBypassAuth(): AuthProvider {
  const ctx = useContext(BypassAuthContext);
  if (!ctx) {
    throw new Error("useBypassAuth must be used within a BypassAuthProvider");
  }
  return ctx;
}
