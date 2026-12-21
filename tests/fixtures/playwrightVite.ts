import { defineConfig } from "vite";
import application from "../../vite.config.ts";

// Vite stores command locks and optimized dependencies together. Keep the
// application's locks enabled and give each test server a separate cache.
export default defineConfig((env) => {
  const suite = process.env.PLAYWRIGHT_SUITE;
  if (!suite || !/^[a-z0-9-]+$/u.test(suite)) throw new Error("Invalid Playwright suite name");
  return { ...application(env), cacheDir: `node_modules/.vite-playwright/${suite}` };
});
