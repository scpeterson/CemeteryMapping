import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import test from "node:test";
import { extractDeedText } from "./deeds/extractPdf.mjs";

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "deed-extraction-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const path = join(directory, "deed.pdf");
  await writeFile(path, "%PDF-1.4\n%%EOF\n");
  return path;
}

test("searchable PDFs need no OCR; process execution is bounded and never uses a shell", async t => {
  const path = await fixture(t);
  const calls = [];
  const text = "Grantee: Jane Smith\nAddress: 10 Main Street, Test City PA 15000\n";
  const result = await extractDeedText(path, { run: async (name, args, options) => {
    calls.push(name); assert.equal(options.shell, undefined); assert.equal(options.timeout, 30000);
    assert.equal(options.maxBuffer, 1048576); assert.ok(options.signal);
    assert.ok(args.includes(path));
    return { stdout: name === "pdfinfo" ? "Pages: 1\n" : `${text}\f` };
  } });
  assert.deepEqual(calls, ["pdfinfo", "pdftotext"]);
  assert.equal(result.method, "text");
  assert.equal(result.text, text);
});

test("scanned pages use bounded private images and clean temporary files", async t => {
  const path = await fixture(t);
  let temporary;
  const result = await extractDeedText(path, { run: async (name, args) => {
    if (name === "pdfinfo") return { stdout: "Pages: 1\n" };
    if (name === "pdftotext") return { stdout: "\f" };
    if (name === "pdftoppm") {
      temporary = dirname(args.at(-1));
      assert.equal((await stat(temporary)).mode & 0o777, 0o700);
      assert.ok(args.includes("2200"));
      return { stdout: "" };
    }
    assert.equal(name, "tesseract");
    return { stdout: "Grantee: Jane Smith" };
  } });
  assert.equal(result.method, "ocr");
  assert.equal(result.text, "Grantee: Jane Smith");
  await assert.rejects(stat(temporary), { code: "ENOENT" });
});

test("long PDFs and native errors return actionable messages without exposing stderr", async t => {
  const path = await fixture(t);
  await assert.rejects(extractDeedText(path, { run: async () => ({ stdout: "Pages: 6\n" }) }), /up to five pages/);
  await assert.rejects(extractDeedText(path, { run: async () => { throw Object.assign(new Error("private deed text"), { code: "ENOENT" }); } }), /install Poppler and Tesseract/);
  await assert.rejects(extractDeedText(path, { run: async () => { throw new Error("private deed text"); } }), error => !error.message.includes("private deed text") && error.message.includes("manually"));
});
