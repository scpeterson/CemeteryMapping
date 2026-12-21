import { appMode, browserSuite, fixtureSuite, vite } from "./tests/fixtures/browserSuite.ts";
import { resolve } from "node:path";
import { fixtureShardMatch } from "./tests/fixtures/fixtureShards.ts";
import { defineConfig } from "@playwright/test";

const suite = process.env.BROWSER_SUITE ?? "all";
if (!["all", "fixture", "database"].includes(suite)) {
  throw new Error("BROWSER_SUITE must be all, fixture, or database.");
}
const databaseSpecs = /(?:^|[/\\])app\.spec\.ts$/u;
const fixtureOnly = suite === "fixture";
const shard = process.env.BROWSER_FIXTURE_SHARD;
if (shard !== undefined && !fixtureOnly)
  throw new Error("BROWSER_FIXTURE_SHARD requires BROWSER_SUITE=fixture.");
const testDir = "./tests";
const shardMatch =
  shard === undefined
    ? undefined
    : fixtureShardMatch(resolve(testDir), shard, (path) => databaseSpecs.test(path));
const port = shard === undefined ? 5195 : 5210 + Number(shard);

function databaseSuite() {
  // These modes share a real API and database and must run serially.
  const appEnv = appMode();
  const port = 5173;
  const settings = browserSuite(suite, port);
  const frontend = vite(`--mode ${appEnv}`);
  return {
    ...settings,
    webServer: {
      command: `./node_modules/.bin/concurrently -k -s first -n api,web "AUTH_MODE=disabled APP_ENV=${appEnv} node server/index.mjs" "VITE_AUTH_MODE=disabled VITE_TURNSTILE_SITE_KEY=1x00000000000000000000AA ${frontend} --host 127.0.0.1 --port ${port} --strictPort"`,
      url: settings.use.baseURL,
      env: { PLAYWRIGHT_SUITE: suite },
      reuseExistingServer: false,
    },
  };
}

export default defineConfig({
  ...(fixtureOnly ? fixtureSuite(shard ? `fixture-${shard}` : "fixture", port) : databaseSuite()),
  ...(fixtureOnly ? { testIgnore: databaseSpecs, testMatch: shardMatch } : {}),
  ...(suite === "database" ? { testMatch: databaseSpecs } : {}),
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
});
