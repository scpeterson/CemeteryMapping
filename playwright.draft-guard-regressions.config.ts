import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";
import inspections from "./playwright.inspection-regressions.config.ts";

export default defineConfig({
  ...fixtureSuite("draft-guard-regressions", 5205),
  testMatch: [
    ...(inspections.testMatch as string[]),
    "draft-guard.spec.ts",
    "improvements.spec.ts",
    "maintenance-tasks.spec.ts",
    "cemetery-members.spec.ts",
    "user-profiles.spec.ts",
  ],
});
