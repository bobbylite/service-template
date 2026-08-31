import { createContext, useContext, type ReactNode } from "react";
import type { AuthProvider } from "./types";

/**
 * TODO(#follow-up): implement real OIDC here — Authorization Code + PKCE via
 * `oidc-client-ts` / `react-oidc-context`, driven by the `IdpConfig[]` from
 * `idp-config.ts`. When more than one IDP is configured, render a
 * provider-picker on the login screen; a single one skips the picker. No
 * client secret in the browser, no implicit flow.
 *
 * Until that lands, this provider renders in a signed-out state so the app
 * shell is still usable in local dev without VITE_AUTH_BYPASS, and
 * `signIn()` fails loudly instead of silently pretending to authenticate.
 */
const OidcAuthContext = createContext<AuthProvider | null>(null);

export function OidcAuthProvider({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  const value: AuthProvider = {
    isAuthenticated: false,
    isLoading: false,
    user: null,
    signIn: () => {
      throw new Error(
        "OIDC sign-in is not implemented yet. See TODO in src/auth/oidc-provider.tsx.",
      );
    },
    signOut: () => {},
  };

  return (
    <OidcAuthContext.Provider value={value}>
      {children}
    </OidcAuthContext.Provider>
  );
}

export function useOidcAuth(): AuthProvider {
  const ctx = useContext(OidcAuthContext);
  if (!ctx) {
    throw new Error("useOidcAuth must be used within an OidcAuthProvider");
  }
  return ctx;
}
