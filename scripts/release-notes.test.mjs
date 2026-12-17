import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

test("the installed package version has bundled user-facing release notes", () => {
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
  const releases = JSON.parse(
    readFileSync(new URL("../src/data/releaseNotes.json", import.meta.url)),
  );
  assert(
    Object.hasOwn(releases, version),
    `Add plain-language release notes for ${version} when preparing the release`,
  );
  for (const [releaseVersion, { date, changes }] of Object.entries(releases)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, `Add an ISO release date for ${releaseVersion}`);
    assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date);
    assert(Array.isArray(changes) && changes.length > 0, `Add notes for ${releaseVersion}`);
    assert(changes.every((change) => typeof change === "string" && change.trim()));
  }
});
