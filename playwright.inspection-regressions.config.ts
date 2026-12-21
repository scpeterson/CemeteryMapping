import { defineConfig } from "@playwright/test";
import { fixtureSuite } from "./tests/fixtures/browserSuite.ts";

export default defineConfig({
  ...fixtureSuite("inspection-regressions", 5199),
  testMatch: [
    "inspection-face-status.spec.ts",
    "inspection-draft-saves.spec.ts",
    "edit-ownership.spec.ts",
    "grave-lot-assignment.spec.ts",
    "marker-overview-actions.spec.ts",
    "marker-sections.spec.ts",
    "record-photos*.spec.ts",
    "monument-inspections.spec.ts",
    "marker-faces.spec.ts",
    "inscription-status.spec.ts",
    "saved-drafts.spec.ts",
    "overview.spec.ts",
    "multiple-photo-upload.spec.ts",
    "primary-photo.spec.ts",
    "photo-orientation.spec.ts",
    "photo-loading.spec.ts",
  ],
});
