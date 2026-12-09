import { expect, test } from "@playwright/test";
import { fixture, showApplicationActions } from "./fixtures/cemetery";

for (const width of [390, 1280]) {
  test(`Cloudflare status, automatic refresh and administrator retry at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 950 });
    await fixture(page);
    let status = "pending";
    let retries = 0;
    await page.route("**/api/admin/**", async route => {
      const path = new URL(route.request().url()).pathname;
      let json: unknown = [];
      if (path.endsWith("/cloudflare-access-sync/retry")) {
        expect(route.request().method()).toBe("POST"); retries++; status = "pending";
        json = { status };
      } else if (path.endsWith("/cloudflare-access-sync")) {
        json = { status, ...(status === "failed" ? { lastError: "Cloudflare Access request rejected (HTTP 503)." } : {}) };
      } else if (path.endsWith("/cemetery-records")) json = { cemeteries: [], sections: [], lots: [] };
      else if (path.endsWith("/access-request-stats")) json = { pending: 0, lastHour: 0, limits: { pending: 200, hourly: 100 } };
      await route.fulfill({ json });
    });
    await page.goto("/"); await showApplicationActions(page);
    await page.getByRole("button", { name: /^Open administration:/ }).click();
    const panel = page.getByRole("region", { name: "Cloudflare Access synchronization" });
    await expect(panel).toContainText("Cloudflare access pending.");
    status = "failed";
    await expect(panel).toContainText("Cloudflare access synchronization failed.", { timeout: 7000 });
    await expect(panel.getByRole("alert")).toContainText("HTTP 503");
    await panel.getByRole("button", { name: "Retry Cloudflare synchronization" }).click();
    expect(retries).toBe(1);
    await expect(panel).toContainText("Cloudflare access pending.");
    status = "synced";
    await expect(panel).toContainText("Cloudflare access synced for active application users.", { timeout: 7000 });
    await expect(panel.getByRole("alert")).toHaveCount(0);
    expect(await panel.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    status = "disabled";
    await expect(panel).toContainText("Automatic Cloudflare Access synchronization is disabled.", { timeout: 7000 });
    await expect(panel.getByRole("button", { name: "Retry Cloudflare synchronization" })).toHaveCount(0);
  });
}
