import { test, expect } from "@playwright/test";
import { fixture } from "../tests/fixtures/cemetery";
import { waitForMapSources } from "../tests/fixtures/mapReady";
import type { MapScale } from "../src/components/cemeteryMapScale";

test("compare per-event and frame-based scale work on the same MapLibre camera path", async ({
  page,
}, testInfo) => {
  await fixture(page);
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  await page.goto("/tests/map-highlighting.html");
  await waitForMapSources(page, ["graves"]);
  await expect.poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving())).toBe(false);
  const results = await page.evaluate(async () => {
    const { measureScale, formatScale, watchMapScale } =
      await import("/src/components/cemeteryMapScale.ts");
    const map = window.mapHighlightTest.map;
    const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const rows = [];
    for (const path of ["zoom", "pan"]) {
      map.jumpTo({ center: [-80, 40], zoom: 16 });
      await nextFrame();
      let baseline = 0,
        samples = 0,
        updates = 0;
      let expected: MapScale | undefined;
      let actual: MapScale | undefined;
      const original = () => {
        baseline++;
        expected = formatScale(measureScale(map));
      };
      const move = map.on("move", original);
      const zoom = map.on("zoom", original);
      // Count only the scale observer's camera reads, not MapLibre's own work.
      const stop = watchMapScale(
        {
          on: map.on.bind(map),
          getCenter: () => {
            samples++;
            return map.getCenter();
          },
          getZoom: () => map.getZoom(),
        },
        (scale: MapScale) => {
          updates++;
          actual = scale;
        },
      );
      const frames = 20;
      try {
        for (let frame = 0; frame < frames; frame++) {
          for (let step = 1; step <= 3; step++) {
            const n = frame * 3 + step;
            if (path === "zoom") map.jumpTo({ zoom: 16 + n / 20 });
            else map.jumpTo({ center: [-80 + n * 0.00001, 40] });
          }
          await nextFrame();
          if (!actual || JSON.stringify(actual) !== JSON.stringify(expected))
            throw new Error(`Scale mismatch on ${path} frame ${frame}`);
        }
        rows.push({ path, frames, baseline, samples, updates });
      } finally {
        stop();
        move.unsubscribe();
        zoom.unsubscribe();
      }
    }
    return rows;
  });
  console.log(JSON.stringify(results));
  await testInfo.attach("map-scale.json", {
    body: JSON.stringify(results, null, 2),
    contentType: "application/json",
  });
  for (const row of results) {
    expect(row.baseline).toBeGreaterThan(row.frames);
    expect(row.samples).toBe(row.frames);
    expect(row.updates).toBe(row.path === "zoom" ? row.frames : 1);
  }
});
