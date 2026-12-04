import { test, expect } from "@playwright/test";
import { fixture, cemeteryId, detail, gravePath, select } from "./fixtures/cemetery";

const graveUuid = "11111111-1111-4111-8111-111111111111";
const deedId = "22222222-2222-4222-8222-222222222222";
const deedUrl = `**/api/cemeteries/${cemeteryId}/grave-spaces/${graveUuid}/deeds`;
const party = { firstName: "Jane", lastName: "", fullAddress: "10 Main St", municipality: "Test City", state: "PA", zip: "15000", shareNumerator: "", shareDenominator: "" };

for (const width of [1280, 390]) {
  test(`deed extraction only fills a reviewed draft and preserves manual entry at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await fixture(page);
    await page.route(gravePath("A-TEST"), route => route.fulfill({ json: { ...detail("A-TEST"), uuid: graveUuid, hasDeedDocument: true } }));
    await page.route(deedUrl, route => route.fulfill({ json: [{ id: deedId, filename: "Shared.pdf" }] }));
    let extracted = 0;
    await page.route(`${deedUrl}/${deedId}/review`, route => {
      extracted++;
      return route.fulfill({ json: { deedId, filename: "Shared.pdf", method: "ocr", pages: 1, owners: [party], effectiveDate: "",
        appliesTo: [{ id: graveUuid, label: "A-TEST" }, { id: deedId, label: "B-TEST" }],
        holderText: "Jane", addressText: "10 Main St, Test City PA 15000", plotText: "A and B",
        warnings: ["Confirm the surname and effective date."], text: "Grantee: Jane\nAddress: 10 Main St, Test City PA 15000" } });
    });
    const saved: Record<string, unknown>[] = [];
    await page.route(`**/api/cemeteries/${cemeteryId}/grave-spaces/A-TEST/ownership-events`, route => {
      saved.push(route.request().postDataJSON());
      return route.fulfill({ status: 201, json: { id: deedId } });
    });
    await page.goto("/tests/map-highlighting.html");
    if (width === 390) await page.getByRole("navigation", { name: "Workspace views" }).getByRole("button", { name: "Search", exact: true }).click();
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "People and ownership" }).click();
    await page.getByRole("button", { name: "Record deed or transfer", exact: true }).click();
    const form = page.getByRole("form", { name: "Record ownership", exact: true });
    await expect(form.getByRole("combobox", { name: "Entry method" })).toHaveValue("manual");
    await form.getByRole("combobox", { name: "Entry method" }).selectOption("deed");
    await form.getByRole("button", { name: "Extract information", exact: true }).click();
    await expect(form).toContainText("Confirm the surname and effective date.");
    await expect(form.getByLabel("First name", { exact: true })).toHaveValue("");
    expect(saved).toHaveLength(0);
    await form.getByRole("button", { name: "Fill draft for review" }).click();
    await expect(form.getByLabel("First name", { exact: true })).toHaveValue("Jane");
    await expect(form.getByLabel("Street address", { exact: true })).toHaveValue("10 Main St");
    await expect(form.getByLabel("Effective date", { exact: true })).toHaveValue("");
    await expect(form.getByLabel("Document reference", { exact: true })).toHaveValue("Shared.pdf");
    await expect(form.locator(".ownership-gravesite-options input:checked")).toHaveCount(2);
    await expect(form.getByRole("button", { name: "Record ownership", exact: true })).toBeDisabled();
    await form.getByLabel("Last name", { exact: true }).fill("Smith");
    await form.getByLabel("Effective date", { exact: true }).fill("2021-03-23");
    expect(saved).toHaveLength(0);
    await form.getByRole("checkbox", { name: "I checked the owners, mailing address, effective date and gravesites against the deed." }).check();
    await form.getByRole("button", { name: "Record ownership", exact: true }).click();
    await expect.poll(() => saved.length).toBe(1);
    expect(saved[0]).toMatchObject({ owners: [{ ...party, lastName: "Smith" }], effectiveDate: "2021-03-23", targetScope: "listed_gravesites", targetGravesiteIds: ["A-TEST", "B-TEST"], documentReference: "Shared.pdf", deedOnFile: true });
    expect(extracted).toBe(1);
    // A new manual form still starts blank and needs no extraction confirmation.
    await page.getByRole("button", { name: "Record deed or transfer", exact: true }).click();
    await expect(form.getByRole("combobox", { name: "Entry method" })).toHaveValue("manual");
    await expect(form.getByRole("checkbox", { name: /I checked the owners/ })).toHaveCount(0);
    await form.getByLabel("First name", { exact: true }).fill("Manual");
    await form.getByLabel("Last name", { exact: true }).fill("Owner");
    await expect(form.getByRole("button", { name: "Record ownership", exact: true })).toBeEnabled();
    page.once("dialog", dialog => dialog.accept());
    await form.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect(form).toHaveCount(0);
    await expect(page.getByText("Draft filled. Check the names, address, date and gravesites below before saving.")).toHaveCount(0);
  });
}

test("extraction failure leaves manual values intact and never saves ownership", async ({ page }) => {
  await fixture(page);
  await page.route(gravePath("A-TEST"), route => route.fulfill({ json: { ...detail("A-TEST"), uuid: graveUuid } }));
  await page.route(deedUrl, route => route.fulfill({ json: [{ id: deedId, filename: "Unreadable.pdf" }] }));
  await page.route(`${deedUrl}/${deedId}/review`, route => route.fulfill({ status: 400, json: { error: "Deed extraction could not finish. Enter the information manually." } }));
  await page.goto("/tests/map-highlighting.html");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership" }).click();
  await page.getByRole("button", { name: "Record deed or transfer", exact: true }).click();
  const form = page.getByRole("form", { name: "Record ownership", exact: true });
  await form.getByLabel("First name", { exact: true }).fill("Keep");
  await form.getByRole("combobox", { name: "Entry method" }).selectOption("deed");
  await form.getByRole("button", { name: "Extract information" }).click();
  await expect(form.getByRole("alert")).toContainText("Enter the information manually");
  await expect(form.getByLabel("First name", { exact: true })).toHaveValue("Keep");
  await expect(form.getByRole("checkbox", { name: /I checked the owners/ })).toHaveCount(0);
});
