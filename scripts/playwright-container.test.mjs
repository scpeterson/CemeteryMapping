import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { verifyPlaywrightContainer, verifyNodeVersion } from "./check-playwright-container.mjs";

const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const version = lock.packages["node_modules/@playwright/test"].version;
const differentVersion = "0.0.0";
const metadata = {
  driverVersion: version,
  dockerImageName: `mcr.microsoft.com/playwright:v${version}-noble`,
};

test("container preflight accepts the exact locked and installed Playwright version", () => {
  assert.equal(verifyPlaywrightContainer(metadata, version, version), metadata.dockerImageName);
});

test("container preflight rejects missing metadata, package drift and a different image", () => {
  for (const [info, locked, installed] of [
    [undefined, version, version],
    [metadata, differentVersion, version],
    [metadata, version, differentVersion],
    [{ ...metadata, driverVersion: differentVersion }, version, version],
    [{ ...metadata, dockerImageName: "mcr.microsoft.com/playwright:latest" }, version, version],
    [{}, undefined, undefined],
  ])
    assert.throws(
      () => verifyPlaywrightContainer(info, locked, installed),
      /container\/package mismatch/,
    );
});

test("container preflight enforces the repository Node minimum and major", () => {
  for (const version of ["26.15.1", "26.16.0"])
    assert.doesNotThrow(() => verifyNodeVersion(version));
  for (const version of ["26.15.0", "26.14.9", "24.24.0", "25.0.0", "27.0.0", "", undefined]) {
    assert.throws(() => verifyNodeVersion(version), /requires Node/);
  }
});

test("all browser jobs share the immutable image matching the lockfile", () => {
  const workflow = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8");
  const benchmarks = readFileSync(
    new URL("../.github/workflows/runtime-benchmarks.yml", import.meta.url),
    "utf8",
  );
  const images =
    workflow.match(/mcr\.microsoft\.com\/playwright:v[\w.-]+@sha256:[a-f0-9]{64}/gu) ?? [];
  assert.equal(
    images.length,
    3,
    "fixture, WebKit and database browser phases must all pin an image",
  );
  assert.equal(new Set(images).size, 1, "browser jobs must use the same tag and digest");
  assert.ok(images[0].startsWith(`${metadata.dockerImageName}@sha256:`));
  assert.deepEqual(
    benchmarks.match(/mcr\.microsoft\.com\/playwright:v[\w.-]+@sha256:[a-f0-9]{64}/gu),
    [images[0]],
  );
  assert.ok(
    !workflow.includes("playwright install --with-deps"),
    "CI browser dependencies must come from the pinned image",
  );
});
