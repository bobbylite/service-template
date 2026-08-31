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

  return {
    plugins: [react()],
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
    },
  };
});
