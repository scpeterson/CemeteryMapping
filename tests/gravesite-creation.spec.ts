import { expect, test, type Page } from "@playwright/test";
import {
  cemeteryId,
  detail,
  fixture,
  geometry,
  gravePath,
  showApplicationActions,
  summaries,
} from "./fixtures/cemetery";
import { marker, markerSummary } from "./fixtures/overview";

const endpoint = `**/api/cemeteries/${cemeteryId}/grave-spaces`;
const created = {
  ...detail("A-TEST"),
  id: "C-TEST",
  space: "C-TEST",
  name: "C-TEST",
  headstones: [{ ...marker, mediaAssets: [] }],
};
async function openForm(page: Page) {
  await showApplicationActions(page);
  await page.getByRole("button", { name: /Add gravesite/ }).click();
  const dialog = page.getByRole("dialog", { name: "Add gravesite", exact: true });
  await dialog.getByRole("combobox", { name: "Cemetery", exact: true }).selectOption(cemeteryId);
  return {
    dialog,
    monument: dialog.getByRole("combobox", { name: "Monument", exact: true }),
    save: dialog.getByRole("button", { name: "Create gravesite", exact: true }),
  };
}

test("a lost response retries one combined save and publishes the new monument only on success", async ({
  page,
}) => {
  await fixture(page);
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/api/"))
      posts.push(new URL(request.url()).pathname);
  });
  const requests: unknown[] = [];
  const pending = Promise.withResolvers<void>();
  await page.route(endpoint, async (route) => {
    requests.push(route.request().postDataJSON());
    if (requests.length === 1) {
      await pending.promise;
      await route.abort();
      return;
    }
    await route.fulfill({ status: 201, json: created });
  });
  await page.route(gravePath(created.id), (route) => route.fulfill({ json: created }));
  await page.goto("/");
  const { dialog, monument, save } = await openForm(page);
  await monument.selectOption("__new__");
  await expect(monument).toHaveAccessibleDescription(
    /upright unless the location requires a flat marker/,
  );
  await dialog.getByLabel("Latitude", { exact: true }).fill("40");
  await dialog.getByLabel("Longitude", { exact: true }).fill("-80");
  await save.click();
  try {
    await expect(dialog.locator("button[type=submit]")).toBeDisabled();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await expect.poll(() => requests.length).toBe(1);
  } finally {
    pending.resolve();
  }
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(monument).toHaveValue("__new__");
  await expect(dialog.getByLabel("Latitude", { exact: true })).toHaveValue("40");
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".detail-panel")).toContainText("Record ID: C-TEST");
  expect(requests[0]).not.toHaveProperty("markerTypeId");
  expect(requests[0]).toMatchObject({
    operationId: expect.stringMatching(/^[a-f0-9-]{36}$/),
    createMonument: true,
    anchorMode: "monument",
    latitude: 40,
    longitude: -80,
  });
  expect(requests).toEqual([requests[0], requests[0]]);
  expect(posts).toEqual(Array(2).fill(`/api/cemeteries/${cemeteryId}/grave-spaces`));
  const next = await openForm(page);
  await expect(next.monument.locator(`option[value="${marker.id}"]`)).toHaveCount(1);
});

test("failed existing monument association preserves the draft until a complete response", async ({
  page,
}) => {
  await fixture(page);
  await page.route("**/api/cemetery-map", (route) =>
    route.fulfill({
      json: {
        boundaries: [
          { type: "Feature", properties: { id: cemeteryId, name: "Test Cemetery" }, geometry },
        ],
        sections: [],
        lots: [],
        graves: summaries,
        headstones: [markerSummary],
      },
    }),
  );
  const requests: unknown[] = [];
  await page.route(endpoint, async (route) => {
    requests.push(route.request().postDataJSON());
    if (requests.length === 1)
      return route.fulfill({ status: 409, json: { error: "Monument association failed." } });
    if (requests.length === 2)
      return route.fulfill({ status: 201, json: { ...created, headstones: [] } });
    return route.fulfill({ status: 201, json: created });
  });
  await page.route(gravePath(created.id), (route) => route.fulfill({ json: created }));
  await page.goto("/");
  const { dialog, monument, save } = await openForm(page);
  await monument.selectOption(marker.id);
  await save.click();
  await expect(dialog.getByRole("alert")).toContainText("Monument association failed");
  await expect(monument).toHaveValue(marker.id);
  await save.click();
  await expect(dialog.getByRole("alert")).toContainText("Could not confirm");
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".detail-panel")).toContainText("Record ID: C-TEST");
  expect(requests[0]).toMatchObject({ monumentId: marker.id, anchorMode: "monument" });
  expect(requests).toEqual(Array(3).fill(requests[0]));
});

for (const [code, label] of [
  ["flat_marker", "Flat marker"],
  ["upright_headstone", "Upright headstone"],
]) {
  test(`Add Gravesite displays the server-selected ${code} and respects the returned marker limit`, async ({
    page,
  }) => {
    await fixture(page);
    const restricted = code === "flat_marker";
    const record = {
      ...created,
      locationPolicies: { single_primary_marker: restricted },
      headstones: [{ ...marker, mediaAssets: [], markerType: { id: code, code, label } }],
    };
    await page.route("**/api/headstones/*/photo-contexts", (route) => route.fulfill({ json: [] }));
    await page.route(endpoint, (route) => route.fulfill({ status: 201, json: record }));
    await page.route(gravePath(created.id), (route) => route.fulfill({ json: record }));
    await page.goto("/");
    const { dialog, monument, save } = await openForm(page);
    await monument.selectOption("__new__");
    await dialog.getByLabel("Latitude", { exact: true }).fill("40");
    await dialog.getByLabel("Longitude", { exact: true }).fill("-80");
    await save.click();
    await expect(dialog).toBeHidden();
    await page.getByRole("tab", { name: "Monuments and photos" }).click();
    await expect(page.locator('[data-marker-section="information"] dd').first()).toHaveText(label);
    const add = page.getByRole("button", { name: "Add marker", exact: true });
    if (restricted) await expect(add).toBeDisabled();
    else await expect(add).toBeEnabled();
  });
}
