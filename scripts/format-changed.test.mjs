import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { changedFiles } from "./format-changed.mjs";

const script = fileURLToPath(new URL("./format-changed.mjs", import.meta.url));

test("changed-file formatting includes branch, staged, unstaged and new files while respecting exclusions", () => {
  const root = mkdtempSync(join(tmpdir(), "cemetery-format-"));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  const put = (name, text) => {
    const path = join(root, name);
    mkdirSync(join(path, ".."), { recursive: true });
    writeFileSync(path, text);
  };
  const run = (...args) =>
    spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: "utf8" });
  try {
    git("init", "--quiet");
    git("config", "user.email", "fixture@example.invalid");
    git("config", "user.name", "Formatting fixture");
    put(".gitignore", ".runtime/\n");
    put(".prettierrc.json", "{}\n");
    put(".prettierignore", "src/generated/\npackage-lock.json\n");
    put("src/untouched.ts", "const untouched=1\n");
    put("src/staged.ts", "export const staged = 1;\n");
    put("src/unstaged.ts", "export const unstaged = 1;\n");
    put("src/deleted.ts", "export const deleted = 1;\n");
    git("add", ".");
    git("commit", "--quiet", "-m", "baseline");
    const base = git("rev-parse", "HEAD");
    put("src/branch.ts", "export const branch=1\n");
    git("add", ".");
    git("commit", "--quiet", "-m", "branch change");
    put("src/staged.ts", "export const staged=2\n");
    git("add", "src/staged.ts");
    put("src/unstaged.ts", "export const unstaged=2\n");
    put("benchmarks/selection.spec.ts", "export const sample=1\n");
    put("src/space name.ts", "export const next=3\n");
    put("src/generated/fixture.ts", "const generated=1\n");
    put(".runtime/private.json", '{"private":true}');
    put("memory.md", "private notes\n");
    put("package-lock.json", '{"lockfileVersion":3}');
    symlinkSync(join(root, "src/untouched.ts"), join(root, "src/link.ts"));
    rmSync(join(root, "src/deleted.ts"));
    const names = changedFiles(root, base);
    for (const name of [
      "src/branch.ts",
      "src/staged.ts",
      "src/unstaged.ts",
      "src/space name.ts",
      "benchmarks/selection.spec.ts",
    ])
      assert.ok(names.includes(name), name);
    for (const name of [
      "src/untouched.ts",
      "src/deleted.ts",
      "src/link.ts",
      "memory.md",
      ".runtime/private.json",
    ])
      assert.ok(!names.includes(name), name);
    assert.equal(run("--check", "--base", base).status, 1);
    assert.equal(run("--write", "--base", base).status, 0);
    assert.equal(run("--check", "--base", base).status, 0);
    assert.equal(readFileSync(join(root, "src/space name.ts"), "utf8"), "export const next = 3;\n");
    assert.equal(readFileSync(join(root, "src/untouched.ts"), "utf8"), "const untouched=1\n");
    assert.equal(
      readFileSync(join(root, "src/generated/fixture.ts"), "utf8"),
      "const generated=1\n",
    );
    assert.equal(readFileSync(join(root, "package-lock.json"), "utf8"), '{"lockfileVersion":3}');
    assert.equal(run("--check", "--base", "missing-reference").status, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
