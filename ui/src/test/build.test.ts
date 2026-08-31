import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "vite";
import { afterEach, describe, expect, it } from "vitest";

// These exercise the actual bundler, not a mock of it, because the thing
// under test — "the bypass branch is not present in a production build" —
// is a claim about Rollup/esbuild's dead-code elimination, which nothing
// short of a real build can verify.

const uiRoot = join(import.meta.dirname, "..", "..");

let outDir: string | undefined;

afterEach(() => {
  delete process.env.VITE_AUTH_BYPASS;
  if (outDir) {
    rmSync(outDir, { recursive: true, force: true });
    outDir = undefined;
  }
});

function readBuiltJs(dir: string): string {
  const assetsDir = join(dir, "assets");
  return readdirSync(assetsDir)
    .filter((name) => name.endsWith(".js"))
    .map((name) => readFileSync(join(assetsDir, name), "utf8"))
    .join("\n");
}

describe("production build", () => {
  it(
    "excludes the auth bypass banner/user from the bundle",
    async () => {
      outDir = mkdtempSync(join(tmpdir(), "ui-prod-build-"));

      await build({
        root: uiRoot,
        mode: "production",
        logLevel: "silent",
        build: { outDir, emptyOutDir: true },
      });

      const bundle = readBuiltJs(outDir);

      expect(bundle).not.toContain("AUTH BYPASS ACTIVE");
      expect(bundle).not.toContain("Local Dev User");
      // Sanity check the build actually produced the app, so a broken build
      // config can't masquerade as a passing "exclusion" test.
      expect(bundle).toContain("Service Template");
    },
    30_000,
  );

  it(
    "fails the build if VITE_AUTH_BYPASS=true leaks into a production build",
    async () => {
      outDir = mkdtempSync(join(tmpdir(), "ui-prod-build-reject-"));
      process.env.VITE_AUTH_BYPASS = "true";

      await expect(
        build({
          root: uiRoot,
          mode: "production",
          logLevel: "silent",
          build: { outDir, emptyOutDir: true },
        }),
      ).rejects.toThrow(/must never ship in a production build/i);
    },
    30_000,
  );
});
