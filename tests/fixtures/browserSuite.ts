import { devices } from "@playwright/test";

// Playwright cleans outputDir at startup. Never give a suite another suite's parent.
export function browserSuite(name: string, port: number) {
  return {
    testDir: "./tests",
    reporter: "list" as const,
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
    outputDir: `test-results/${name}`,
    use: {
      baseURL: `http://127.0.0.1:${port}`,
      trace: "retain-on-failure" as const,
      screenshot: "only-on-failure" as const,
    },
  };
}

// The header assertions also read APP_ENV. Match the server mode to the test process.
export function appMode() {
  const mode = (process.env.APP_ENV ?? "dev").toLowerCase();
  if (!["dev", "test", "stage", "prod"].includes(mode)) throw new Error("Invalid APP_ENV");
  return mode;
}

export function vite(args: string) {
  return `./node_modules/.bin/vite ${args} --config tests/fixtures/playwrightVite.ts`;
}

// Mocked suites must not inherit the operator's API proxy or reuse a running server.
export function fixtureSuite(name: string, port: number, command = vite(`--mode ${appMode()}`)) {
  const suite = browserSuite(name, port);
  return {
    ...suite,
    webServer: {
      command: `${command} --host 127.0.0.1 --port ${port} --strictPort`,
      url: suite.use.baseURL,
      reuseExistingServer: false,
      env: {
        PLAYWRIGHT_SUITE: name,
        VITE_AUTH_MODE: "disabled",
        VITE_PROXY_API_TARGET: "http://127.0.0.1:9",
        VITE_TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
      },
    },
  };
}

export function builtFixtureSuite(name: string, port: number) {
  const args = `--mode test --outDir .runtime/${name}/dist`;
  return fixtureSuite(name, port, `${vite("build " + args)} && ${vite("preview " + args)}`);
}
