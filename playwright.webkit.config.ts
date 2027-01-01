import { defineConfig, devices } from "@playwright/test";
import { fixtureSuite, vite } from "./tests/fixtures/browserSuite.ts";

process.env.APP_ENV = "test";
process.env.VITE_APP_ENV = "test";

export default defineConfig({
  ...fixtureSuite("webkit", 5196, vite("--mode test")),
  testMatch: [
    "security-headers.spec.ts",
    "auth-recovery.spec.ts",
    "module-recovery.spec.ts",
    "map-controls.spec.ts",
    "gravesite-creation.spec.ts",
    "standalone-marker.spec.ts",
    "ownership-retries.spec.ts",
    "deed-registry-search.spec.ts",
    "burial-place-search.spec.ts",
    "deed-investigation-cases.spec.ts",
    "admin-search-cancellation.spec.ts",
    "report-freshness.spec.ts",
    "field-cemetery-selection.spec.ts",
    "search-mobile.spec.ts",
    "map-highlighting.spec.ts",
    "map-source-updates.spec.ts",
    "photo-orientation.spec.ts",
    "photo-loading.spec.ts",
    "application-header.spec.ts",
    "maintenance-windows.spec.ts",
  ],
  workers: 2,
  projects: [
    { name: "safari", use: { ...devices["Desktop Safari"] } },
    {
      name: "iphone",
      testMatch: [
        "security-headers.spec.ts",
        "auth-recovery.spec.ts",
        "module-recovery.spec.ts",
        "map-controls.spec.ts",
        "gravesite-creation.spec.ts",
        "standalone-marker.spec.ts",
        "ownership-retries.spec.ts",
        "deed-registry-search.spec.ts",
        "burial-place-search.spec.ts",
        "deed-investigation-cases.spec.ts",
        "admin-search-cancellation.spec.ts",
        "report-freshness.spec.ts",
        "field-cemetery-selection.spec.ts",
        "search-mobile.spec.ts",
        "photo-orientation.spec.ts",
        "photo-loading.spec.ts",
        "application-header.spec.ts",
        "maintenance-windows.spec.ts",
      ],
      use: { ...devices["iPhone 13"] },
    },
  ],
});
