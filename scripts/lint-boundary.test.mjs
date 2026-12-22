import assert from "node:assert/strict";
import test from "node:test";
import { ESLint } from "eslint";

test("scratch files are ignored while maintained sources remain linted", async () => {
  const eslint = new ESLint();
  assert.equal(await eslint.isPathIgnored("tmp/investigation.mjs"), true);
  assert.equal(await eslint.isPathIgnored("tmp/nested/one-off.ts"), true);
  for (const path of [
    "scripts/maintained.mjs",
    "server/maintained.mjs",
    "src/lib/maintained.ts",
    "tests/maintained.spec.ts",
  ]) {
    assert.equal(await eslint.isPathIgnored(path), false, path);
  }
});
test("maintained server and script errors are still reported with Node globals", async () => {
  const eslint = new ESLint();
  for (const filePath of ["server/maintained.mjs", "scripts/maintained.mjs"]) {
    const [result] = await eslint.lintText("console.log(process.version, undeclaredValue);", {
      filePath,
    });
    assert.equal(result.errorCount, 1);
    assert.equal(result.messages[0].ruleId, "no-undef");
    assert.match(result.messages[0].message, /undeclaredValue/u);
  }
});

test("only application TypeScript uses the typed lint project", async () => {
  const eslint = new ESLint();
  for (const path of ["src/App.tsx", "src/lib/geojson.ts"]) {
    const config = await eslint.calculateConfigForFile(path);
    assert.equal(config.languageOptions.parserOptions.project, "./tsconfig.app.json", path);
    assert.equal(config.rules["@typescript-eslint/no-floating-promises"][0], 2, path);
    assert.equal(
      config.rules["@typescript-eslint/no-unnecessary-type-assertion"]?.[0] ?? 0,
      0,
      path,
    );
  }
  for (const path of [
    "tests/maintained.spec.ts",
    "benchmarks/map-updates.spec.ts",
    "shared/contracts.ts",
    "playwright.config.ts",
    "scripts/maintained.mjs",
    "server/maintained.mjs",
  ]) {
    const config = await eslint.calculateConfigForFile(path);
    assert.ok(!config.languageOptions.parserOptions.project, path);
    assert.ok(!config.languageOptions.parserOptions.projectService, path);
    for (const rule of [
      "await-thenable",
      "no-floating-promises",
      "no-misused-promises",
      "no-deprecated",
    ]) {
      assert.equal(config.rules[`@typescript-eslint/${rule}`]?.[0] ?? 0, 0, path);
    }
  }
});

test("invalid awaits and floating promises fail lint while callbacks and deprecations warn", async () => {
  // CI single-run mode reads the project file from disk instead of the lintText example.
  const eslint = new ESLint({
    overrideConfig: {
      languageOptions: { parserOptions: { disallowAutomaticSingleRunInference: true } },
    },
  });
  const [result] = await eslint.lintText(
    `export async function invalidAwait() { await 42; }
     Promise.resolve(1);
     void Promise.resolve(2);
     export const callback: () => void = async () => {};
     /** @deprecated Use current instead. */
     export const legacy = 1;
     export const current = legacy;`,
    { filePath: "src/lib/geojson.ts" },
  );
  assert.deepEqual(
    result.messages.map(({ ruleId, severity }) => [ruleId, severity]),
    [
      ["@typescript-eslint/await-thenable", 2],
      ["@typescript-eslint/no-floating-promises", 2],
      ["@typescript-eslint/no-misused-promises", 1],
      ["@typescript-eslint/no-deprecated", 1],
    ],
  );
});
