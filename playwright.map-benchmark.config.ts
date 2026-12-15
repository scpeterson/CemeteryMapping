import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./benchmarks",
  outputDir: "test-results/map-benchmark",
  workers: 1,
  timeout: 120_000,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: "test-results/map-benchmark/report.json" }]],
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:5198", trace: "on" },
  webServer: {
    command:
      "VITE_PROXY_API_TARGET=http://127.0.0.1:9 VITE_AUTH_MODE=disabled ./node_modules/.bin/vite --mode test --host 127.0.0.1 --port 5198 --strictPort",
    url: "http://127.0.0.1:5198",
    reuseExistingServer: false,
  },
});
