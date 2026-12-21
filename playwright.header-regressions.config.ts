import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";

export default defineConfig({
  ...fixtureSuite("header-regressions", 5202),
  testMatch: ["application-header.spec.ts", "whats-new.spec.ts", "ui.spec.ts"],
});
