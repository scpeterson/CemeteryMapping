import { test, expect } from "@playwright/test";
import { fixture } from "../tests/fixtures/cemetery";
import type { GeoJSONSource, GeoJSONSourceDiff } from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";
declare global {
  interface Window {
    mapHighlightTest: { map: MapLibreMap; calls: Record<string, number> };
  }
}

test("compare full and incremental worker updates for one edited gravesite", async ({
  page,
}, testInfo) => {
  await fixture(page);
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  await page.goto("/tests/map-highlighting.html");
  await expect
    .poll(() => page.evaluate(() => Boolean(window.mapHighlightTest?.map.getSource("graves"))))
    .toBe(true);
  const result = await page.evaluate(async () => {
    const { createGeoJsonSourceUpdater } = await import("/src/components/geoJsonSourceUpdates.ts");
    const map = window.mapHighlightTest.map;
    const results = [];
    for (const count of [1000, 5000]) {
      const features = Array.from({ length: count }, (_, id): GeoJSON.Feature<GeoJSON.Polygon> => {
        const x = -80 + (id % 100) * 0.00003,
          y = 40 + Math.floor(id / 100) * 0.00003;
        return {
          type: "Feature",
          id: String(id),
          properties: { key: String(id), status: "available", label: `Grave ${id}` },
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [x, y],
                [x + 0.00002, y],
                [x + 0.00002, y + 0.00002],
                [x, y + 0.00002],
                [x, y],
              ],
            ],
          },
        };
      });
      map.addSource("benchmark", {
        type: "geojson",
        data: { type: "FeatureCollection", features },
      });
      map.addLayer({ id: "benchmark", type: "fill", source: "benchmark" });
      const source = map.getSource("benchmark") as GeoJSONSource;
      // Measure the application's updateData argument outside the timed worker round trip.
      let lastDiff: GeoJSONSourceDiff | undefined;
      const update = source.updateData.bind(source);
      source.updateData = (diff) => {
        lastDiff = diff;
        return update(diff);
      };
      const applicationDiffBytes: number[] = [];
      const timings: Record<string, number[]> = { full: [], incremental: [], application: [] };
      // Alternate modes and omit warm-up samples; timing is reported, never a flaky CI threshold.
      for (let iteration = 0; iteration < 9; iteration++) {
        for (const mode of iteration % 2
          ? ["application", "incremental", "full"]
          : ["full", "incremental", "application"]) {
          await source.setData({ type: "FeatureCollection", features });
          const sync = createGeoJsonSourceUpdater();
          if (mode === "application") await sync(source, { type: "FeatureCollection", features });
          lastDiff = undefined;
          const start = performance.now();
          const status = iteration % 2 ? "reserved" : "occupied";
          if (mode === "full") {
            await source.setData({
              type: "FeatureCollection",
              features: features.map((feature) =>
                feature.id === "0"
                  ? { ...feature, properties: { ...feature.properties, status } }
                  : feature,
              ),
            });
          } else if (mode === "application") {
            await sync(source, {
              type: "FeatureCollection",
              features: features.map((feature) =>
                feature.id === "0"
                  ? { ...feature, properties: { ...feature.properties, status } }
                  : feature,
              ),
            });
          } else {
            await source.updateData({
              update: [{ id: "0", addOrUpdateProperties: [{ key: "status", value: status }] }],
            });
          }
          if (iteration > 1) {
            timings[mode].push(performance.now() - start);
            if (mode === "application") {
              if (!lastDiff) throw new Error("Expected an incremental gravesite update");
              applicationDiffBytes.push(new TextEncoder().encode(JSON.stringify(lastDiff)).length);
            }
          }
        }
      }
      const median = (values: number[]) =>
        [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
      results.push({
        count,
        fullMedianMs: median(timings.full),
        incrementalMedianMs: median(timings.incremental),
        applicationMedianMs: median(timings.application),
        applicationMedianJsonBytes: median(applicationDiffBytes),
        samplesPerMode: timings.full.length,
        samplesMs: timings,
      });
      map.removeLayer("benchmark");
      map.removeSource("benchmark");
    }
    return results;
  });
  console.log(JSON.stringify(result));
  await testInfo.attach("map-update-benchmark.json", {
    body: JSON.stringify(result, null, 2),
    contentType: "application/json",
  });
});
