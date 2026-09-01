/**
 * The auth seam. Feature code depends on this interface, never on a concrete
 * provider — mirrors the backend's `IdentityProvider` seam in
 * `src/app/identity/provider.py`. Swapping OIDC providers, or toggling the
 * dev bypass, must never touch anything outside auth/.
 */
export interface AuthUser {
  id: string;
  displayName: string;
  email?: string;
  roles: string[];
}

export interface AuthProvider {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  signIn: () => void | Promise<void>;
  signOut: () => void | Promise<void>;
}
