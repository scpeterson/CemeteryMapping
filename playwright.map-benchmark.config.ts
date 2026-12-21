import { defineConfig } from "@playwright/test";
import { fixtureSuite, vite } from "./tests/fixtures/browserSuite.ts";
const suite = fixtureSuite("map-benchmark", 5198, vite("--mode test"));
export default defineConfig({
  ...suite,
  testDir: "./benchmarks",
  workers: 1,
  timeout: 120_000,
  retries: 0,
  reporter: [["list"], ["json", { outputFile: `${suite.outputDir}/report.json` }]],
  use: { ...suite.use, trace: "on" },
});
