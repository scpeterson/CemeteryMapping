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

// Measure change detection without worker scheduling or fixture construction.
// Alternate independent copies so a reference-only comparison cannot win.
test("measure snapshot and change detection costs for refreshed gravesites", async ({
  page,
}, testInfo) => {
  await page.route("**/change-detection", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
  );
  await page.goto("/change-detection");
  const results = await page.evaluate(async () => {
    const { createGeoJsonSourceUpdater } = await import("/src/components/geoJsonSourceUpdates.ts");
    const rows = [];
    for (const count of [1000, 5000, 10000]) {
      const data: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
        type: "FeatureCollection",
        features: Array.from({ length: count }, (_, i) => {
          const x = -80 + (i % 100) * 0.00003,
            y = 40 + Math.floor(i / 100) * 0.00003;
          const id = String(i);
          return {
            type: "Feature",
            id,
            properties: {
              key: id,
              id,
              cemeteryId: "test",
              status: "available",
              hasVeteran: false,
              geometryType: "operational",
              geometryConfidence: "estimated",
              label: "Grave " + id,
            },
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
        }),
      };
      const samples: Record<string, number[]> = {};
      for (const scenario of ["initial", "unchanged", "status", "geometry", "broad"]) {
        const next = structuredClone(data);
        const edited = next.features[count - 1];
        if (scenario === "status") edited.properties!.status = "sold";
        if (scenario === "geometry") edited.geometry.coordinates[0][1][0] += 0.00001;
        if (scenario === "broad") for (const f of next.features) f.properties!.status = "sold";
        let full = 0,
          updates = 0;
        const source = {
          on: () => ({ unsubscribe() {} }),
          async setData() {
            full++;
          },
          async updateData(diff: GeoJSONSourceDiff) {
            if (diff.update?.length !== 1 || diff.update[0].id !== edited.id)
              throw new Error("Unexpected sparse diff");
            updates++;
          },
        };
        const sync = createGeoJsonSourceUpdater();
        await sync(source, data);
        full = 0;
        const times: number[] = [];
        const batch = 4,
          iterations = 14,
          warmup = 3;
        for (let i = 0; i < iterations; i++) {
          const start = performance.now();
          for (let j = 0; j < batch; j++) {
            const write = scenario === "initial" ? createGeoJsonSourceUpdater() : sync;
            await write(source, j % 2 ? data : next);
          }
          if (i >= warmup) times.push((performance.now() - start) / batch);
        }
        if (
          full !== (["initial", "broad"].includes(scenario) ? iterations * batch : 0) ||
          updates !== (["status", "geometry"].includes(scenario) ? iterations * batch : 0)
        )
          throw new Error("Unexpected writes for " + scenario);
        samples[scenario] = times;
      }
      const medianMs = Object.fromEntries(
        Object.entries(samples).map(([name, times]) => [
          name,
          [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)],
        ]),
      );
      rows.push({ count, medianMs, samples });
    }
    return rows;
  });
  console.log(JSON.stringify(results.map(({ count, medianMs }) => ({ count, medianMs }))));
  await testInfo.attach("map-change-detection.json", {
    body: JSON.stringify(results, null, 2),
    contentType: "application/json",
  });
});
