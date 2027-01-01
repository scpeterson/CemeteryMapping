import { waitForMapSources } from "./fixtures/mapReady";
import { expect, test } from "@playwright/test";
import {
  cemeteryId,
  fixture,
  geometry,
  select,
  showApplicationActions,
  summaries,
} from "./fixtures/cemetery";
import { overviewFixture, marker, markerSummary } from "./fixtures/overview";
import type { MapScale } from "../src/components/cemeteryMapScale";
import type { GeoJSONSource } from "maplibre-gl";

// Keep the selectable monument away from the cemetery label at the map center.
const markerLocation: [number, number] = [-80, 40.0005];
const otherCemetery = "77777777-7777-4777-8777-777777777777";
async function twoCemeteries(page: import("@playwright/test").Page) {
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          { type: "Feature", properties: { id: otherCemetery, name: "Other Cemetery" }, geometry },
        ],
        sections: [],
        lots: [],
        graves: [
          { ...summaries[0], locationPolicies: { no_interactive_creation: true } },
          summaries[1],
          { ...summaries[0], cemeteryId: otherCemetery, cemeteryName: "Other Cemetery" },
        ],
        headstones: [
          {
            ...markerSummary,
            id: "eligible",
            headstoneId: "ELIGIBLE",
            gravesiteId: "B-TEST",
            geometry: null,
          },
          {
            ...markerSummary,
            id: "unlinked",
            headstoneId: "UNLINKED",
            gravesiteId: null,
            geometry: null,
          },
          { ...markerSummary, geometry: { type: "Point", coordinates: markerLocation } },
          {
            ...markerSummary,
            id: "other-marker",
            headstoneId: "OTHER",
            cemeteryId: otherCemetery,
            cemeteryName: "Other Cemetery",
            geometry: null,
          },
        ],
      },
    }),
  );
}

for (const width of [390, 1280]) {
  test(`measurement, zoom, fit and resize retain map behavior at ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
    await page.goto("/tests/map-highlighting.html");
    await waitForMapSources(page, ["measurement"]);
    await page.getByRole("button", { name: /^Diagram view:/ }).click();
    const scale = page.getByLabel("Map scale", { exact: true });
    await expect(scale).toContainText(/Scale 1:[\d,]+/);
    await expect
      .poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving()))
      .toBe(false);
    const initialZoom = await page.evaluate(() => window.mapHighlightTest.map.getZoom());
    await page.getByRole("button", { name: "Zoom in", exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => window.mapHighlightTest.map.getZoom()))
      .toBeGreaterThan(initialZoom);
    await expect
      .poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving()))
      .toBe(false);
    await page.getByRole("button", { name: "Zoom out", exact: true }).click();
    await expect
      .poll(() => page.evaluate(() => window.mapHighlightTest.map.getZoom()))
      .toBeCloseTo(initialZoom, 1);
    await page.getByRole("button", { name: /^Fit (all cemetery data|selected cemetery)$/ }).click();
    await expect
      .poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving()))
      .toBe(false);
    const sourceCounts = await page.evaluate(() => ({ ...window.mapHighlightTest.calls }));
    await page.getByRole("button", { name: "Measure distances between map points" }).click();
    await expect(page.locator(".map-measurement")).toContainText("Choose a starting point.");
    await expect(page.locator(".map-canvas canvas")).toHaveCSS("cursor", "crosshair");
    const map = page.getByLabel("Interactive cemetery map", { exact: true });
    const box = (await map.boundingBox())!;
    for (const fraction of [0.45, 0.6]) {
      const point = { x: box.x + box.width * fraction, y: box.y + box.height * 0.65 };
      expect(
        await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, point),
      ).toBe("CANVAS");
      await page.mouse.click(point.x, point.y);
    }
    await expect(page.locator(".map-measurement")).toContainText("2 points measured.");
    await expect(page.locator(".map-measurement strong")).toHaveText(/[\d.]+ (ft|mi)/);
    const featureTypes = () =>
      page.evaluate(async () => {
        const data = (await (
          window.mapHighlightTest.map.getSource("measurement") as GeoJSONSource
        ).getData()) as GeoJSON.FeatureCollection;
        return data.features.map((feature) => feature.geometry.type);
      });
    await expect.poll(featureTypes).toEqual(["LineString", "Point", "Point"]);
    await page.getByRole("button", { name: "Stop measuring distances" }).click();
    await expect(page.locator(".map-measurement")).toContainText("2 points measured.");
    await page.screenshot({ path: testInfo.outputPath(`map-measurement-${width}.png`) });
    await page.getByRole("button", { name: "Clear measurement", exact: true }).click();
    await expect.poll(featureTypes).toEqual([]);
    await expect(page.locator(".map-measurement")).toHaveCount(0);
    const afterCounts = await page.evaluate(() => ({ ...window.mapHighlightTest.calls }));
    for (const id of ["boundary", "sections", "lots", "graves", "headstones"])
      expect(afterCounts[id]).toBe(sourceCounts[id]);
    await page.setViewportSize({ width: width + 100, height: 950 });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const map = window.mapHighlightTest.map;
          return Math.abs(map.getCanvas().clientWidth - map.getContainer().clientWidth);
        }),
      )
      .toBeLessThanOrEqual(1);
  });
}

test("map point picking fills marker coordinates and keeps the selected gravesite editor", async ({
  page,
}) => {
  await overviewFixture(page);
  await page.route("**/api/headstone-lookups*", (route) =>
    route.fulfill({
      json: {
        markerTypes: [marker.markerType],
        markerScopes: [marker.markerScope],
        materials: [marker.material],
        conditions: [marker.condition],
      },
    }),
  );
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  await page.goto("/tests/map-highlighting.html");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "Monuments and photos" }).click();
  await page.getByRole("button", { name: "Add marker", exact: true }).click();
  const form = page.locator("form").filter({ has: page.getByLabel("Marker ID", { exact: true }) });
  await form.getByRole("button", { name: "Pick point on map", exact: true }).click();
  await expect(page.locator(".map-placement")).toContainText("Pick marker point");
  await page.locator(".map-canvas canvas").scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const map = window.mapHighlightTest.map;
        return Math.abs(map.getCanvas().width / map.getPixelRatio() - map.getCanvas().clientWidth);
      }),
    )
    .toBeLessThanOrEqual(1);
  await expect.poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving())).toBe(false);
  const point = await page.evaluate(() => {
    const map = window.mapHighlightTest.map;
    const rect = map.getCanvas().getBoundingClientRect();
    for (const yFraction of [0.65, 0.85, 0.95, 0.5, 0.3, 0.05]) {
      for (const xFraction of [0.5, 0.25, 0.75, 0.95, 0.05]) {
        const x = Math.floor(rect.left + rect.width * xFraction);
        const y = Math.floor(rect.top + rect.height * yFraction);
        if (document.elementFromPoint(x, y)?.tagName !== "CANVAS") continue;
        const coordinate = map.unproject([x - rect.left, y - rect.top]);
        return { x, y, latitude: coordinate.lat.toFixed(8), longitude: coordinate.lng.toFixed(8) };
      }
    }
    throw new Error("No unobstructed map point is available");
  });
  expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.tagName, point)).toBe(
    "CANVAS",
  );
  await page.mouse.click(point.x, point.y);
  await expect(form.getByLabel("Latitude", { exact: true })).toHaveValue(point.latitude);
  await expect(form.getByLabel("Longitude", { exact: true })).toHaveValue(point.longitude);
  await expect(page.locator(".detail-panel")).toContainText("Record ID: A-TEST");
  await expect(page.locator(".map-placement")).toHaveCount(0);
});

for (const width of [390, 1280]) {
  test(`changing cemetery resets the gravesite location but keeps status at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await twoCemeteries(page);
    const saves: unknown[] = [];
    await page.route("**/api/cemeteries/*/grave-spaces", (route) => {
      saves.push({
        path: new URL(route.request().url()).pathname,
        body: route.request().postDataJSON(),
      });
      return route.fulfill({ status: 400, json: { error: "Fixture save stopped" } });
    });
    await page.goto("/");
    await showApplicationActions(page);
    await page.getByRole("button", { name: /Add gravesite/ }).click();
    const dialog = page.getByRole("dialog", { name: "Add gravesite", exact: true });
    const cemetery = dialog.getByRole("combobox", { name: "Cemetery", exact: true });
    const monument = dialog.getByRole("combobox", { name: "Monument", exact: true });
    const status = dialog.getByRole("combobox", { name: "Status", exact: true });
    const save = dialog.getByRole("button", { name: "Create gravesite", exact: true });
    await cemetery.selectOption(cemeteryId);
    await status.selectOption("reserved");
    await expect(monument.locator("option[value=eligible],option[value=unlinked]")).toHaveText([
      "ELIGIBLE",
      "UNLINKED",
    ]);
    await expect(monument.locator(`option[value="${markerSummary.id}"]`)).toHaveCount(0);
    await expect(monument.locator("option[value=other-marker]")).toHaveCount(0);
    await monument.selectOption("eligible");
    await expect(dialog.getByText("Existing monument selected")).toBeVisible();
    await cemetery.selectOption(otherCemetery);
    await expect(monument).toHaveValue("");
    await expect(dialog.getByText("Existing monument selected")).toHaveCount(0);
    const latitude = dialog.getByLabel("Latitude", { exact: true });
    const longitude = dialog.getByLabel("Longitude", { exact: true });
    await expect(latitude).toHaveValue("");
    await expect(longitude).toHaveValue("");
    await save.click();
    await expect(latitude).toBeFocused();
    // Simulate an out-of-date option to exercise the submit guard independently of the reset.
    await monument.evaluate((select: HTMLSelectElement, id) => {
      select.add(new Option("Previous cemetery monument", id));
    }, "eligible");
    await monument.selectOption("eligible");
    await save.click();
    await expect(dialog.getByRole("alert")).toContainText(
      "Choose a monument in the selected cemetery.",
    );
    expect(saves).toHaveLength(0);
    await monument.selectOption("__new__");
    await latitude.fill("40.01");
    await longitude.fill("-80.02");
    await cemetery.selectOption(cemeteryId);
    await expect(monument).toHaveValue("");
    await expect(latitude).toHaveValue("");
    await expect(longitude).toHaveValue("");
    await expect(status).toHaveValue("reserved");
    await cemetery.selectOption(otherCemetery);
    await monument.selectOption("other-marker");
    await save.click();
    await expect(dialog.getByRole("alert")).toBeVisible();
    expect(saves).toEqual([
      {
        path: `/api/cemeteries/${otherCemetery}/grave-spaces`,
        body: expect.objectContaining({
          monumentId: "other-marker",
          anchorMode: "monument",
          status: "reserved",
          cost: "",
        }),
      },
    ]);
  });

  test(`new gravesite map picking restores the dialog and its draft at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await twoCemeteries(page);
    await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
    await page.goto("/tests/map-highlighting.html");
    await waitForMapSources(page, ["graves"]);
    await page.getByRole("button", { name: /^Diagram view:/ }).click();
    await showApplicationActions(page);
    await page.getByRole("button", { name: /Add gravesite/ }).click();
    const dialog = page.getByRole("dialog", { name: "Add gravesite", exact: true });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("combobox", { name: "Cemetery", exact: true }).selectOption(cemeteryId);
    await dialog.getByRole("combobox", { name: "Status", exact: true }).selectOption("reserved");
    await expect(dialog.getByRole("combobox", { name: "Monument", exact: true })).toHaveValue("");
    for (const [index, fraction] of [0.5, 0.6].entries()) {
      await dialog
        .getByRole("button", { name: index ? "Change map location" : "Pick on map", exact: true })
        .click();
      await expect(dialog).toBeHidden();
      await expect(page.locator(".map-placement")).toBeVisible();
      // Revealing the mobile map schedules a ResizeObserver update. Wait for
      // its drawing buffer to match the displayed canvas before clicking.
      await expect
        .poll(() =>
          page.evaluate(() => {
            const map = window.mapHighlightTest.map;
            const canvas = map.getCanvas();
            const ratio = map.getPixelRatio();
            return Math.max(
              Math.abs(canvas.width / ratio - canvas.clientWidth),
              Math.abs(canvas.height / ratio - canvas.clientHeight),
            );
          }),
        )
        .toBeLessThanOrEqual(1);
      await expect
        .poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving()))
        .toBe(false);
      const position = await page.evaluate((fraction) => {
        const map = window.mapHighlightTest.map;
        const canvas = map.getCanvas();
        const rect = canvas.getBoundingClientRect();
        // Capture the real click coordinates after any mobile layout updates.
        map.once("click", (event) => {
          canvas.dataset.pickedLatitude = event.lngLat.lat.toFixed(7);
          canvas.dataset.pickedLongitude = event.lngLat.lng.toFixed(7);
        });
        for (const yFraction of [0.85, 0.75, 0.5, 0.3]) {
          for (const xFraction of [fraction, 0.25, 0.75]) {
            const x = Math.floor(rect.width * xFraction),
              y = Math.floor(rect.height * yFraction);
            if (document.elementFromPoint(rect.left + x, rect.top + y) === canvas) return { x, y };
          }
        }
        throw new Error("No unobstructed map point is available");
      }, fraction);
      const canvas = page.locator(".map-canvas canvas");
      await canvas.click({ position });
      await expect(dialog).toBeVisible();
      const point = await canvas.evaluate((el) => ({
        latitude: el.dataset.pickedLatitude,
        longitude: el.dataset.pickedLongitude,
      }));
      expect(point.latitude).toMatch(/^-?\d+\.\d{7}$/);
      expect(point.longitude).toMatch(/^-?\d+\.\d{7}$/);
      await expect(dialog.getByLabel("Latitude", { exact: true })).toHaveValue(point.latitude!);
      await expect(dialog.getByLabel("Longitude", { exact: true })).toHaveValue(point.longitude!);
      await expect(dialog.getByRole("combobox", { name: "Status", exact: true })).toHaveValue(
        "reserved",
      );
      await expect(dialog.getByRole("combobox", { name: "Monument", exact: true })).toHaveValue("");
      await expect(page.locator(".map-placement")).toHaveCount(0);
    }
    await dialog
      .getByRole("combobox", { name: "Cemetery", exact: true })
      .selectOption(otherCemetery);
    await expect(dialog.getByLabel("Latitude", { exact: true })).toHaveValue("");
    await expect(dialog.getByLabel("Longitude", { exact: true })).toHaveValue("");
    await expect(dialog.getByText("No map location selected")).toBeVisible();
    await dialog.getByRole("button", { name: "Choose an existing monument on the map" }).click();
    await expect(dialog).toBeHidden();
    await page.evaluate((center) => {
      window.mapHighlightTest.map.jumpTo({ center, zoom: 18 });
    }, markerLocation);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const map = window.mapHighlightTest.map;
          return (
            !map.isMoving() &&
            map.getCanvas().clientWidth > 0 &&
            map.queryRenderedFeatures({ layers: ["headstones-circle"] }).length > 0
          );
        }),
      )
      .toBe(true);
    const markerPoint = await page.evaluate((location) => {
      const { x, y } = window.mapHighlightTest.map.project(location);
      return { x, y };
    }, markerLocation);
    await page.locator(".map-canvas canvas").click({ position: markerPoint });
    await expect(dialog.getByRole("combobox", { name: "Cemetery", exact: true })).toHaveValue(
      cemeteryId,
    );
    const monument = dialog.getByRole("combobox", { name: "Monument", exact: true });
    await expect(monument).toHaveValue(markerSummary.id);
    await dialog
      .getByRole("combobox", { name: "Cemetery", exact: true })
      .selectOption(otherCemetery);
    await expect(monument).toHaveValue("");
    await expect(dialog.getByLabel("Latitude", { exact: true })).toHaveValue("");
    await expect(dialog.getByRole("combobox", { name: "Status", exact: true })).toHaveValue(
      "reserved",
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(dialog).toHaveCount(0);
  });
}

// Exercise both startup boundaries explicitly; a warm local run cannot
// demonstrate tolerance of the five-second CI failure window.
for (const boundary of ["lazy entry", "workers"] as const) {
  test(`cold map ${boundary} can initialize beyond the normal interaction wait`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await fixture(page);
    await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
    let delayedRequests = 0;
    await page.route(
      (url) =>
        boundary === "lazy entry"
          ? url.pathname === "/src/App.tsx"
          : url.pathname.endsWith("/maplibre-gl-worker.mjs") && url.searchParams.has("worker_file"),
      async (route) => {
        delayedRequests++;
        await new Promise((resolve) => setTimeout(resolve, 6_000));
        await route.continue();
      },
    );
    await page.goto("/tests/map-highlighting.html");
    await waitForMapSources(page, ["graves", "measurement"]);
    expect(delayedRequests).toBeGreaterThan(0);
    await page.getByRole("button", { name: /^Diagram view:/ }).click();
    await page.getByRole("button", { name: "Measure distances between map points" }).click();
    await expect(page.locator(".map-measurement")).toContainText("Choose a starting point.");
  });
}

test("scale follows the final camera position across zoom bursts and latitude changes", async ({
  page,
}) => {
  await fixture(page);
  await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
  await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
  await page.goto("/tests/map-highlighting.html");
  await waitForMapSources(page, ["graves"]);
  await expect.poll(() => page.evaluate(() => window.mapHighlightTest.map.isMoving())).toBe(false);
  const scale = page.getByLabel("Map scale", { exact: true });
  const fraction = scale.locator(".map-scale-fraction");
  const bar = scale.locator(".map-scale-bar");
  await expect(fraction).toHaveText(/Scale 1:[\d,]+/);
  await page.evaluate(() => {
    const map = window.mapHighlightTest.map;
    map.jumpTo({ center: [-80, 40], zoom: 19 });
    map.jumpTo({ zoom: 5 });
  });
  await expect(fraction).toHaveText("Scale 1:7,081,826");
  await expect(bar).toHaveAttribute("aria-label", "Bar scale 124 mi");
  await expect(scale.locator(".map-scale-labels span")).toHaveText(["0", "62 mi", "124 mi"]);
  await page.evaluate(() => {
    window.mapHighlightTest.map.jumpTo({ zoom: 18 });
  });
  await expect(fraction).toHaveText("Scale 1:864");
  await expect(bar).toHaveAttribute("aria-label", "Bar scale 66 ft");
  await expect(scale.locator(".map-scale-labels span")).toHaveText(["0", "33 ft", "66 ft"]);
  await page.evaluate(() => {
    window.mapHighlightTest.map.jumpTo({ center: [-80, 41] });
  });
  await expect(fraction).toHaveText("Scale 1:852");
});

test("scale samples once per frame, keeps independent pixel rounding and cancels pending work", async ({
  page,
}) => {
  await page.goto("/tests/auth.html?authenticated=false");
  const result = await page.evaluate(async () => {
    const { watchMapScale } = await import("/src/components/cemeteryMapScale.ts");
    const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    const listeners = new Map<string, () => void>();
    const fire = (event: string) => listeners.get(event)?.();
    let zoom = 20,
      samples = 0;
    const updates: [string, number, number, number][] = [];
    const stop = watchMapScale(
      {
        on: (event: string, listener: () => void) => {
          listeners.set(event, listener);
          return { unsubscribe: () => listeners.delete(event) };
        },
        getCenter: () => {
          samples++;
          return { lat: 40 };
        },
        getZoom: () => zoom,
      },
      (scale: MapScale) => {
        updates.push([
          scale.representativeFraction,
          scale.totalWidth,
          scale.segments[1].width,
          scale.segments[2].width,
        ]);
      },
    );
    fire("load");
    await nextFrame();
    // These tiny changes leave the fraction, labels and pixel widths unchanged.
    zoom = 20.0001;
    fire("move");
    fire("zoom");
    fire("move");
    await nextFrame();
    zoom = 20.001;
    fire("zoom");
    await nextFrame();
    zoom = 20.005;
    fire("move");
    await nextFrame();
    zoom = 20.0051;
    fire("move");
    await nextFrame();
    zoom = 18;
    fire("zoom");
    stop();
    fire("move");
    await nextFrame();
    return { samples, updates, remaining: listeners.size };
  });
  expect(result).toEqual({
    samples: 5,
    updates: [
      ["1:216", 175, 87, 87],
      ["1:216", 175, 88, 88],
      ["1:215", 175, 88, 88],
      ["1:215", 176, 88, 88],
    ],
    remaining: 0,
  });
});
