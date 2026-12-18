import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

export function verifyPlaywrightContainer(metadata, lockedVersion, installedVersion) {
  const image = `mcr.microsoft.com/playwright:v${lockedVersion}-noble`;
  if (
    !/^\d+\.\d+\.\d+$/.test(lockedVersion ?? "") ||
    installedVersion !== lockedVersion ||
    metadata?.driverVersion !== lockedVersion ||
    metadata?.dockerImageName !== image
  ) {
    throw new Error(
      "Playwright container/package mismatch: update the pinned image tag and digest together with the lockfile.",
    );
  }
  return image;
}

export function verifyNodeVersion(version) {
  const [, minor, patch] = (version ?? "").split(".").map(Number);
  if (!/^26\.\d+\.\d+$/.test(version ?? "") || minor < 15 || (minor === 15 && patch < 1)) {
    throw new Error("The browser job requires Node >=26.15.1 <27.");
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const require = createRequire(import.meta.url);
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const metadata = JSON.parse(readFileSync("/ms-playwright/.docker-info", "utf8"));
  const installed = require("@playwright/test/package.json").version;
  const image = verifyPlaywrightContainer(
    metadata,
    lock.packages["node_modules/@playwright/test"].version,
    installed,
  );
  verifyNodeVersion(process.versions.node);
  console.log(
    `Verified ${image}; Node ${process.versions.node}; using baked browser dependencies.`,
  );
}
