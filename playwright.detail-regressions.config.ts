import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";

export default defineConfig({
  ...fixtureSuite("detail-regressions", 5201),
  testMatch: [
    "deed-ownership-review.spec.ts",
    "selected-record-details.spec.ts",
    "targeted-mutations.spec.ts",
    "standalone-marker.spec.ts",
    "ownership-retries.spec.ts",
    "deed-registry-search.spec.ts",
    "burial-place-search.spec.ts",
    "improvements.spec.ts",
    "overview.spec.ts",
    "grave-lot-assignment.spec.ts",
    "grave-lot-inference.spec.ts",
    "edit-ownership.spec.ts",
    "marker-overview-actions.spec.ts",
    "saved-drafts.spec.ts",
    "record-photos*.spec.ts",
  ],
});
