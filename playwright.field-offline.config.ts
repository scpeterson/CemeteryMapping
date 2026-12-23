import { defineConfig } from "@playwright/test";
import { builtFixtureSuite } from "./tests/fixtures/browserSuite.ts";

process.env.FIELD_BUILD = "1";
const suite = builtFixtureSuite("field-offline", 5189);
export default defineConfig({
  ...suite,
  webServer: {
    ...suite.webServer,
    command: `./node_modules/.bin/tsc -b && ${suite.webServer.command}`,
  },
  testMatch: [
    "offline-fieldwork.spec.ts",
    "field-cache.spec.ts",
    "map-worker.spec.ts",
    "module-recovery.spec.ts",
  ],
  grepInvert: /vault rejects competing tabs/,
  workers: 1,
  timeout: 60000,
});
