import { fieldChanges } from "../src/lib/fieldConflictChanges";
import { expect, test, type Page } from "@playwright/test";
import { fixture } from "./fixtures/cemetery";
import { formatReportValue } from "../src/components/reports/reportFormatting";
import { formatConflictValue } from "../src/components/field/formatConflictValue";

test("report cells format scalars and omit unsupported values", () => {
  for (const value of [undefined, null, "", {}, ["invalid"]])
    expect(formatReportValue(value)).toBe("—");
  expect(formatReportValue(false)).toBe("false");
  expect(formatReportValue(0)).toBe("0");
  expect(formatReportValue("2026-09-07T12:00:00Z")).toBe("2026-09-07");
});

test("conflict review preserves labels, blanks and structured values", () => {
  const options = [{ id: "m", label: "Marble" }];
  expect(formatConflictValue("m", options)).toBe("Marble");
  expect(formatConflictValue("notes", options)).toBe("notes");
  expect(formatConflictValue(null, options)).toBe("(blank)");
  expect(formatConflictValue(false, options)).toBe("false");
  expect(formatConflictValue([{ width: 0 }], options)).toBe('[{"width":0}]');
});

async function runReport(
  page: Page,
  rows: Record<string, unknown>[],
  layout = "marker-burial-pages",
) {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await fixture(page);
  const report = {
    id: "photos",
    title: "Marker photos",
    category: "Markers",
    requiredRole: "reader",
    parameters: [],
    examples: [],
    description: "Photos",
  };
  await page.route("**/api/reports", (route) => route.fulfill({ json: [report] }));
  await page.route("**/api/reports/run", (route) =>
    route.fulfill({
      json: {
        report,
        summary: "Report results",
        layout: layout === "table" ? undefined : layout,
        generatedAt: "2026-09-07T12:00:00Z",
        columns: [{ key: "monument", label: "Monument ID" }],
        notes: [],
        rows,
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /^Open reports:/ }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
}

test("marker reports ignore malformed photos and text while preserving numeric locations", async ({
  page,
}) => {
  const marker = { marker_id: "TEST", marker_uuid: "test", photo_url: { url: "invalid" } };
  await runReport(page, [
    {
      ...marker,
      burial_uuid: "first",
      section: {},
      grave: "G-72",
      nhg_text: {},
      person: "First",
    },
    {
      ...marker,
      burial_uuid: "second",
      section: 0,
      grave: 12,
      nhg_text: "Original transcription",
      person: "Second",
    },
  ]);
  const article = page.locator(".marker-burial-page");
  await expect(article).toContainText("No marker photo available");
  await expect(article).toContainText("G-72 · Section 0 · 12");
  await expect(article).not.toContainText("[object Object]");
  await expect(article.locator(".marker-burial-nhg p")).toHaveText([
    "No linked NHG text.",
    "Original transcription",
  ]);
});

test("invalid marker identifiers cannot combine unrelated burial pages", async ({ page }) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("same key")) warnings.push(message.text());
  });
  await runReport(page, [
    { marker_uuid: {}, marker_id: 0, burial_uuid: {}, person: "First" },
    { marker_uuid: {}, marker_id: 0, burial_uuid: {}, person: "Second" },
    { marker_uuid: {}, marker_id: "B", person: "Third" },
    { marker_id: [], person: "Fourth" },
    { marker_id: [], person: "Fifth" },
  ]);
  const pages = page.locator(".marker-burial-page");
  await expect(pages).toHaveCount(4);
  await expect(pages.first().locator(".marker-burial-person")).toHaveCount(2);
  await expect(pages.nth(1)).toContainText("Third");
  expect(warnings).toEqual([]);
});

test("monument link names use the formatted report value", async ({ page }) => {
  await runReport(page, [{ monument: {}, monumentRecord: { id: "marker-1" } }], "table");
  await expect(page.getByRole("button", { name: "Open monument —", exact: true })).toHaveText("—");
});

test("field changes only use string identifiers for nested paths", () => {
  const faces = (id: unknown, label: string) => ({ faces: [{ id, label }] });
  for (const id of ["front", ["front"], {}]) {
    const original = faces(id, "original");
    const changes = fieldChanges(original, faces(id, "edited"), original);
    expect(changes.map((change) => change.path)).toEqual([
      typeof id === "string" ? ["faces", "front", "label"] : ["faces"],
    ]);
  }
});

test("inspection recovery only accepts supported string source types", async ({ page }) => {
  await page.goto("/field/");
  const accepted = await page.evaluate(async () => {
    const path = "/src/lib/inspectionDraftRecovery.ts";
    const { readInspectionRecovery } = await import(path);
    const key = "test-inspection-recovery";
    return ["field_survey", "nhg", "historical", ["nhg"], {}, "invalid"].map((sourceType) => {
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          savedAt: new Date().toISOString(),
          updating: false,
          step: 0,
          draft: {
            sourceType,
            id: "draft",
            inspectedAt: "",
            source: "",
            conditionId: "",
            conditionNotes: "",
            inscription: "",
            faces: [{ id: "front", label: "Front", inscription: "" }],
          },
        }),
      );
      return readInspectionRecovery(key) !== null;
    });
  });
  expect(accepted).toEqual([true, true, true, false, false, false]);
});
