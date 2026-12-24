import { expect, test } from "@playwright/test";
import { fixture, select, showApplicationActions } from "./fixtures/cemetery";

const built = process.env.FIELD_BUILD === "1";

test("a missing deployment chunk waits for confirmation and refreshes once", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  let loads = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) loads++;
  });
  await page.route(
    built ? "**/assets/RequestAccessPage-*.js" : "**/src/components/RequestAccessPage.tsx*",
    (route) => route.fulfill({ status: 404, body: "Gone" }),
    { times: 1 },
  );
  await page.goto("/request-access");
  const notice = page.getByRole("complementary", { name: "Download recovery" });
  await expect(notice).toContainText("new version");
  expect(loads).toBe(1);
  page.once("dialog", (dialog) => dialog.accept());
  await notice.getByRole("button", { name: "Refresh page" }).click();
  await expect(page.getByRole("heading", { name: "Request access" })).toBeVisible();
  await expect(notice).toHaveCount(0);
  expect(loads).toBe(2);
  expect(errors).toEqual([]);
});

test("a failed reports import leaves an unsaved gravesite draft editable", async ({ page }) => {
  await fixture(page);
  await page.route(
    built ? "**/assets/ReportsPanel-*.js" : "**/src/components/ReportsPanel.tsx*",
    (route) => route.abort(),
  );
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "Location and geometry" }).click();
  await page.getByRole("button", { name: /Edit gravesite/ }).click();
  const name = page.locator(".grave-form").getByLabel("Name", { exact: true });
  await name.fill("Unsaved name");
  await showApplicationActions(page);
  await page.getByRole("button", { name: /^Open reports:/ }).click();
  const notice = page.getByRole("complementary", { name: "Download recovery" });
  await expect(notice).toContainText("Save your work");
  page.once("dialog", (dialog) => dialog.dismiss());
  await notice.getByRole("button", { name: "Refresh page" }).click();
  await notice.getByRole("button", { name: "Minimize" }).click();
  await expect(name).toHaveValue("Unsaved name");
  await name.fill("Still editing");
  await notice.getByRole("button", { name: "Feature unavailable" }).click();
  await expect(notice.getByRole("button", { name: "Refresh page" })).toBeVisible();
  await expect(name).toHaveValue("Still editing");
  const guarded = await page.evaluate(() => {
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(guarded).toBe(true);
});

test("interrupted field loading disables refresh until reconnection", async ({ page, context }) => {
  await page.route(
    built
      ? "**/assets/FieldCollectionPage-*.js"
      : "**/src/components/field/FieldCollectionPage.tsx*",
    async (route) => {
      await context.setOffline(true);
      await route.abort("internetdisconnected");
    },
    { times: 1 },
  );
  await page.goto("/field/");
  const notice = page.getByRole("complementary", { name: "Download recovery" });
  await expect(notice).toContainText("Keep this page open");
  const refresh = notice.getByRole("button", { name: "Refresh page" });
  await expect(refresh).toBeDisabled();
  await context.setOffline(false);
  await expect(refresh).toBeEnabled();
  page.once("dialog", (dialog) => dialog.accept());
  await refresh.click();
  await expect(page.getByRole("heading", { name: "Field collection", exact: true })).toBeVisible();
});

const gravesiteModule = built
  ? "**/assets/CreateGraveSpaceForm-*.js"
  : "**/src/components/CreateGraveSpaceForm.tsx*";

test("Add Gravesite downloads only on demand and reuses the module", async ({ page }) => {
  await fixture(page);
  let requests = 0;
  await page.route(gravesiteModule, (route) => {
    requests++;
    return route.continue();
  });
  await page.goto("/");
  const open = page.getByRole("button", { name: /Add gravesite/ });
  const dialog = page.getByRole("dialog", { name: "Add gravesite", exact: true });
  await showApplicationActions(page);
  await expect(open).toBeVisible();
  expect(requests).toBe(0);
  for (let attempt = 0; attempt < 2; attempt++) {
    await open.click();
    await expect(dialog).toBeVisible();
    expect(requests).toBe(1);
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect(dialog).toHaveCount(0);
    await showApplicationActions(page);
  }
});

test("a missing Add Gravesite module offers download recovery", async ({ page }) => {
  await fixture(page);
  await page.goto("/");
  await showApplicationActions(page);
  await page.route(gravesiteModule, (route) => route.abort());
  await page.getByRole("button", { name: /Add gravesite/ }).click();
  await expect(page.getByRole("complementary", { name: "Download recovery" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Add gravesite", exact: true })).toHaveCount(0);
});

test("a slow Add Gravesite download can be cancelled", async ({ page }) => {
  await fixture(page);
  await page.goto("/");
  const release = Promise.withResolvers<void>();
  await page.route(gravesiteModule, async (route) => {
    await release.promise;
    await route.continue();
  });
  await showApplicationActions(page);
  const open = page.getByRole("button", { name: /Add gravesite/ });
  const loading = page.getByRole("dialog", { name: "Loading gravesite form" });
  try {
    await open.click();
    await loading.getByRole("button", { name: "Cancel" }).click();
    await expect(loading).toHaveCount(0);
  } finally {
    release.resolve();
  }
  await showApplicationActions(page);
  await open.click();
  await expect(page.getByRole("dialog", { name: "Add gravesite", exact: true })).toBeVisible();
});
