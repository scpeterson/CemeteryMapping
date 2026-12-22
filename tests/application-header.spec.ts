import { expect, test } from "@playwright/test";
import { cemeteryId, fixture, geometry, showApplicationActions, select } from "./fixtures/cemetery";
import { overviewFixture } from "./fixtures/overview";
import { readFileSync } from "node:fs";
import { resolveAppEnvironment } from "../shared/appEnvironment.mjs";

const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const environment = resolveAppEnvironment(process.env.VITE_APP_ENV, process.env.APP_ENV ?? "dev");

test("Cemetery rules follow selection and offer a chooser for all cemeteries", async ({ page }) => {
  await fixture(page);
  const otherId = "22222222-2222-4222-8222-222222222222";
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          {
            type: "Feature",
            properties: { id: cemeteryId, name: "Trinity Lutheran Church Cemetery" },
            geometry,
          },
          { type: "Feature", properties: { id: otherId, name: "Other Cemetery" }, geometry },
        ],
        sections: [],
        lots: [],
        graves: [],
        headstones: [],
      },
    }),
  );
  await page.route("**/api/cemeteries/*/rules", (route) => {
    const trinity = route.request().url().includes(cemeteryId);
    return route.fulfill({
      json: {
        id: trinity ? cemeteryId : otherId,
        name: trinity ? "Trinity Lutheran Church Cemetery" : "Other Cemetery",
        canManage: false,
        rules: trinity
          ? {
              source_title: "Exhibit B",
              source_url: "",
              effective_date: "2025-10-20",
              summary: "Sections F and G permit flush markers only.",
              revision: 1,
            }
          : null,
      },
    });
  });
  await page.goto("/tests/auth.html");
  await showApplicationActions(page);
  const scope = page.getByLabel("Cemetery", { exact: true });
  await scope.selectOption(otherId);
  const rules = page.getByRole("button", { name: "Cemetery rules", exact: true });
  await rules.click();
  const dialog = page.getByRole("dialog", { name: "Cemetery rules", exact: true });
  await expect(dialog).toContainText("No rules have been published for this cemetery.");
  await expect(dialog).not.toContainText("Exhibit B");
  await page.keyboard.press("Escape");
  await expect(rules).toBeFocused();
  await scope.selectOption(cemeteryId);
  await rules.click();
  await expect(dialog).toContainText("Sections F and G permit flush markers only.");
  await expect(dialog).toContainText("2025-10-20");
  await page.keyboard.press("Escape");
  await scope.selectOption("");
  await rules.click();
  await expect(dialog).toContainText("Choose a cemetery to view its rules.");
  await dialog.getByLabel("Rules for cemetery").selectOption(otherId);
  await expect(dialog).toContainText("No rules have been published");
  await dialog.getByLabel("Rules for cemetery").selectOption(cemeteryId);
  await expect(dialog).toContainText("Exhibit B");
  await expect(dialog.getByRole("button", { name: "Edit rules" })).toHaveCount(0);
});

for (const width of [320, 390, 760, 768, 1280, 1920]) {
  test(`application header fits and exposes actions at ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await page.goto("/tests/auth.html");
    const header = page.getByRole("banner");
    const badge = header.locator(".environment-badge");
    await expect(badge).toBeVisible();
    await expect(badge).toHaveText(`${environment} · v${version}`);
    await expect(badge).toHaveAttribute(
      "title",
      new RegExp(`Version: ${version.replaceAll(".", "\\.")} \\(`),
    );
    const badgeBox = (await badge.boundingBox())!;
    const titleBox = (await header.getByRole("heading", { name: "Cemetery Map" }).boundingBox())!;
    expect(badgeBox.x).toBeGreaterThanOrEqual(titleBox.x + titleBox.width);
    expect(badgeBox.y).toBeLessThan(titleBox.y + titleBox.height);
    expect(badgeBox.y + badgeBox.height).toBeGreaterThan(titleBox.y);
    await expect(page.locator(".map-region .environment-badge")).toHaveCount(0);
    await expect(header.getByRole("heading", { name: "Cemetery Map" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Cemetery Map" })).toHaveCount(1);
    await expect(header).toContainText("1 cemetery");
    await expect(header.locator("#application-actions")).toBeAttached();
    const menu = header.getByRole("button", { name: "Menu", exact: true });
    if (width <= 760) {
      await expect(menu).toHaveAttribute("aria-expanded", "false");
      await expect(header.getByRole("navigation", { name: "Application actions" })).toBeHidden();
    } else await expect(menu).toBeHidden();
    await showApplicationActions(page);
    const help = header.getByRole("link", { name: "Help: open the User Guide in a new tab" });
    await expect(help).toBeVisible();
    await expect(help).toHaveCount(1);
    await expect(help).toHaveText("? Help");
    const accountHelp = header
      .getByRole("group", { name: "Account and help" })
      .getByRole("link", { name: /^Help:/ });
    const menuHelp = header
      .getByRole("navigation", { name: "Application actions" })
      .getByRole("link", { name: /^Help:/ });
    if (width <= 760) {
      await expect(menuHelp).toBeVisible();
      await expect(header.locator(".help-link-account")).toBeHidden();
    } else {
      await expect(accountHelp).toBeVisible();
      await expect(header.locator(".help-link-menu")).toBeHidden();
      const helpBox = (await help.boundingBox())!;
      const signOutBox = (await header
        .getByRole("button", { name: "Sign out", exact: true })
        .boundingBox())!;
      expect(helpBox.x + helpBox.width).toBeLessThanOrEqual(signOutBox.x);
      expect(
        Math.abs(helpBox.y + helpBox.height / 2 - signOutBox.y - signOutBox.height / 2),
      ).toBeLessThan(2);
      if (width >= 1920) {
        const rows = await header
          .locator("#application-actions > :visible")
          .evaluateAll((elements) => elements.map((el) => el.getBoundingClientRect().top));
        expect(Math.max(...rows) - Math.min(...rows)).toBeLessThan(2);
      }
    }
    const actions = header.locator("button:visible, a:visible");
    await expect(header.getByRole("button", { name: /^Open reports:/ })).toBeVisible();
    const boxes = await actions.evaluateAll((elements) =>
      elements.map((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
      }),
    );
    for (const [index, box] of boxes.entries()) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(width);
      for (const other of boxes.slice(index + 1)) {
        expect(
          box.left < other.right &&
            box.right > other.left &&
            box.top < other.bottom &&
            box.bottom > other.top,
        ).toBe(false);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
    await page.screenshot({ path: testInfo.outputPath(`header-${width}.png`), fullPage: true });
    if (width <= 760) {
      await header.getByRole("button", { name: /^Open reports:/ }).focus();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await expect(menu).toHaveAttribute("aria-expanded", "false");
    }
  });
}

test("phone application dialogs open from Search and Details and restore focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await fixture(page);
  await page.route("**/api/reports", (route) => route.fulfill({ json: [] }));
  await page.goto("/tests/auth.html");
  for (const view of ["Search", "Details"]) {
    await page
      .getByRole("navigation", { name: "Workspace views" })
      .getByRole("button", { name: view, exact: true })
      .click();
    await expect(page.getByRole("banner").locator(".environment-badge")).toBeVisible();
    await expect(page.locator(".map-region")).toBeHidden();
    await showApplicationActions(page);
    await expect(page.getByRole("button", { name: /^Open control point collector:/ })).toHaveCount(
      0,
    );
    for (const [action, dialog] of [
      [/^Open reports:/, "Reports"],
      [/^Open administration:/, "Admin management"],
    ] as const) {
      const opener = page.getByRole("button", { name: action });
      await opener.click();
      await expect(page.getByRole("dialog", { name: dialog, exact: true })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
    }
  }
});

test("readers see Reports without administrative header actions", async ({ page }) => {
  await fixture(page);
  await page.route("**/api/me", (route) =>
    route.fulfill({
      json: { role: "reader", assignedCemeteryIds: [], permissions: { canOpenAdminPanel: false } },
    }),
  );
  await page.goto("/");
  await showApplicationActions(page);
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: /^Open reports:/ })).toBeVisible();
  await expect(header.getByRole("button", { name: /^Open administration:/ })).toHaveCount(0);
  await expect(header.getByRole("button", { name: /^Open control point collector:/ })).toHaveCount(
    0,
  );
  await expect(header.getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("rules editor retains failed drafts and saves only explicit changes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fixture(page);
  // Count active draft guards without opening a native navigation dialog.
  const unloadWarnings = () =>
    page.evaluate(() => {
      class UnloadProbe extends Event {
        warnings = 0;
        override preventDefault() {
          this.warnings++;
          super.preventDefault();
        }
      }
      const probe = new UnloadProbe("beforeunload", { cancelable: true });
      window.dispatchEvent(probe);
      return probe.warnings;
    });
  let fail = true;
  let saved = {
    source_title: "Local handbook",
    source_url: "https://example.org/rules.pdf",
    effective_date: "2026-01-01",
    summary: "Local rules only.",
    revision: 1,
  };
  await page.route("**/api/cemeteries/*/rules", async (route) => {
    if (route.request().method() === "PUT") {
      if (fail) {
        fail = false;
        return route.fulfill({
          status: 409,
          json: { error: "Rules changed. Reload before saving." },
        });
      }
      const input = route.request().postDataJSON();
      saved = {
        source_title: input.sourceTitle,
        source_url: input.sourceUrl,
        effective_date: input.effectiveDate,
        summary: input.summary,
        revision: 2,
      };
      return route.fulfill({ json: saved });
    }
    return route.fulfill({
      json: { id: cemeteryId, name: "Test Cemetery", canManage: true, rules: saved },
    });
  });
  await page.goto("/tests/auth.html");
  await showApplicationActions(page);
  await page.getByRole("button", { name: "Cemetery rules", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Cemetery rules", exact: true });
  await dialog.getByLabel("Rules for cemetery").selectOption(cemeteryId);
  const edit = dialog.getByRole("button", { name: "Edit rules" });
  await expect(edit).toBeVisible();
  await expect.poll(unloadWarnings).toBe(0);
  await edit.click();
  await expect(dialog).toBeVisible();
  await dialog
    .getByRole("textbox", { name: "Rules summary", exact: true })
    .fill("Updated local rules.");
  await dialog.getByLabel("Change reason").fill("Approved handbook update");
  await expect.poll(unloadWarnings).toBe(1);
  await dialog.getByRole("button", { name: "Save rules", exact: true }).click();
  await expect(dialog.getByRole("alert")).toContainText("Rules changed");
  expect(await unloadWarnings()).toBe(1);
  await expect(dialog.getByRole("textbox", { name: "Rules summary", exact: true })).toHaveValue(
    "Updated local rules.",
  );
  await dialog.getByRole("button", { name: "Save rules", exact: true }).click();
  await expect(dialog).toContainText("Updated local rules.");
  await expect(dialog.getByRole("link", { name: "View source document" })).toHaveAttribute(
    "href",
    "https://example.org/rules.pdf",
  );
  await expect(dialog.getByRole("textbox", { name: "Rules summary", exact: true })).toHaveCount(0);
  await expect.poll(unloadWarnings).toBe(0);
  await page.screenshot({ path: "/tmp/cemetery-rules-mobile.png" });

  await edit.click();
  await dialog.getByLabel("Change reason").fill("Discard this draft");
  await expect.poll(unloadWarnings).toBe(1);
  page.once("dialog", (prompt) => prompt.accept());
  await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
  await expect(edit).toBeVisible();
  await expect.poll(unloadWarnings).toBe(0);
});

const userGuideUrl = "https://help.nhcemeteries.org/user-guide.html";

for (const width of [390, 1280]) {
  test(`Help opens a separate tab without discarding a burial draft at ${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await overviewFixture(page);
    await context.route(userGuideUrl, (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>User Guide</h1>" }),
    );
    let warnings = 0;
    let writes = 0;
    page.on("dialog", async (dialog) => {
      warnings++;
      await dialog.dismiss();
    });
    page.on("request", (request) => {
      if (request.url().includes("/api/burials/") && request.method() !== "GET") writes++;
    });
    await page.goto("/tests/auth.html");
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "People and ownership" }).click();
    await page.getByRole("button", { name: "Edit burial Alice Example" }).click();
    const name = page.getByRole("textbox", { name: "First name", exact: true });
    await name.fill("Unsaved Help check");
    const originalUrl = page.url();
    await showApplicationActions(page);
    const help = page.getByRole("link", { name: "Help: open the User Guide in a new tab" });
    await expect(help).toHaveAttribute("href", userGuideUrl);
    await expect(help).toHaveAttribute("target", "_blank");
    await expect(help).toHaveAttribute("rel", "noopener noreferrer");
    // Keyboard activation follows the same native link behavior as a click.
    await help.focus();
    const [guide] = await Promise.all([context.waitForEvent("page"), help.press("Enter")]);
    await expect(guide).toHaveURL(userGuideUrl);
    await expect(guide.getByRole("heading", { name: "User Guide" })).toBeVisible();
    expect(await guide.evaluate(() => window.opener === null)).toBe(true);
    await guide.close();
    await page.bringToFront();
    expect(page.url()).toBe(originalUrl);
    await expect(page.locator(".detail-panel")).toContainText("Record ID: A-TEST");
    await expect(name).toHaveValue("Unsaved Help check");
    expect(warnings).toBe(0);
    expect(writes).toBe(0);
    await page.getByRole("tab", { name: "Overview", exact: true }).click();
    await expect.poll(() => warnings).toBe(1);
    await expect(name).toHaveValue("Unsaved Help check");
  });

  test(`read-only users can access Help at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await page.route("**/api/me", (route) =>
      route.fulfill({
        json: {
          role: "reader",
          assignedCemeteryIds: [],
          permissions: {
            canOpenAdminPanel: false,
            canUpdateGravesites: false,
            canManageUsers: false,
            canViewOwnership: false,
          },
        },
      }),
    );
    await page.goto("/tests/auth.html");
    await showApplicationActions(page);
    await expect(
      page.getByRole("link", { name: "Help: open the User Guide in a new tab" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Help: open the User Guide in a new tab" }),
    ).toHaveAttribute("href", userGuideUrl);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}
