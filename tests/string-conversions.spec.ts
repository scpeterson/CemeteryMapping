import { expect, test } from "@playwright/test";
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

test("marker reports ignore malformed photos and text while preserving numeric locations", async ({
  page,
}) => {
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
  const marker = { marker_id: "TEST", marker_uuid: "test", photo_url: { url: "invalid" } };
  await page.route("**/api/reports/run", (route) =>
    route.fulfill({
      json: {
        report,
        layout: "marker-burial-pages",
        generatedAt: "2026-09-07T12:00:00Z",
        columns: [],
        notes: [],
        rows: [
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
        ],
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /^Open reports:/ }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  const article = page.locator(".marker-burial-page");
  await expect(article).toContainText("No marker photo available");
  await expect(article).toContainText("G-72 · Section 0 · 12");
  await expect(article).not.toContainText("[object Object]");
  await expect(article.locator(".marker-burial-nhg p")).toHaveText([
    "No linked NHG text.",
    "Original transcription",
  ]);
});
