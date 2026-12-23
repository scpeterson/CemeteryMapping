import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import type { Manifest, Plugin } from "vite";

const fieldEntry = "src/components/field/FieldCollectionPage.tsx";
const budgetKiB = 256;

export function fieldAssets(manifest: Manifest) {
  const visited = new Set<string>();
  const files = new Set<string>();

  function visit(key: string) {
    if (visited.has(key)) return;
    visited.add(key);
    const chunk = manifest[key];
    if (!chunk) throw new Error(`Missing offline dependency: ${key}`);
    for (const file of [chunk.file, ...(chunk.css ?? []), ...(chunk.assets ?? [])]) {
      // Match the service worker's static asset policy. Never cache API or media URLs.
      if (!/^assets\/[\w.-]+\.(js|css|woff2?)$/u.test(file))
        throw new Error(`Unsupported offline asset: ${file}`);
      files.add(`/${file}`);
    }
    for (const dependency of chunk.imports ?? []) visit(dependency);
  }

  // The SPA entry dynamically imports every workspace. Only the field route is
  // needed offline, along with the static dependencies of both entry points.
  visit("index.html");
  visit(fieldEntry);
  if (files.size > 200) throw new Error("Offline list exceeds the service worker's 200-file limit");
  return [...files].sort();
}

export function writeFieldAssets(directory: string, manifest: Manifest) {
  const files = fieldAssets(manifest);
  const hashes: Record<string, string> = {};
  let bytes = 0;
  for (const path of ["/field/", ...files]) {
    const content = readFileSync(join(directory, path === "/field/" ? "index.html" : path));
    hashes[path] = createHash("sha256").update(content).digest("hex");
    if (path !== "/field/") bytes += gzipSync(content).byteLength;
  }
  const size = (bytes / 1024).toFixed(2);
  if (bytes > budgetKiB * 1024)
    throw new Error(`Offline field assets: ${size} KiB gzip exceeds ${budgetKiB} KiB`);
  const revision = createHash("sha256").update(JSON.stringify(hashes)).digest("hex").slice(0, 16);
  writeFileSync(join(directory, "field-assets.json"), JSON.stringify({ revision, files, hashes }));
  console.log(`Offline field assets: ${files.length} files, ${size} / ${budgetKiB} KiB gzip`);
}

export function fieldAssetsPlugin(): Plugin {
  return {
    name: "field-offline-assets",
    apply: "build",
    writeBundle(options) {
      if (!options.dir) throw new Error("The field shell requires a build output directory.");
      // Read final names after Rolldown writes the build, including custom output directories.
      const manifest = JSON.parse(readFileSync(join(options.dir, ".vite/manifest.json"), "utf8"));
      writeFieldAssets(options.dir, manifest);
    },
  };
}
