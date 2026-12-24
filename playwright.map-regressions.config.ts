import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";

export default defineConfig({
  ...fixtureSuite("map-regressions", 5203),
  testMatch: [
    "map-highlighting.spec.ts",
    "map-source-updates.spec.ts",
    "map-status-filter.spec.ts",
    "map-layer-errors.spec.ts",
    "map-worker.spec.ts",
    "map-controls.spec.ts",
    "gravesite-creation.spec.ts",
    "stable-scoped-collections.spec.ts",
    "section-cemetery-scope.spec.ts",
    "scoped-local-search.spec.ts",
    "local-search-index.spec.ts",
    "ux-navigation.spec.ts",
    "improvements.spec.ts",
  ],
});
