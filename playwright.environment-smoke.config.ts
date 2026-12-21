import { defineConfig } from "@playwright/test";
import { builtFixtureSuite } from "./tests/fixtures/browserSuite.ts";

process.env.FIELD_BUILD = "1";
export default defineConfig({
  ...builtFixtureSuite("workflow-smoke", 5208),
  testMatch: [
    "offline-fieldwork.spec.ts",
    "multiple-photo-upload.spec.ts",
    "record-photos*.spec.ts",
  ],
  workers: 2,
});
