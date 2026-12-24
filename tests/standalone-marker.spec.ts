import { expect, test } from "@playwright/test";
import { fixture, select } from "./fixtures/cemetery";
import { marker } from "./fixtures/overview";

test("Add marker retains its draft and request ID after a lost response and renews it for the next marker", async ({
  page,
}) => {
  await fixture(page);
  const unknown = { id: "unknown", code: "unknown", label: "Unknown" };
  await page.route("**/api/headstone-lookups*", (route) =>
    route.fulfill({
      json: {
        markerTypes: [{ ...marker.markerType, code: "flat_marker" }],
        markerScopes: [unknown],
        materials: [unknown],
        conditions: [unknown],
      },
    }),
  );
  await page.route("**/api/headstones/*/photo-contexts", (route) => route.fulfill({ json: [] }));
  const posts: Record<string, unknown>[] = [];
  const pending = Promise.withResolvers<void>();
  await page.route("**/api/cemeteries/*/gravesites/A-TEST/headstones", async (route) => {
    posts.push(route.request().postDataJSON());
    if (posts.length === 1) {
      await pending.promise;
      return route.abort();
    }
    // Simulate a map already containing the returned record on a subsequent response.
    return route.fulfill({ status: 201, json: { ...marker, mediaAssets: [] } });
  });
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "Monuments and photos" }).click();
  const add = page.getByRole("button", { name: "Add marker", exact: true });
  await add.click();
  const form = page
    .locator("form.headstone-form")
    .filter({ has: page.getByLabel("Marker ID", { exact: true }) });
  const save = form.getByRole("button", { name: "Save marker", exact: true });
  const notes = form.getByRole("textbox", { name: "Relationship notes", exact: true });
  await notes.fill("Shared with family");
  await save.click();
  try {
    await expect.poll(() => posts.length).toBe(1);
    await expect(form.locator("button[type=submit]")).toBeDisabled();
    await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
  } finally {
    pending.resolve();
  }
  await expect(form.getByRole("alert")).toContainText(
    "retry without changing or closing this form",
  );
  expect(posts).toHaveLength(1);
  await expect(notes).toHaveValue("Shared with family");
  await save.click();
  await expect(page.getByText("Marker HS-OVERVIEW added.", { exact: true })).toBeVisible();
  expect(posts[0]).toMatchObject({
    operationId: expect.stringMatching(/^[a-f0-9-]{36}$/),
    headstoneId: "",
    relationshipNotes: "Shared with family",
  });
  expect(posts).toEqual([posts[0], posts[0]]);
  await add.click();
  await expect(notes).toHaveValue("");
  await save.click();
  await expect(form).toBeHidden();
  expect(posts).toHaveLength(3);
  expect(posts[2].operationId).toEqual(expect.any(String));
  expect(posts[2].operationId).not.toEqual(posts[0].operationId);
  await expect(
    page.getByRole("navigation", { name: "Sections for marker HS-OVERVIEW" }),
  ).toHaveCount(1);
});
