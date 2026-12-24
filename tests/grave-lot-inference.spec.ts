import { expect, test } from "@playwright/test";
import { cemeteryId, detail, fixture, geometry, select, summaries } from "./fixtures/cemetery";
import { markerSummary } from "./fixtures/overview";

const otherCemetery = "22222222-2222-4222-8222-222222222222";
const markerGeometry = { type: "Point", coordinates: [-79.99, 40] };
const markerLot = {
  ...geometry,
  coordinates: geometry.coordinates.map((ring) => ring.map(([x, y]) => [x + 0.01, y])),
};

test.beforeEach(async ({ page }) => {
  await fixture(page);
  const otherGrave = { ...summaries[1], cemeteryId: otherCemetery, cemeteryName: "Other Cemetery" };
  const graves = [...summaries, otherGrave];
  await page.route("**/api/search**", (route) =>
    route.fulfill({ json: graves.map((grave) => ({ grave, reasons: [grave.id] })) }),
  );
  await page.route(`**/api/cemeteries/${otherCemetery}/grave-spaces/B-TEST`, (route) =>
    route.fulfill({ json: { ...detail("B-TEST"), ...otherGrave } }),
  );
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          { type: "Feature", properties: { id: cemeteryId, name: "Test Cemetery" }, geometry },
        ],
        sections: [],
        lots: [
          { id: "1", section: "A", name: "Center", cemeteryId, geometry },
          { id: "2", section: "A", name: "Marker", cemeteryId, geometry: markerLot },
          {
            id: "3",
            section: "B",
            name: "Foreign",
            cemeteryId: otherCemetery,
            geometry: markerLot,
          },
        ],
        graves,
        headstones: [
          { ...markerSummary, geometry: markerGeometry },
          {
            ...markerSummary,
            geometry: markerGeometry,
            id: "foreign",
            cemeteryName: "Other Cemetery",
            cemeteryId: otherCemetery,
            gravesiteId: "B-TEST",
          },
        ],
      },
    }),
  );
});

test("lot inference waits for Location and reuses the result during search", async ({ page }) => {
  // Count real calculations without relying on render timing or adding a production test hook.
  await page.route("**/src/components/detail/lotInference.ts", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        import { inferredLotForGrave as infer } from "./lotInference.ts?actual";
        export * from "./lotInference.ts?actual";
        export function inferredLotForGrave(...args) {
          performance.mark("lot-inference");
          return infer(...args);
        }`,
    }),
  );
  const calculations = () =>
    page.evaluate(() => performance.getEntriesByName("lot-inference").length);
  await page.goto("/");
  await select(page, "A-TEST");
  const location = page.getByRole("tab", { name: "Location and geometry" });
  await expect(location).toBeVisible();
  expect(await calculations()).toBe(0);
  await location.click();
  await expect(page.locator(".inferred-lot-note")).toContainText("Suggested lot 2");
  const count = await calculations();
  expect(count).toBeGreaterThan(0);
  await page.getByLabel("Search cemetery records").fill("B-TEST");
  await expect(page.locator(".result-card").filter({ hasText: "B-TEST" }).first()).toBeVisible();
  await expect(page.locator(".inferred-lot-note")).toContainText("Suggested lot 2");
  expect(await calculations()).toBe(count);
});

test("switching cemeteries refreshes lot suggestions even for the same gravesite ID", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Search cemetery records").fill("B-TEST");
  const location = page.getByRole("tab", { name: "Location and geometry" });
  for (const [cemetery, lot] of [
    ["Test Cemetery", "1"],
    ["Other Cemetery", "3"],
  ]) {
    await page
      .locator(".result-card")
      .filter({ hasText: "B-TEST" })
      .filter({ hasText: cemetery })
      .click();
    await location.click();
    await expect(page.locator(".inferred-lot-note")).toContainText(`Suggested lot ${lot}`);
  }
  await expect(page.getByRole("combobox", { name: "Assigned lot" }).locator("option")).toHaveText([
    "No assigned lot or passageway",
    "B-3",
  ]);
});

for (const width of [390, 1280]) {
  test(`lot suggestions follow the selected grave and ignore other cemeteries at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const location = page.getByRole("tab", { name: "Location and geometry" });
    const suggestion = page.locator(".inferred-lot-note");
    const picker = page.getByRole("combobox", { name: "Assigned lot" });
    await select(page, "A-TEST");
    await location.click();
    await expect(suggestion).toContainText("Suggested lot 2 — inferred from marker location");
    await expect(picker.locator("option")).toHaveText([
      "No assigned lot or passageway",
      "A-1",
      "A-2",
    ]);
    await select(page, "B-TEST");
    await expect(location).toHaveAttribute("aria-selected", "false");
    await location.click();
    await expect(suggestion).toContainText("Suggested lot 1 — inferred from gravesite center");
    await expect(picker).toHaveValue("");
    await page.getByRole("button", { name: "Use suggested lot" }).click();
    await expect(picker.locator("option:checked")).toHaveText("A-1");
  });
}
