/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  // Fail the build outright if someone tries to ship the dev-only auth
  // bypass in production. This is a belt-and-braces check on top of the
  // compile-time DEV-gating in src/auth/bypass-provider.tsx, which already
  // makes the bypass branch dead code (and thus tree-shaken) in prod builds.
  if (mode === "production" && env.VITE_AUTH_BYPASS === "true") {
    throw new Error(
      "VITE_AUTH_BYPASS=true is set while building for production. " +
        "The auth bypass must never ship in a production build — unset " +
        "VITE_AUTH_BYPASS or build in a non-production mode.",
    );
  }

  // 127.0.0.1, not "localhost": uvicorn binds IPv4 only, and "localhost"
  // can resolve to ::1 first, which fails to connect.
  const backendTarget = env.VITE_DEV_PROXY_TARGET || "http://127.0.0.1:8000";

  return {
    plugins: [react()],
    server: {
      // Forward backend paths to the API so browser requests stay
      // same-origin. Without this, /health hits Vite's SPA fallback and
      // comes back as index.html with a 200.
      proxy: {
        "/health": { target: backendTarget, changeOrigin: true },
        "/mcp": { target: backendTarget, changeOrigin: true },
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});
