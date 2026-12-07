import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtemp, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import ExcelJS from "exceljs";
import { normalizedRows, importableRows } from "./db-import-headstones-xlsx.mjs";
import { registryRows, parseRegistryRow } from "./db-import-deed-registry-xlsx.mjs";

async function withDirectory(run) {
  const directory = await mkdtemp(join(tmpdir(), "xlsx-import-{compatibility}-"));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

for (const date1904 of [false, true]) {
  test(`headstone XLSX read preserves physical rows, cell values and generated records (${date1904 ? 1904 : 1900} dates)`, async () => {
    await withDirectory(async (directory) => {
      const workbook = new ExcelJS.Workbook();
      workbook.properties.date1904 = date1904;
      const sheet = workbook.addWorksheet("GPS");
      workbook.addWorksheet("Other").addRow(["Not GPS data"]);
      sheet.addRow(["Latitude", "Longitude", "Person1First", "Person1Last", "Person1Yob", "Person1Yod", "NhgSection", "NhgPage", "HistoricalDate", "Formula", "Error", "Person2First", "Person2Last"]);
      sheet.getRow(3).values = [
        { formula: "40+0.5", result: 40.5 }, -80,
        { richText: [{ text: "Zoë" }, { text: " María" }] },
        { text: "Müller", hyperlink: "https://example.invalid/person" },
        { formula: "1800+45", result: 1845 }, 1901, "A", 12,
        new Date("1845-06-15T00:00:00.000Z"),
        { formula: "1+1" }, { error: "#N/A" }, "François", "Müller",
      ];
      sheet.getRow(6).values = [40.6, -80.1, "Ada", "Byron", 1815, 1852, "G", 8];
      sheet.mergeCells("D6:D7");
      sheet.getRow(7).getCell(1).value = 40.7;
      sheet.getRow(7).getCell(2).value = -80.2;
      sheet.getRow(7).getCell(3).value = "Anne";
      sheet.getRow(10).getCell(3).value = "Note without coordinates";
      const file = join(directory, "headstones.xlsx");
      await workbook.xlsx.writeFile(file);

      const rows = await normalizedRows(file);
      assert.deepEqual(rows, await normalizedRows(file, "GPS"));
      assert.deepEqual(rows.map(({ rowNumber }) => rowNumber), [3, 6, 7, 10]);
      const row = rows[0].row;
      assert.equal(row.Latitude, 40.5);
      assert.equal(row.Person1First, "Zoë María");
      assert.equal(row.Person1Last, "Müller");
      assert.equal(row.Person1Yob, 1845);
      assert.equal(row.HistoricalDate.toISOString(), "1845-06-15T00:00:00.000Z");
      assert.deepEqual(row.Formula, { formula: "1+1" });
      assert.deepEqual(row.Error, { error: "#N/A" });
      assert.equal(rows[2].row.Person1Last, "Byron");
      const records = importableRows(rows, {});
      assert.deepEqual(records.map(({ headstoneId }) => headstoneId), ["TLC-HS-0003", "TLC-HS-0006", "TLC-HS-0007"]);
      assert.deepEqual(records[0].gravesites.map(({ gravesiteId }) => gravesiteId), ["TLC-GPS-0003-01", "TLC-GPS-0003-02"]);
      assert.deepEqual(records[0].people.map(({ fullName }) => fullName), ["Zoë María Müller", "François Müller"]);
      assert.equal(records[0].people[0].birthDate, "1845");
      assert.equal(records[0].geometry.type, "MultiPolygon");
      assert.equal(records[0].geometry.coordinates[0][0][0][0], -80);
      await assert.rejects(normalizedRows(file, "Missing"), /Sheet not found/);
    });
  });

  test(`deed registry XLSX read preserves worksheets, owner/note rows and historical dates (${date1904 ? 1904 : 1900} dates)`, async () => {
    await withDirectory(async (directory) => {
      const workbook = new ExcelJS.Workbook();
      workbook.properties.date1904 = date1904;
      for (const name of ["Original 2017", "Investigated", "Updated 2022"]) {
        const sheet = workbook.addWorksheet(name);
        sheet.getRow(3).values = ["Last Name", "First Name", "Address", "City", "State", "Lot Number", "Section", "Remarks", "Last Known Date", "Deed on File", "Deed Register on File", "Modern Section"];
        sheet.getRow(5).values = ["Müller", "Zoë María", "  12   Main St  ", "Town", "PA", "G - 47-49", "", "3 graves", new Date("1845-06-15T00:00:00.000Z"), "Yes", "No", "G"];
        sheet.getRow(8).values = ["", "", "", "", "", "Removed from Registry", "", "No supporting evidence", "", "", "", "Review"];
        sheet.getRow(10).values = ["Byron", "Ada", "", "", "", "52", "NA", "4 graves used", "1951"];
        sheet.mergeCells("A10:A11");
        sheet.getRow(11).getCell(2).value = "Anne";
      }
      const file = join(directory, "registry.xlsx");
      await workbook.xlsx.writeFile(file);
      const rows = await registryRows(file);
      for (const name of ["Original 2017", "Investigated", "Updated 2022"]) {
        assert.deepEqual(await registryRows(file, name), rows);
      }
      assert.deepEqual(rows.map(({ rowNumber }) => rowNumber), [5, 8, 10, 11]);
      assert.equal(rows[0].lastKnownDate, "1845-06-15");
      assert.equal(rows[0].address, "12 Main St");
      assert.equal(rows[0].modernSection, "G");
      assert.equal(rows[0].firstName, "Zoë María");
      assert.deepEqual(parseRegistryRow(rows[0]).parsedGraveNumbers, ["47", "48", "49"]);
      assert.equal(rows[1].rowType, "investigation_note");
      assert.equal(rows[1].lot, null);
      assert.equal(rows[1].remarks, "Removed from Registry No supporting evidence");
      assert.equal(rows[2].lastKnownDate, "1951");
      assert.equal(rows[3].lastName, "Byron");
      await assert.rejects(registryRows(file, "Missing"), /Worksheet not found/);
    });
  });
}

// WorkbookReader is the ExcelJS path that actually consumes the unzipper override.
// Exercise streaming ZIP output/input; importer date/string semantics are tested above.
test("ExcelJS streaming ZIP reader/writer round-trips rows with the updated unzipper", async () => {
  await withDirectory(async (directory) => {
    const filename = join(directory, "streamed.xlsx");
    const writer = new ExcelJS.stream.xlsx.WorkbookWriter({ filename, useSharedStrings: true, useStyles: true });
    const sheet = writer.addWorksheet("Streaming");
    sheet.addRow([42, 7]).commit();
    sheet.addRow([43, { formula: "1+1", result: 2 }]).commit();
    await writer.commit();
    const rows = [];
    const reader = new ExcelJS.stream.xlsx.WorkbookReader(filename, { sharedStrings: "cache", styles: "cache" });
    for await (const worksheet of reader) {
      for await (const row of worksheet) rows.push(row.values.slice(1));
    }
    assert.deepEqual(rows, [[42, 7], [43, { formula: "1+1", result: 2 }]]);
  });
});

test("archiver-utils expands paths and honors ignores inside a directory containing braces", async () => {
  await withDirectory(async (directory) => {
    await mkdir(join(directory, "nested"));
    await writeFile(join(directory, "keep.txt"), "keep");
    await writeFile(join(directory, "skip.log"), "private");
    await writeFile(join(directory, "nested", "other.txt"), "nested");
    const require = createRequire(import.meta.url);
    const archiverRequire = createRequire(require.resolve("archiver"));
    const zipRequire = createRequire(archiverRequire.resolve("zip-stream"));
    for (const consumer of [archiverRequire, zipRequire]) {
      const utils = consumer("archiver-utils");
      assert.deepEqual(utils.file.expand({ cwd: directory, root: directory, ignore: ["/skip.log"], nodir: true }, "*"), ["keep.txt"]);
      assert.deepEqual(utils.file.expand({ cwd: directory, nodir: true }, ["**/*.txt", "!nested/**"]), ["keep.txt"]);
    }
  });
});
