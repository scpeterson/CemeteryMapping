import { waitForMapSources } from "./fixtures/mapReady";
import { expect, test, type Page } from "@playwright/test";
import {
  fixture,
  cemeteryId,
  select,
  detail,
  gravePath,
  geometry,
  summaries,
} from "./fixtures/cemetery";
import type { GeoJSONSource, GeoJSONSourceDiff } from "maplibre-gl";

test("incremental worker updates preserve selection and replace properties, geometry and membership", async ({
  page,
}) => {
  await fixture(page);
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  await page.goto("/tests/map-highlighting.html");
  await waitForMapSources(page, ["graves"]);
  await select(page, "A-TEST");
  const key = `${cemeteryId}:A-TEST`;
  const result = await page.evaluate(async (key) => {
    const { createGeoJsonSourceUpdater } = await import("/src/components/geoJsonSourceUpdates.ts");
    const map = window.mapHighlightTest.map;
    const source = map.getSource("graves") as GeoJSONSource;
    const sync = createGeoJsonSourceUpdater();
    const initial = (await source.getData()) as GeoJSON.FeatureCollection;
    const calls: string[] = [];
    const updates: GeoJSONSourceDiff[] = [];
    const full = source.setData.bind(source),
      incremental = source.updateData.bind(source);
    source.setData = (data) => {
      calls.push("full");
      return full(data);
    };
    source.updateData = (diff) => {
      calls.push("incremental");
      updates.push(structuredClone(diff));
      return incremental(diff);
    };
    await sync(source, initial);
    map.setFeatureState({ source: "graves", id: key }, { selected: true });
    const next = structuredClone(initial);
    next.features[0].properties = {
      ...next.features[0].properties,
      status: "sold",
      obsolete: "remove me",
    };
    await sync(source, next);
    delete next.features[0].properties!.obsolete;
    next.features[0].properties!.status = "reserved";
    await sync(source, next);
    // A new geometry object verifies the worker replaces coordinates as well as properties.
    const polygon = structuredClone(initial.features[0].geometry) as GeoJSON.Polygon;
    polygon.coordinates = polygon.coordinates.map((ring) => ring.map(([x, y]) => [x + 0.00001, y]));
    next.features[0].geometry = polygon;
    await sync(source, next);
    // Rebuilt copies and in-place mutations must work back to back without
    // a redundant worker call or losing the selected feature state.
    await sync(source, structuredClone(next));
    polygon.coordinates[0][1][0] += 0.000001;
    await sync(source, next);
    await sync(source, structuredClone(next));
    const afterEdit = (await source.getData()) as GeoJSON.FeatureCollection;
    const selected = map.getFeatureState({ source: "graves", id: key }).selected;
    await sync(source, { type: "FeatureCollection", features: [next.features[0]] });
    const afterRemoval = (await source.getData()) as GeoJSON.FeatureCollection;
    await sync(source, next);
    const afterAddition = (await source.getData()) as GeoJSON.FeatureCollection;
    return {
      calls,
      updates,
      afterEdit,
      selected,
      afterRemoval,
      afterAddition,
      initialGeometry: initial.features[0].geometry,
    };
  }, key);
  expect(result.calls).toEqual([
    "full",
    "incremental",
    "incremental",
    "incremental",
    "incremental",
    "incremental",
    "incremental",
  ]);
  expect(result.updates.slice(0, 4).map((diff) => diff.update)).toEqual([
    [
      {
        id: key,
        addOrUpdateProperties: [
          { key: "status", value: "sold" },
          { key: "obsolete", value: "remove me" },
        ],
      },
    ],
    [
      {
        id: key,
        removeProperties: ["obsolete"],
        addOrUpdateProperties: [{ key: "status", value: "reserved" }],
      },
    ],
    [{ id: key, newGeometry: expect.objectContaining({ type: "Polygon" }) }],
    [{ id: key, newGeometry: result.afterEdit.features[0].geometry }],
  ]);
  expect(result.updates[2].update?.[0].newGeometry).not.toEqual(
    result.updates[3].update?.[0].newGeometry,
  );
  expect(result.selected).toBe(true);
  expect(result.afterEdit.features[0].properties).toMatchObject({ status: "reserved" });
  expect(result.afterEdit.features[0].properties).not.toHaveProperty("obsolete");
  expect(result.afterEdit.features[0].geometry).not.toEqual(result.initialGeometry);
  expect(result.afterRemoval.features).toHaveLength(1);
  expect(result.afterAddition.features).toHaveLength(2);

  await expect
    .poll(() =>
      page.evaluate(
        (key) =>
          window.mapHighlightTest.map
            .queryRenderedFeatures({ layers: ["graves-fill"] })
            .some(
              (feature) =>
                feature.id === key &&
                feature.properties.status === "reserved" &&
                feature.state.selected,
            ),
        key,
      ),
    )
    .toBe(true);
});

for (const failReplacement of [false, true]) {
  test(`saved grave survives a worker error with ${failReplacement ? "manual retry" : "automatic recovery"}`, async ({
    page,
  }) => {
    await fixture(page);
    await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
    let writes = 0;
    await page.route(gravePath("A-TEST"), (route) => {
      if (route.request().method() === "PATCH") writes++;
      return route.fulfill({
        json: writes ? { ...detail("A-TEST", "2", "Updated"), status: "sold" } : detail("A-TEST"),
      });
    });
    let failures = 0;
    await page.route("**/failed-source.geojson", (route) => {
      failures++;
      return route.fulfill({ status: 503, body: "Unavailable" });
    });
    await page.goto("/tests/map-highlighting.html");
    await waitForMapSources(page, ["graves"]);
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "Location and geometry" }).click();
    await page.getByRole("button", { name: /Edit gravesite/ }).click();
    await page.locator(".grave-form").getByLabel("Name", { exact: true }).fill("Updated");

    // Make the actual MapLibre worker report an error while its promise resolves.
    await page.evaluate((failFull) => {
      const source = window.mapHighlightTest.map.getSource("graves") as GeoJSONSource;
      const full = source.setData.bind(source);
      const incremental = source.updateData.bind(source);
      const fail = () => full(new URL("/failed-source.geojson", location.href).href);
      source.updateData = () => {
        source.updateData = incremental;
        if (failFull)
          source.setData = () => {
            source.setData = full;
            return fail();
          };
        return fail();
      };
    }, failReplacement);
    await page.getByRole("button", { name: "Save gravesite", exact: true }).click();
    const warning = page.getByRole("region", { name: "Map record updates" });
    if (failReplacement) {
      await expect(warning.getByRole("alert")).toContainText("out of date");
      await expect(warning.getByRole("button")).toHaveCount(1);
      await warning.getByRole("button", { name: "Retry gravesites" }).click();
    }
    await expect
      .poll(() =>
        page.evaluate(
          (key) =>
            window.mapHighlightTest.map
              .queryRenderedFeatures({ layers: ["graves-fill"] })
              .some(
                (feature) =>
                  feature.id === key &&
                  feature.properties.status === "sold" &&
                  feature.state.selected,
              ),
          `${cemeteryId}:A-TEST`,
        ),
      )
      .toBe(true);
    await expect(warning).toHaveCount(0);
    expect(failures).toBe(failReplacement ? 2 : 1);
    expect(writes).toBe(1);
  });
}

async function prepareFailures(page: Page) {
  await fixture(page);
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  let failures = 0;
  await page.route("**/failed-source.geojson", (route) => {
    failures++;
    return route.fulfill({ status: 503, body: "Unavailable" });
  });
  return () => failures;
}

async function features(page: Page, id: string) {
  return page.evaluate(async (name) => {
    const source = window.mapHighlightTest.map.getSource<GeoJSONSource>(name)!;
    return ((await source.getData()) as GeoJSON.FeatureCollection).features;
  }, id);
}

test("boundaries, sections and restricted areas recover independently after both attempts fail", async ({
  page,
}) => {
  const failures = await prepareFailures(page);
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          { type: "Feature", properties: { name: "Test Cemetery", cemeteryId }, geometry },
        ],
        sections: [{ id: "s", cemeteryId, name: "Test section", alternateNames: [], geometry }],
        lotRestrictedAreas: [
          { id: "r", lotId: "lot", cemeteryId, name: "Reserved area", geometry },
        ],
        lots: [],
        graves: summaries,
        headstones: [],
      },
    }),
  );
  await page.goto(
    "/tests/map-highlighting.html?fail=boundary&fail=sections&fail=lot-restricted-areas",
  );
  const warning = page.getByRole("region", { name: "Map record updates" });
  await expect(warning.getByRole("button")).toHaveCount(3, { timeout: 15000 });
  expect(failures()).toBe(6);
  for (const [id, label] of [
    ["sections", "sections"],
    ["boundary", "boundaries"],
    ["lot-restricted-areas", "restricted areas"],
  ]) {
    const before = await page.evaluate(() => ({ ...window.mapHighlightTest.calls }));
    const retry = warning.getByRole("button", { name: "Retry " + label });
    await retry.click();
    await expect(retry).toHaveCount(0);
    expect(await page.evaluate(() => window.mapHighlightTest.calls)).toEqual({
      ...before,
      [id]: before[id] + 1,
    });
    expect((await features(page, id))[0].geometry).toEqual(geometry);
  }
  await expect(warning).toHaveCount(0);
});

test("retry restores measurement geometry without adding another point", async ({ page }) => {
  const failures = await prepareFailures(page);
  await page.goto("/tests/map-highlighting.html?fail=measurement");
  await waitForMapSources(page, ["measurement"]);
  await page.getByRole("button", { name: /^Diagram view:/ }).click();
  await page.getByRole("button", { name: "Measure distances between map points" }).click();
  const box = (await page.locator(".map-canvas canvas").boundingBox())!;
  await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.7);
  const retry = page.getByRole("button", { name: "Retry measurement" });
  await expect(retry).toBeVisible();
  expect(failures()).toBe(2);
  await retry.click();
  await expect(retry).toHaveCount(0);
  expect(await features(page, "measurement")).toMatchObject([{ geometry: { type: "Point" } }]);
  await page.getByRole("button", { name: "Clear measurement" }).click();
  await expect.poll(() => features(page, "measurement")).toEqual([]);
});

test("control point retry restores the overlay without rewriting browser storage", async ({
  page,
}) => {
  const failures = await prepareFailures(page);
  const point = {
    id: "one",
    longitude: -80,
    latitude: 40,
    x: 25,
    y: 50,
    confidence: "high",
    sourceImageName: "sample.png",
    description: "gate",
    createdAt: "2026-01-02",
  };
  await page.addInitScript((saved) => {
    localStorage.setItem("cemetery-mapping-control-points-v1", JSON.stringify([saved]));
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "cemetery-mapping-control-points-v1")
        document.documentElement.dataset.pointWrites = String(
          Number(document.documentElement.dataset.pointWrites ?? 0) + 1,
        );
      write.call(this, key, value);
    };
  }, point);
  await page.goto("/tests/map-highlighting.html?collector&fail=control-points");
  const retry = page.getByRole("button", { name: "Retry control points" });
  await expect(retry).toBeVisible({ timeout: 15000 });
  expect(failures()).toBe(2);
  const writes = await page.locator("html").getAttribute("data-point-writes");
  await retry.click();
  await expect(retry).toHaveCount(0);
  expect(await features(page, "control-points")).toMatchObject([
    { geometry: { coordinates: [-80, 40] } },
  ]);
  expect(await page.locator("html").getAttribute("data-point-writes")).toBe(writes);
  expect(
    await page.evaluate(() => localStorage.getItem("cemetery-mapping-control-points-v1")),
  ).toBe(JSON.stringify([point]));
});
