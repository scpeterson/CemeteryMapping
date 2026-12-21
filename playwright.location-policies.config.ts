import { defineConfig, devices } from "@playwright/test";
import { fixtureSuite, vite } from "./tests/fixtures/browserSuite.ts";

const production = process.env.POLICY_BROWSER_PRODUCTION === "1";
const port = Number(process.env.POLICY_BROWSER_PORT ?? (production ? 5207 : 5206));
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw new Error("Choose a valid isolated policy browser port.");
export default defineConfig({
  ...fixtureSuite(
    `policies-${port}-${production ? "production" : "development"}`,
    port,
    production ? vite("preview") : undefined,
  ),
  workers: 2,
  // Map-control instrumentation is DEV-only; run those specs in the normal profile.
  testIgnore: production ? ["**/map-controls.spec.ts"] : [],
  // app.spec.ts also relies on the real API's profile/lookups and belongs to
  // the main E2E suite, not this closed-port, fully mocked frontend harness.
  testMatch: [
    "admin-layout.spec.ts",
    "admin-ui-fixes.spec.ts",
    "grave-feature-lookups.spec.ts",
    "admin-policies.spec.ts",
    "marker-creation-defaults.spec.ts",
    "marker-sections.spec.ts",
    "map-controls.spec.ts",
  ],
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile",
      testMatch: ["marker-creation-defaults.spec.ts"],
      use: { ...devices["iPhone 13"], defaultBrowserType: "chromium" },
    },
  ],
});
