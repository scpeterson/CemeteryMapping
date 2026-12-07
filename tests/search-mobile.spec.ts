import { expect, test } from "@playwright/test";
import { fixture, select } from "./fixtures/cemetery";

test("short mobile screens can scroll past filters and select search results", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 568 });
  await fixture(page);
  await page.goto("/");
  await page.getByRole("navigation", { name: "Workspace views" }).getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator(".results-list")).toHaveCSS("overflow-y", "visible");
  await select(page, "A-TEST");
  await expect(page.locator(".detail-panel")).toBeVisible();
  await expect(page.locator(".detail-panel")).toContainText("Record ID: A-TEST");
});
