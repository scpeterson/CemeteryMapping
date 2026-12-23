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
    assert.deepEqual(
      config.rules["@typescript-eslint/no-base-to-string"],
      [2, { checkUnknown: true }],
      path,
    );
    assert.equal(config.rules["@typescript-eslint/only-throw-error"][0], 2, path);
    assert.equal(config.rules["@typescript-eslint/no-confusing-void-expression"][0], 2, path);
    assert.equal(config.rules["@typescript-eslint/switch-exhaustiveness-check"][0], 2, path);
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
      "no-base-to-string",
      "only-throw-error",
      "no-confusing-void-expression",
      "switch-exhaustiveness-check",
      "no-misused-promises",
      "no-deprecated",
    ]) {
      assert.equal(config.rules[`@typescript-eslint/${rule}`]?.[0] ?? 0, 0, path);
    }
  }
});

function typedESLint() {
  // CI single-run mode reads the project file from disk instead of the lintText example.
  return new ESLint({
    overrideConfig: {
      languageOptions: { parserOptions: { disallowAutomaticSingleRunInference: true } },
    },
  });
}

test("string conversion requires narrowing unknown values and handling objects", async () => {
  const [result] = await typedESLint().lintText(
    `const row = { label: "Vase" };
     export const invalid = String(row);
     export const valid = String(row.label);
     export const count = String(0);
     export const unsafe = (value:unknown) => String(value);
     export const safe = (value:unknown) => typeof value === "number" ? String(value) : "";`,
    { filePath: "src/lib/geojson.ts" },
  );
  assert.deepEqual(
    result.messages.map(({ line, ruleId, severity }) => [line, ruleId, severity]),
    [
      [2, "@typescript-eslint/no-base-to-string", 2],
      [5, "@typescript-eslint/no-base-to-string", 2],
    ],
  );
});

test("union switches require all cases or an intentional default", async () => {
  const [result] = await typedESLint().lintText(
    `type Tab = "audit" | "records";
     export function missing(tab: Tab) {
       switch (tab) { case "records": return 1; }
       return 0;
     }
     export function complete(tab: Tab) {
       switch (tab) { case "records": return 1; case "audit": return 2; }
     }
     export function shared(tab: Tab) {
       switch (tab) { case "records": return 1; default: return 0; }
     }`,
    { filePath: "src/lib/geojson.ts" },
  );
  assert.deepEqual(
    result.messages.map(({ line, ruleId, severity }) => [line, ruleId, severity]),
    [[3, "@typescript-eslint/switch-exhaustiveness-check", 2]],
  );
});

test("invalid awaits and floating promises are errors while callbacks and deprecations warn", async () => {
  const [result] = await typedESLint().lintText(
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

test("typed lint rejects unsafe throws and void results while allowing shorthand callbacks", async () => {
  const [result] = await typedESLint().lintText(
    `declare function setOpen(open: boolean): void;
     export const onClick = () => setOpen(true);
     export const result = setOpen(false);
     export function fail() { throw "invalid"; }
     export function failUnknown(reason: unknown) { throw reason; }
     export function failAny(text: string) { throw JSON.parse(text); }
     export function valid() { throw new Error("invalid"); }
     export function rethrow() { try { valid(); } catch (error) { setOpen(false); throw error; } }`,
    { filePath: "src/lib/geojson.ts" },
  );
  assert.deepEqual(
    result.messages.map(({ line, ruleId, severity }) => [line, ruleId, severity]),
    [
      [3, "@typescript-eslint/no-confusing-void-expression", 2],
      [4, "@typescript-eslint/only-throw-error", 2],
      [5, "@typescript-eslint/only-throw-error", 2],
      [6, "@typescript-eslint/only-throw-error", 2],
    ],
  );
});
