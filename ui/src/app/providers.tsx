import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { AUTH_BYPASS_ENABLED, BypassAuthProvider } from "../auth/bypass-provider";
import { OidcAuthProvider } from "../auth/oidc-provider";

function AuthGate({ children }: { children: ReactNode }): React.ReactElement {
  if (AUTH_BYPASS_ENABLED) {
    return <BypassAuthProvider>{children}</BypassAuthProvider>;
  }
  return <OidcAuthProvider>{children}</OidcAuthProvider>;
}

export function AppProviders({
  children,
}: {
  children: ReactNode;
}): React.ReactElement {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>{children}</AuthGate>
    </QueryClientProvider>
  );
}
