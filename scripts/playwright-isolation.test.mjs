import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import test from "node:test";

// Import the actual configs, including variants that CI runs in different processes.
async function load(file, options = {}) {
  const saved = process.env;
  try {
    process.env = { ...saved };
    for (const key of [
      "BROWSER_SUITE",
      "BROWSER_FIXTURE_SHARD",
      "POLICY_BROWSER_PORT",
      "POLICY_BROWSER_PRODUCTION",
      "DRAFT_PROFILE_VARIANT",
      "FIELD_BUILD",
    ])
      delete process.env[key];
    Object.assign(process.env, options);
    const url = new URL("../" + file, import.meta.url);
    url.search = new URLSearchParams(options).toString();
    return (await import(url.href)).default;
  } finally {
    process.env = saved;
  }
}

test("Playwright suites own sibling result directories and separate Vite caches and ports", async () => {
  const configs = [];
  for (const file of readdirSync(new URL("../", import.meta.url))) {
    if (/^playwright(?:\.[\w-]+)?\.config\.ts$/u.test(file)) configs.push(await load(file));
  }
  const main = "playwright.config.ts";
  configs.push(await load(main, { BROWSER_SUITE: "database" }));
  for (const shard of [undefined, "1", "2", "3", "4"]) {
    configs.push(
      await load(main, {
        BROWSER_SUITE: "fixture",
        ...(shard && { BROWSER_FIXTURE_SHARD: shard }),
      }),
    );
  }
  configs.push(
    await load("playwright.location-policies.config.ts", { POLICY_BROWSER_PRODUCTION: "1" }),
  );

  const directories = new Set();
  const servers = new Set(["http://127.0.0.1:5173", "http://127.0.0.1:5174"]);
  for (const { outputDir, use, webServer, retries } of configs) {
    assert.match(outputDir, /^test-results\/[a-z0-9-]+$/u);
    assert.ok(!directories.has(outputDir), `Shared results: ${outputDir}`);
    directories.add(outputDir);
    assert.equal(webServer.env.PLAYWRIGHT_SUITE, outputDir.split("/")[1]);
    assert.match(webServer.command, /--config tests\/fixtures\/playwrightVite\.ts/u);
    assert.equal(webServer.reuseExistingServer, false);
    assert.equal(new URL(webServer.url).origin, use.baseURL);
    assert.equal(use.screenshot, "only-on-failure");
    assert.equal(
      use.trace,
      outputDir === "test-results/map-benchmark" ? "on" : "retain-on-failure",
    );
    assert.equal(retries ?? 0, 0);

    // The two real-database modes are mutually exclusive.
    if (outputDir === "test-results/all" || outputDir === "test-results/database") continue;
    assert.equal(webServer.env.VITE_PROXY_API_TARGET, "http://127.0.0.1:9");
    assert.equal(webServer.env.VITE_AUTH_MODE, "disabled");
    assert.ok(!servers.has(use.baseURL), `Shared fixture port: ${use.baseURL}`);
    servers.add(use.baseURL);
  }
});

test("compiled field tests build and serve their own assets outside dist", async () => {
  for (const file of [
    "playwright.environment-smoke.config.ts",
    "playwright.field-offline.config.ts",
  ]) {
    const { webServer } = await load(file);
    const directory = ".runtime/" + webServer.env.PLAYWRIGHT_SUITE + "/dist";
    const [build, preview] = webServer.command.split(" && ").slice(-2);
    assert.ok(build.includes("vite build") && build.includes("--outDir " + directory));
    assert.ok(preview.includes("vite preview") && preview.includes("--outDir " + directory));
  }
});

test("fixture server uses the same environment as the header assertions", async () => {
  const { webServer } = await load("playwright.header-regressions.config.ts", { APP_ENV: "test" });
  assert.match(webServer.command, /--mode test /u);
});
