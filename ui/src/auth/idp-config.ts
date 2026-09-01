/**
 * Configuration for OIDC identity providers. Never hardcode a provider —
 * any compliant IDP (Entra ID, Okta, Auth0, Keycloak, Google, Cognito, ...)
 * works by configuration alone, via discovery
 * (`${authority}/.well-known/openid-configuration`).
 */
export interface IdpConfig {
  id: string; // e.g. "corp-okta"
  displayName: string; // rendered on the login button
  authority: string; // issuer URL; metadata comes from discovery
  clientId: string;
  scopes: string[];
}

/**
 * TODO: source this from the environment at build time, or (preferably) a
 * runtime `GET /config` endpoint so a single build can be promoted across
 * environments without a rebuild. Not implemented in this increment — see
 * oidc-provider.tsx.
 */
export function getConfiguredIdps(): IdpConfig[] {
  return [];
}
