import { test, expect } from "@playwright/test";
import {
  fixture,
  cemeteryId,
  detail,
  geometry,
  summaries,
  gravePath,
  select,
} from "./fixtures/cemetery";
import { marker } from "./fixtures/overview";

for (const scenario of [
  { section: "G", existing: false },
  { section: "A", existing: false },
  { section: "G", existing: true },
  { section: "A", existing: true },
  { section: "G", existing: true, unrestricted: true },
]) {
  test(`marker defaults in ${scenario.section}, existing marker: ${scenario.existing}, unrestricted: ${"unrestricted" in scenario}`, async ({
    page,
  }) => {
    await fixture(page);
    const restricted = scenario.section === "G" && !("unrestricted" in scenario);
    const grave = {
      ...summaries[0],
      section: scenario.section,
      locationPolicies: { flat_markers_only: restricted, single_primary_marker: restricted },
    };
    const existing = scenario.existing
      ? [{ ...marker, photoUrl: "", mediaAssets: [], relationshipType: "primary" }]
      : [];
    await page.route("**/api/cemetery-map", (r) =>
      r.fulfill({
        json: {
          boundaries: [
            { type: "Feature", properties: { id: cemeteryId, name: "Test Cemetery" }, geometry },
          ],
          sections: [],
          lots: [],
          graves: [grave],
          headstones: [],
        },
      }),
    );
    await page.route("**/api/search**", (r) => r.fulfill({ json: [{ grave, reasons: [] }] }));
    await page.route(gravePath(grave.id), (r) =>
      r.fulfill({ json: { ...detail(grave.id), ...grave, headstones: existing } }),
    );
    const option = (code: string) => ({
      id: code,
      code,
      label:
        code === "flat_marker" ? "Flat marker" : code === "footstone" ? "Footstone" : "Unknown",
    });
    await page.route("**/api/headstone-lookups*", (r) =>
      r.fulfill({
        json: {
          markerTypes: [option("footstone"), option("flat_marker")],
          markerScopes: [option("unknown")],
          materials: [option("unknown")],
          conditions: [option("unknown")],
        },
      }),
    );
    let saved: Record<string, unknown> | undefined;
    await page.route("**/api/cemeteries/*/gravesites/*/headstones", async (r) => {
      saved = r.request().postDataJSON();
      await r.fulfill({
        status: 201,
        json: {
          ...marker,
          id: "created-marker",
          headstoneId: "TLC-HS-0600",
          relationshipType: saved!.relationshipType,
        },
      });
    });
    await page.route("https://imagery.pasda.psu.edu/**", (r) => r.abort());
    await page.route("https://gisdata.alleghenycounty.us/**", (r) => r.abort());
    await page.goto("/");
    if ((page.viewportSize()?.width ?? 1280) < 700)
      await page.getByRole("button", { name: "Search", exact: true }).click();
    await select(page, grave.id);
    await page.getByRole("tab", { name: "Monuments and photos" }).click();
    const add = page.getByRole("button", { name: "Add marker", exact: true });
    if (restricted && scenario.existing) {
      await expect(add).toBeDisabled();
      await expect(
        page.getByText("One flat marker per gravesite; sharing is allowed.", { exact: true }),
      ).toBeVisible();
      expect(saved).toBeUndefined();
      return;
    }
    await add.click();
    const form = page
      .locator("form")
      .filter({ has: page.getByLabel("Marker ID", { exact: true }) });
    await expect(form.getByLabel("Marker ID", { exact: true })).toHaveValue("");
    await expect(form.getByLabel("Relationship notes", { exact: true })).toHaveValue("");
    await expect(form.getByPlaceholder("Assigned automatically when saved")).toBeVisible();
    await expect(form.getByRole("combobox", { name: "Relationship", exact: true })).toHaveValue(
      !scenario.existing ? "primary" : "footstone",
    );
    if (restricted) {
      await expect(
        form.getByRole("combobox", { name: "Marker type", exact: true }).locator("option"),
      ).toHaveCount(1);
      await expect(form.getByRole("combobox", { name: "Marker type", exact: true })).toHaveValue(
        "flat_marker",
      );
      await expect(
        form.getByRole("combobox", { name: "Relationship", exact: true }).locator("option"),
      ).toHaveCount(2);
    }
    if (!restricted) {
      await expect(
        form.getByRole("combobox", { name: "Marker type", exact: true }).locator("option"),
      ).toHaveCount(2);
      await expect(
        form.getByRole("combobox", { name: "Relationship", exact: true }).locator("option"),
      ).toHaveCount(6);
    }
    if (restricted)
      await form.getByRole("combobox", { name: "Relationship", exact: true }).selectOption("spans");
    await form.getByLabel("Width (inches)", { exact: true }).fill("28");
    await form.getByLabel("Depth (inches)", { exact: true }).fill("18");
    await expect(form.getByRole("button", { name: "Save marker", exact: true })).toBeEnabled();
    await form.getByRole("button", { name: "Save marker", exact: true }).click();
    await expect.poll(() => saved?.headstoneId).toBe("");
    expect(saved?.dimensions).toEqual({ width: 28, depth: 18 });
    if (restricted) expect(saved?.relationshipType).toBe("spans");
    await expect(page.getByText("Marker TLC-HS-0600 added.", { exact: true })).toBeVisible();
  });
}

for (const policy of ["flat_markers_only", "single_primary_marker", "unrestricted"]) {
  test(`missing marker defaults require an explicit permitted choice under ${policy}`, async ({
    page,
  }) => {
    await fixture(page);
    const grave = {
      ...detail("A-TEST"),
      section: "A",
      locationPolicies: policy === "unrestricted" ? {} : { [policy]: true },
    };
    await page.route(gravePath("A-TEST"), (route) => route.fulfill({ json: grave }));
    const option = (code: string) => ({ id: code, code, label: code });
    await page.route("**/api/headstone-lookups*", (route) =>
      route.fulfill({
        json: {
          markerTypes: [option("upright_headstone")],
          markerScopes: [option("individual")],
          materials: [option("granite")],
          conditions: [option("good")],
        },
      }),
    );
    const posts: unknown[] = [];
    await page.route("**/api/cemeteries/*/gravesites/*/headstones", (route) => {
      posts.push(route.request().postDataJSON());
      return route.fulfill({ status: 201, json: { ...marker, mediaAssets: [] } });
    });
    await page.goto("/");
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "Monuments and photos" }).click();
    await page.getByRole("button", { name: "Add marker", exact: true }).click();
    const form = page.locator("form.headstone-form");
    const field = (name: string) => form.getByRole("combobox", { name, exact: true });
    const save = form.getByRole("button", { name: "Save marker", exact: true });
    await expect(save).toBeDisabled();
    for (const [label, value] of [
      ["Marker scope", "individual"],
      ["Material", "granite"],
      ["Condition", "good"],
    ]) {
      await expect(field(label)).toHaveValue("");
      await field(label).selectOption(value);
    }
    await expect(field("Marker type")).toHaveValue("");
    await expect(save).toBeDisabled();
    if (policy !== "unrestricted") {
      await expect(form.getByRole("alert")).toContainText("requires a flat marker");
      await expect(field("Marker type").locator('option[value="upright_headstone"]')).toHaveCount(
        0,
      );
      await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
      expect(posts).toHaveLength(0);
      return;
    }
    await field("Marker type").selectOption("upright_headstone");
    await save.click();
    await expect.poll(() => posts.length).toBe(1);
    expect(posts[0]).toMatchObject({
      markerTypeId: "upright_headstone",
      markerScopeId: "individual",
      materialId: "granite",
      conditionId: "good",
      relationshipType: "primary",
    });
  });
}
