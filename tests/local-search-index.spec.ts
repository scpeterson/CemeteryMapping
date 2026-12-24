import { expect, test } from "@playwright/test";
import { indexSearchGraves, searchGraves, searchLots, searchMonuments } from "../src/lib/search";
import type { CemeteryData, GraveStatus } from "../src/types";
import { cemeteryId, fixture, geometry, summaries } from "./fixtures/cemetery";
import { markerSummary } from "./fixtures/overview";

const statuses = new Set<GraveStatus>(["available", "sold"]);
const lot = { id: "7", cemeteryId, section: " A ", block: " B ", name: "Église", geometry };
const grave = { ...summaries[0], displayLabel: "Église", labelAliases: ["Old Église", "Église-7"] };
const monument = { ...markerSummary, headstoneId: "ÉGLISE-M" };

test("local search reuses normalized fields until their collection is replaced", () => {
  const reads = { grave: 0, lot: 0, monument: 0 };
  const data = {
    graves: [
      {
        ...grave,
        get displayLabel() {
          reads.grave++;
          return grave.displayLabel;
        },
      },
    ],
    lots: [
      {
        ...lot,
        get name() {
          reads.lot++;
          return lot.name;
        },
      },
    ],
    headstones: [
      {
        ...monument,
        get headstoneId() {
          reads.monument++;
          return monument.headstoneId;
        },
      },
    ],
  } as Pick<CemeteryData, "graves" | "lots" | "headstones">;
  const search = (query: string) => [
    ...searchGraves(data, query, statuses),
    ...searchLots(data, query),
    ...searchMonuments(data, query, statuses),
  ];
  expect(search(" ")).toHaveLength(1);
  expect(reads).toEqual({ grave: 0, lot: 0, monument: 0 });
  expect(search("missing")).toEqual([]);
  const first = { ...reads };
  expect(search("absent")).toEqual([]);
  expect(reads).toEqual(first);
  data.graves = [{ ...data.graves[0], displayLabel: "Updated", labelAliases: [] }];
  expect(search("updated")).toHaveLength(1);
  expect(reads.lot).toBe(first.lot);
  expect(reads.monument).toBe(first.monument);
  data.lots = [{ ...data.lots[0], name: "Updated" }];
  data.headstones = [{ ...data.headstones[0], headstoneId: "Updated" }];
  expect(search("updated")).toHaveLength(3);
  expect(search("eglise")).toEqual([]);
});

test("normalized queries keep original reasons, ordering, blank searches and current linked statuses", () => {
  const data = {
    graves: [{ ...summaries[1], displayLabel: "Église East" }, grave],
    lots: [lot],
    headstones: [monument],
  } as Pick<CemeteryData, "graves" | "lots" | "headstones">;
  const matches = searchGraves(data, "  EGLISE ", statuses);
  expect(matches.map((match) => match.grave.id)).toEqual(["A-TEST", "B-TEST"]);
  expect(matches[0].reasons).toEqual([
    "Grave: Église",
    "Former grave label: Old Église",
    "Former grave label: Église-7",
  ]);
  expect(searchGraves(data, "available", statuses)[0].reasons).toEqual(["Status: Available"]);
  expect(searchGraves(data, " ", statuses)[0].reasons).toEqual(["Available"]);
  expect(searchLots(data, "a-b-7")[0].reasons).toEqual(["Lot: A-B-7"]);
  expect(searchLots(data, "eglise")[0].reasons).toEqual(["Lot name: Église"]);
  expect(searchLots(data, "")).toEqual([]);
  const available = new Set<GraveStatus>(["available"]);
  expect(searchMonuments(data, "eglise", available)[0].reasons).toEqual(["Monument ID: ÉGLISE-M"]);
  data.graves = data.graves.map((item) => ({ ...item, status: "sold" }));
  const refreshed = indexSearchGraves(data.graves);
  expect(searchMonuments(data, "eglise", available, refreshed)).toEqual([]);
  expect(searchMonuments(data, "eglise", new Set(["sold"]), refreshed)).toHaveLength(1);
});

test("API failure fallback preserves category order and updates filters as the query changes", async ({
  page,
}) => {
  await fixture(page);
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          { type: "Feature", properties: { id: cemeteryId, name: "Test Cemetery" }, geometry },
        ],
        sections: [],
        graves: [grave],
        lots: [lot],
        headstones: [monument],
      },
    }),
  );
  await page.route("**/api/search**", (route) => route.fulfill({ status: 503, json: {} }));
  await page.goto("/");
  const input = page.getByLabel("Search cemetery records");
  const titles = page.locator(".result-card .result-title");
  await input.fill("  EGlise ");
  await expect(
    page.getByText("Search is unavailable. Showing matches from loaded map data."),
  ).toBeVisible();
  await expect(titles).toHaveText(["ÉGLISE-M", "Lot Église", "Église"]);
  await page.getByRole("combobox", { name: "Show one status" }).selectOption("sold");
  await expect(titles).toHaveText(["Lot Église"]);
  await page.getByRole("combobox", { name: "Show one status" }).selectOption("available");
  await input.fill("old eglise");
  await expect(titles).toHaveText(["Église"]);
  await expect(page.locator(".result-reason")).toHaveText("Former grave label: Old Église");
  await input.clear();
  await expect(titles).toHaveText(["Église"]);
  await expect(page.locator(".result-reason")).toHaveCount(0);
});
