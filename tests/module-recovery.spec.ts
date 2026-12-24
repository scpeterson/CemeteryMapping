import { expect, test } from "@playwright/test";
import { cemeteryId, fixture, select, showApplicationActions } from "./fixtures/cemetery";
import { overviewFixture } from "./fixtures/overview";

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

const ownershipModule = built
  ? "**/assets/OwnershipRecords-*.js"
  : "**/src/components/detail/OwnershipRecords.tsx*";

test("ownership management downloads once on the first authorized People visit", async ({
  page,
}) => {
  await fixture(page);
  let requests = 0;
  await page.route(ownershipModule, (route) => {
    requests++;
    return route.continue();
  });
  await page.goto("/");
  await select(page, "A-TEST");
  const people = page.getByRole("tab", { name: "People and ownership" });
  const record = page.getByRole("button", { name: "Record deed or transfer" });
  await expect(people).toBeVisible();
  expect(requests).toBe(0);
  await people.click();
  await expect(record).toBeVisible();
  expect(requests).toBe(1);
  await page.getByRole("tab", { name: "Overview" }).click();
  await people.click();
  await expect(record).toBeVisible();
  expect(requests).toBe(1);
});

test("readers can view burials without downloading ownership management", async ({ page }) => {
  await fixture(page);
  await page.route("**/api/me", (route) =>
    route.fulfill({ json: { role: "reader", assignedCemeteryIds: [cemeteryId], permissions: {} } }),
  );
  let requests = 0;
  await page.route(ownershipModule, (route) => {
    requests++;
    return route.continue();
  });
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await expect(page.getByRole("heading", { name: "Burials", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Current Owner|Ownership Timeline/ })).toHaveCount(
    0,
  );
  await expect(page.getByRole("button", { name: "Record deed or transfer" })).toHaveCount(0);
  expect(requests).toBe(0);
});

test("a delayed ownership download leaves burials usable and follows the current selection", async ({
  page,
}) => {
  await overviewFixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  const release = Promise.withResolvers<void>();
  await page.route(ownershipModule, async (route) => {
    await release.promise;
    await route.continue();
  });
  const people = page.getByRole("tab", { name: "People and ownership" });
  try {
    await people.click();
    await expect(page.getByText("Loading ownership records…")).toBeVisible();
    await expect(page.getByRole("button", { name: "Add burial" })).toBeEnabled();
    await select(page, "B-TEST");
    await people.click();
  } finally {
    release.resolve();
  }
  await expect(page.getByRole("button", { name: "Record deed or transfer" })).toBeVisible();
  await expect(page.getByText("Loading ownership records…")).toHaveCount(0);
  await expect(page.locator(".owner-list")).toContainText("Owner B-TEST");
  await expect(page.locator(".owner-list")).not.toContainText("Owner A-TEST");
});

test("a failed ownership download offers recovery alongside burials and the timeline", async ({
  page,
}) => {
  await fixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  await page.route(ownershipModule, (route) => route.abort());
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await expect(page.getByRole("complementary", { name: "Download recovery" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ownership Timeline" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Record deed or transfer" })).toHaveCount(0);
  await page.getByRole("button", { name: "Minimize" }).click();
  await page.getByRole("button", { name: "Add burial" }).click();
  await expect(page.getByRole("region", { name: "Add burial" })).toBeVisible();
});

const locationModule = built
  ? "**/assets/GraveSpaceRecord-*.js"
  : "**/src/components/detail/GraveSpaceRecord.tsx*";
const addBurialModule = built
  ? "**/assets/CreateBurialForm-*.js"
  : "**/src/components/detail/CreateBurialForm.tsx*";

test("gravesite editors download independently on first use and reuse their modules", async ({
  page,
}) => {
  await fixture(page);
  const requests = { location: 0, burial: 0 };
  await page.route(locationModule, (route) => {
    requests.location++;
    return route.continue();
  });
  await page.route(addBurialModule, (route) => {
    requests.burial++;
    return route.continue();
  });
  await page.goto("/");
  await select(page, "A-TEST");
  const location = page.getByRole("tab", { name: "Location and geometry" });
  const people = page.getByRole("tab", { name: "People and ownership" });
  await expect(location).toBeVisible();
  expect(requests).toEqual({ location: 0, burial: 0 });
  for (const visit of [0, 1]) {
    await location.click();
    await expect(page.getByRole("button", { name: /Edit gravesite/ })).toBeVisible();
    await people.click();
    await expect(page.getByRole("heading", { name: "Current Owner" })).toBeVisible();
    const add = page.getByRole("button", { name: "Add burial", exact: true });
    await expect(add).toBeVisible();
    expect(requests).toEqual({ location: 1, burial: visit });
    await add.click();
    const form = page.getByRole("region", { name: "Add burial" });
    await expect(form.getByLabel("First name", { exact: true })).toBeVisible();
    await form.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(form).toHaveCount(0);
    expect(requests).toEqual({ location: 1, burial: 1 });
  }
});

test("readers see gravesite location and existing burials without downloading Add Burial", async ({
  page,
}) => {
  await overviewFixture(page);
  await page.route("**/api/me", (route) =>
    route.fulfill({ json: { role: "reader", assignedCemeteryIds: [cemeteryId], permissions: {} } }),
  );
  let requests = 0;
  await page.route(addBurialModule, (route) => {
    requests++;
    return route.continue();
  });
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "Location and geometry" }).click();
  await expect(page.locator(".grave-record-header")).toContainText("A-TEST");
  await expect(page.getByRole("button", { name: /Edit gravesite/ })).toHaveCount(0);
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await expect(page.locator(".burial-list")).toContainText("Alice Example");
  await expect(page.getByRole("button", { name: "Add burial" })).toHaveCount(0);
  expect(requests).toBe(0);
});

test("a delayed gravesite editor follows the current selection and leaves geometry visible", async ({
  page,
}) => {
  await fixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  const release = Promise.withResolvers<void>();
  await page.route(locationModule, async (route) => {
    await release.promise;
    await route.continue();
  });
  const location = page.getByRole("tab", { name: "Location and geometry" });
  try {
    await location.click();
    await expect(page.getByText("Loading gravesite record…")).toBeVisible();
    await expect(page.locator(".geometry-metadata")).toBeVisible();
    await select(page, "B-TEST");
    await location.click();
  } finally {
    release.resolve();
  }
  await page.getByRole("button", { name: /Edit gravesite/ }).click();
  await expect(page.locator(".grave-form").getByLabel("Name", { exact: true })).toHaveValue(
    "B-TEST",
  );
});

test("a failed gravesite editor download leaves geometry and People available", async ({
  page,
}) => {
  await fixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  await page.route(locationModule, (route) => route.abort());
  await page.getByRole("tab", { name: "Location and geometry" }).click();
  await expect(page.getByRole("complementary", { name: "Download recovery" })).toBeVisible();
  await expect(page.locator(".geometry-metadata")).toBeVisible();
  await page.getByRole("button", { name: "Minimize" }).click();
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await expect(page.getByRole("button", { name: "Add burial" })).toBeEnabled();
});

test("a failed Add Burial download leaves existing burials and ownership available", async ({
  page,
}) => {
  await overviewFixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  await page.route(addBurialModule, (route) => route.abort());
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await expect(page.getByRole("heading", { name: "Current Owner" })).toBeVisible();
  await expect(page.locator(".burial-list")).toContainText("Alice Example");
  await page.getByRole("button", { name: "Add burial", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Download recovery" })).toBeVisible();
  await expect(page.locator(".burial-list")).toContainText("Alice Example");
  await expect(page.locator(".owner-list")).toContainText("Owner A-TEST");
  await expect(page.getByRole("region", { name: "Add burial" })).toHaveCount(0);
});

test("a slow Add Burial download can be cancelled and reopened", async ({ page }) => {
  await fixture(page);
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership" }).click();
  // The ownership section above the button can move it during an iPhone tap.
  await expect(page.getByRole("heading", { name: "Current Owner" })).toBeVisible();
  const release = Promise.withResolvers<void>();
  await page.route(addBurialModule, async (route) => {
    await release.promise;
    await route.continue();
  });
  const add = page.getByRole("button", { name: "Add burial", exact: true });
  const form = page.getByRole("region", { name: "Add burial" });
  try {
    await add.click();
    await expect(page.getByText("Loading burial form…")).toBeVisible();
    await page.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(add).toBeVisible();
    await expect(form).toHaveCount(0);
  } finally {
    release.resolve();
  }
  await add.click();
  await expect(form.getByLabel("First name", { exact: true })).toBeVisible();
});
