import { test, expect } from "@playwright/test";
import { cemeteryId, fixture, select } from "./fixtures/cemetery";

test("a lost ownership response keeps the same request across retries and a new deed gets a fresh ID", async ({
  page,
}) => {
  await fixture(page);
  const requests: Record<string, unknown>[] = [];
  const pending = Promise.withResolvers<void>();
  await page.route(
    `**/api/cemeteries/${cemeteryId}/grave-spaces/A-TEST/ownership-events`,
    async (route) => {
      const body = route.request().postDataJSON();
      requests.push(body);
      if (requests.length === 1) {
        await pending.promise;
        return route.abort();
      }
      if (body.documentReference === "Changed")
        return route.fulfill({
          status: 409,
          json: { error: "This request was already recorded with different data." },
        });
      return route.fulfill({ status: 201, json: { id: "saved-event" } });
    },
  );
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership", exact: true }).click();
  const record = page.getByRole("button", { name: "Record deed or transfer", exact: true });
  const form = page.getByRole("form", { name: "Record ownership", exact: true });
  const submit = form.getByRole("button", { name: "Record ownership", exact: true });
  const first = form.getByRole("textbox", { name: "First name", exact: true });
  const reference = form.getByRole("textbox", { name: "Document reference", exact: true });
  await record.click();
  await first.fill("Jane");
  await reference.fill("Original");
  await form
    .getByRole("combobox", { name: "Applies to", exact: true })
    .selectOption("listed_gravesites");
  const graves = form.locator(".ownership-gravesite-options input");
  await expect(graves).toHaveCount(2);
  await graves.first().check();
  await graves.last().check();
  await submit.click();
  try {
    await expect.poll(() => requests.length).toBe(1);
    await expect(form.locator("button[type=submit]")).toBeDisabled();
    await form.evaluate((element: HTMLFormElement) => element.requestSubmit());
  } finally {
    pending.resolve();
  }
  await expect(form.getByRole("alert")).toContainText(
    "retry without changing or closing this form",
  );
  expect(requests).toHaveLength(1);
  await expect(first).toHaveValue("Jane");
  await expect(form.locator(".ownership-gravesite-options input:checked")).toHaveCount(2);
  await reference.fill("Changed");
  await submit.click();
  await expect(form.getByRole("alert")).toContainText("different data");
  await expect(reference).toHaveValue("Changed");
  await reference.fill("Original");
  await submit.click();
  await expect(form).toBeHidden();
  expect(requests[0]).toMatchObject({
    operationId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    targetScope: "listed_gravesites",
    targetGravesiteIds: ["A-TEST", "B-TEST"],
  });
  expect(requests[1].operationId).toBe(requests[0].operationId);
  expect(requests[2]).toEqual(requests[0]);
  await record.click();
  await expect(first).toHaveValue("");
  await first.fill("Jane");
  await submit.click();
  await expect(form).toBeHidden();
  expect(requests).toHaveLength(4);
  expect(requests[3].operationId).toEqual(expect.any(String));
  expect(requests[3].operationId).not.toEqual(requests[0].operationId);
});
