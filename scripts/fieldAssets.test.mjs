import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fieldAssets, writeFieldAssets } from "./fieldAssets.ts";

const field = "src/components/field/FieldCollectionPage.tsx";
const fixture = () => ({
  "index.html": {
    file: "assets/index.js",
    imports: ["shared"],
    dynamicImports: [field, "map"],
    css: ["assets/index.css"],
  },
  [field]: { file: "assets/field.js", imports: ["index.html", "shared"] },
  shared: {
    file: "assets/shared.js",
    imports: ["index.html"],
    css: ["assets/index.css"],
    assets: ["assets/font.woff2"],
  },
  map: { file: "assets/map.js", assets: ["assets/worker.js"] },
});

test("offline assets include shared styles and fonts once across cycles and omit other workspaces", () => {
  assert.deepEqual(fieldAssets(fixture()), [
    "/assets/field.js",
    "/assets/font.woff2",
    "/assets/index.css",
    "/assets/index.js",
    "/assets/shared.js",
  ]);
});

test("offline preparation fails at build time for missing dependencies and unsafe URLs", () => {
  for (const key of ["index.html", field, "shared"]) {
    const manifest = fixture();
    delete manifest[key];
    assert.throws(() => fieldAssets(manifest), /Missing offline dependency/);
  }
  for (const path of [
    "api/me",
    "assets/../private.js",
    "https://example.org/app.js",
    "assets/user.jpg",
  ]) {
    const manifest = fixture();
    manifest.shared.assets.push(path);
    assert.throws(() => fieldAssets(manifest), /Unsupported offline asset/);
  }
});

test("the offline budget includes shared assets and a failed build does not replace the file list", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "field-assets-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, "assets"));
  const manifest = fixture();
  const list = join(dir, "field-assets.json");
  writeFileSync(join(dir, "index.html"), "field shell");
  for (const path of fieldAssets(manifest)) writeFileSync(join(dir, path), "fixture");
  writeFieldAssets(dir, manifest);
  const original = JSON.parse(readFileSync(list, "utf8"));
  assert.match(original.revision, /^[a-f0-9]{16}$/u);
  assert.deepEqual(Object.keys(original.hashes), ["/field/", ...original.files]);
  for (const hash of Object.values(original.hashes)) assert.match(hash, /^[a-f0-9]{64}$/u);
  manifest.map.file = "assets/map-changed.js";
  writeFieldAssets(dir, manifest);
  assert.deepEqual(JSON.parse(readFileSync(list, "utf8")), original);
  writeFileSync(join(dir, "index.html"), "updated shell");
  writeFieldAssets(dir, manifest);
  const updated = JSON.parse(readFileSync(list, "utf8"));
  assert.notEqual(updated.revision, original.revision);
  assert.notEqual(updated.hashes["/field/"], original.hashes["/field/"]);
  writeFileSync(join(dir, "assets/font.woff2"), randomBytes(260 * 1024));
  assert.throws(() => writeFieldAssets(dir, manifest), /exceeds 256 KiB/);
  assert.deepEqual(JSON.parse(readFileSync(list, "utf8")), updated);
});
