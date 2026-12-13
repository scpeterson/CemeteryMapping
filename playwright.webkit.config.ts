import { defineConfig, devices } from "@playwright/test";

process.env.APP_ENV = "test";
process.env.VITE_APP_ENV = "test";

// Real WebKit, isolated fixture APIs, and no dependency on a running DEV database.
export default defineConfig({
  testDir: "./tests",
  testMatch: ["security-headers.spec.ts", "map-controls.spec.ts", "search-mobile.spec.ts", "map-highlighting.spec.ts", "map-source-updates.spec.ts", "photo-orientation.spec.ts", "photo-loading.spec.ts", "application-header.spec.ts", "maintenance-windows.spec.ts"],
  workers: 2,
  reporter: "list",
  outputDir: "test-results/webkit",
  use: { baseURL: "http://127.0.0.1:5196", trace: "retain-on-failure" },
  webServer: {
    command: "VITE_PROXY_API_TARGET=http://127.0.0.1:9 VITE_AUTH_MODE=disabled ./node_modules/.bin/vite --mode test --host 127.0.0.1 --port 5196 --strictPort",
    url: "http://127.0.0.1:5196",
    reuseExistingServer: false,
  },
  projects: [
    { name: "safari", use: { ...devices["Desktop Safari"] } },
    { name: "iphone", testMatch: ["security-headers.spec.ts", "map-controls.spec.ts", "search-mobile.spec.ts", "photo-orientation.spec.ts", "photo-loading.spec.ts", "application-header.spec.ts", "maintenance-windows.spec.ts"], use: { ...devices["iPhone 13"] } },
  ],
});
