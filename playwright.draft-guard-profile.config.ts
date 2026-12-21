import { defineConfig } from "@playwright/test";
import { fixtureSuite, vite } from "./tests/fixtures/browserSuite.ts";

const variant = process.env.DRAFT_PROFILE_VARIANT ?? "before";
if (!/^[a-zA-Z0-9_-]+$/u.test(variant)) throw new Error("Invalid draft profile variant");
const suite = fixtureSuite(
  "draft-guard-profile",
  5200,
  vite(`preview --outDir node_modules/.tmp/draft-guard-profile/${variant}`),
);
export default defineConfig({
  ...suite,
  testDir: "./tests/performance",
  testMatch: "draft-guard.profile.ts",
  workers: 1,
  webServer: { ...suite.webServer, url: `${suite.use.baseURL}/tests/draft-guard.html` },
});
