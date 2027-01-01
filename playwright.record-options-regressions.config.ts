import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";

export default defineConfig({
  ...fixtureSuite("record-options-regressions", 5204),
  testMatch: [
    "record-options.spec.ts",
    "marker-sections.spec.ts",
    "marker-faces.spec.ts",
    "maintenance-tasks.spec.ts",
    "offline-fieldwork.spec.ts",
    "field-cemetery-selection.spec.ts",
  ],
});
