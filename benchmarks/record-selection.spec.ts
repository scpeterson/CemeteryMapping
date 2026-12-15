import { test, expect, type Page } from "@playwright/test";
import { performance } from "node:perf_hooks";
import { overviewFixture } from "../tests/fixtures/overview";

type Sample = {
  clickToReadyMs: number;
  dataRequests: number;
  responseJsonBytes: number;
  mainThreadTaskMs: number;
};

async function painted(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}

for (const kind of ["grave", "marker"] as const) {
  test(`${kind} selection timing, API calls and response sizes`, async ({ page }, testInfo) => {
    await overviewFixture(page);
    await page.route("https://imagery.pasda.psu.edu/**", (route) => route.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (route) => route.abort());
    const session = await page.context().newCDPSession(page);
    await session.send("Performance.enable");
    const taskMs = async () => {
      const { metrics } = await session.send("Performance.getMetrics");
      return metrics.find((metric) => metric.name === "TaskDuration")!.value * 1000;
    };
    const samples: Sample[] = [];
    const dataPath =
      /\/api\/(?:cemeteries\/[^/]+\/grave-spaces\/[^/]+|headstones\/[^/]+(?:\/overview)?)$/;
    for (let iteration = 0; iteration < 9; iteration++) {
      await page.goto("/");
      const search = page.getByLabel("Search cemetery records");
      await search.fill(kind === "grave" ? "A-TEST" : "HS-OVERVIEW");
      const result = page
        .locator(".result-card")
        .filter({ hasText: kind === "grave" ? "A-TEST" : "Monument ID:" })
        .first();
      await expect(result).toBeVisible();
      const responses: Promise<number>[] = [];
      const paths: string[] = [];
      const onRequest = (request: import("@playwright/test").Request) => {
        const path = new URL(request.url()).pathname;
        if (dataPath.test(path)) paths.push(path);
      };
      const onResponse = (response: import("@playwright/test").Response) => {
        if (dataPath.test(new URL(response.url()).pathname))
          responses.push(response.body().then((body) => body.byteLength));
      };
      page.on("request", onRequest);
      page.on("response", onResponse);
      const beforeTasks = await taskMs();
      const start = performance.now();
      await result.click();
      const overview = page.getByRole("tabpanel", { name: "Overview", exact: true });
      await expect(overview).toContainText("Alice Example");
      if (kind === "marker") await expect(overview).toContainText("Bob Example");
      await painted(page);
      const clickToReadyMs = performance.now() - start;
      const mainThreadTaskMs = (await taskMs()) - beforeTasks;
      page.off("request", onRequest);
      page.off("response", onResponse);
      expect(paths.filter((path) => path.includes("/grave-spaces/"))).toHaveLength(
        kind === "grave" ? 1 : 0,
      );
      expect(paths.filter((path) => path.endsWith("/overview"))).toHaveLength(
        kind === "marker" ? 1 : 0,
      );
      expect(paths).toHaveLength(kind === "grave" ? 1 : 2);
      const sizes = await Promise.all(responses);
      expect(sizes).toHaveLength(paths.length);
      if (iteration > 1)
        samples.push({
          clickToReadyMs,
          mainThreadTaskMs,
          dataRequests: paths.length,
          responseJsonBytes: sizes.reduce((sum, size) => sum + size, 0),
        });
    }
    const sorted = samples.map((sample) => sample.clickToReadyMs).sort((a, b) => a - b);
    const report = {
      kind,
      warmups: 2,
      measuredRuns: samples.length,
      medianMs: sorted[Math.floor(sorted.length / 2)],
      minMs: sorted[0],
      maxMs: sorted.at(-1),
      samples,
      scope:
        "Synthetic fixture responses, Vite development build, unthrottled desktop Chromium. Click includes Playwright actionability and polling, then two animation frames; excludes search, backend and real media latency. Task duration is Chromium main-thread work, not React render time or INP.",
    };
    console.log(JSON.stringify(report));
    await testInfo.attach(`${kind}-selection.json`, {
      body: JSON.stringify(report, null, 2),
      contentType: "application/json",
    });
    await session.detach();
  });
}
