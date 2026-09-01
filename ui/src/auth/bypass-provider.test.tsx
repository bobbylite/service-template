import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("BypassAuthProvider", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails closed: throws when mounted without VITE_AUTH_BYPASS=true", async () => {
    vi.stubEnv("VITE_AUTH_BYPASS", "false");
    const { AUTH_BYPASS_ENABLED, BypassAuthProvider } = await import(
      "./bypass-provider"
    );

    expect(AUTH_BYPASS_ENABLED).toBe(false);

    // Swallow the expected React error-boundary console noise.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(
        <BypassAuthProvider>
          <div>protected content</div>
        </BypassAuthProvider>,
      ),
    ).toThrow(/must not be mounted/i);
    consoleError.mockRestore();
  });

  it("renders the fake user and an unmissable banner when explicitly enabled in dev", async () => {
    vi.stubEnv("VITE_AUTH_BYPASS", "true");
    const { AUTH_BYPASS_ENABLED, BypassAuthProvider, useBypassAuth } =
      await import("./bypass-provider");

    expect(AUTH_BYPASS_ENABLED).toBe(true);

    function Consumer() {
      const auth = useBypassAuth();
      return <span>{auth.user?.displayName}</span>;
    }

    render(
      <BypassAuthProvider>
        <Consumer />
      </BypassAuthProvider>,
    );

    expect(screen.getByTestId("auth-bypass-banner")).toBeInTheDocument();
    expect(screen.getByText("Local Dev User")).toBeInTheDocument();
  });

  it("useBypassAuth throws outside of a BypassAuthProvider", async () => {
    vi.stubEnv("VITE_AUTH_BYPASS", "true");
    const { useBypassAuth } = await import("./bypass-provider");

    function Consumer() {
      useBypassAuth();
      return null;
    }

    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow(/must be used within/i);
    consoleError.mockRestore();
  });
});
