import { waitForMapSources } from "./fixtures/mapReady";
import { expect, test } from "@playwright/test";
import { fixture, cemeteryId, select, detail, gravePath } from "./fixtures/cemetery";
import type { GeoJSONSource } from "maplibre-gl";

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
    const full = source.setData.bind(source),
      incremental = source.updateData.bind(source);
    source.setData = (data) => {
      calls.push("full");
      return full(data);
    };
    source.updateData = (diff) => {
      calls.push("incremental");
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
    // A new geometry object verifies the worker replaces coordinates as well as properties.
    const polygon = structuredClone(initial.features[0].geometry) as GeoJSON.Polygon;
    polygon.coordinates = polygon.coordinates.map((ring) => ring.map(([x, y]) => [x + 0.00001, y]));
    next.features[0].geometry = polygon;
    await sync(source, next);
    const afterEdit = (await source.getData()) as GeoJSON.FeatureCollection;
    const selected = map.getFeatureState({ source: "graves", id: key }).selected;
    await sync(source, { type: "FeatureCollection", features: [next.features[0]] });
    const afterRemoval = (await source.getData()) as GeoJSON.FeatureCollection;
    await sync(source, next);
    const afterAddition = (await source.getData()) as GeoJSON.FeatureCollection;
    return {
      calls,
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
  ]);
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
