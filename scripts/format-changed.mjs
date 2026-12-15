import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as prettier from "prettier";

const maintainedRoots = [
  "src/",
  "server/",
  "shared/",
  "scripts/",
  "tests/",
  "benchmarks/",
  "public/",
  "docs/",
  ".github/",
];
const maintainedRootFiles = new Set([
  "package.json",
  "README.md",
  "CHANGELOG.md",
  ".prettierrc.json",
]);

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

export function changedFiles(root, base) {
  if (!base || base.startsWith("-")) throw new Error("A Git base revision is required.");
  const ancestor = git(root, ["merge-base", base, "HEAD"]).trim();
  const paths = [
    ...git(root, [
      "diff",
      "--name-only",
      "--no-renames",
      "--diff-filter=ACMRT",
      "-z",
      ancestor,
    ]).split("\0"),
    ...git(root, ["ls-files", "--others", "--exclude-standard", "-z"]).split("\0"),
  ];
  return [...new Set(paths)]
    .filter((path) => {
      if (
        !path ||
        !(
          maintainedRoots.some((prefix) => path.startsWith(prefix)) ||
          maintainedRootFiles.has(path) ||
          /^(?:[\w.-]+\.config\.[cm]?[jt]s|tsconfig[\w.-]*\.json)$/.test(path)
        )
      )
        return false;
      try {
        return lstatSync(join(root, path)).isFile();
      } catch {
        return false;
      }
    })
    .sort();
}

async function main() {
  const args = process.argv.slice(2);
  const mode = args.shift();
  if (!["--check", "--write"].includes(mode))
    throw new Error("Use --check or --write [--base <revision>].");
  let base = "origin/main";
  if (args.length) {
    if (args.length !== 2 || args[0] !== "--base") throw new Error("Use --base <revision>.");
    base = args[1];
  }
  const root = git(process.cwd(), ["rev-parse", "--show-toplevel"]).trim();
  const ignorePath = [join(root, ".gitignore"), join(root, ".prettierignore")];
  let checked = 0;
  let different = false;
  for (const path of changedFiles(root, base)) {
    const absolute = join(root, path);
    const info = await prettier.getFileInfo(absolute, { ignorePath });
    if (info.ignored || !info.inferredParser) continue;
    const options = { ...(await prettier.resolveConfig(absolute)), filepath: absolute };
    const text = readFileSync(absolute, "utf8");
    const formatted = await prettier.format(text, options);
    checked++;
    if (text === formatted) continue;
    if (mode === "--write") {
      writeFileSync(absolute, formatted);
      console.log(`Formatted ${path}`);
    } else {
      different = true;
      console.error(`Unformatted: ${path}`);
    }
  }
  console.log(
    `${checked} changed maintained file(s) ${mode === "--write" ? "formatted" : "checked"}.`,
  );
  if (different) {
    console.error(`Run npm run format -- --base ${base} and commit the result.`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 2;
  });
}
