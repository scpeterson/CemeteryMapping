import { expect, test } from "@playwright/test";
import { select } from "./fixtures/cemetery";
import { overviewFixture, overviewGrave } from "./fixtures/overview";

for (const [status, expected] of [
  [401, "Sign in again"],
  [403, "don't have permission"],
  [404, "no longer available"],
  [409, "Reload the latest version"],
  [413, "Choose a smaller file"],
  [500, "Reference: test-reference"],
  [0, "Couldn't reach the server"],
] as const) {
  test(`failed save (${status}) explains recovery and preserves edits`, async ({ page }) => {
    await overviewFixture(page);
    await page.route("**/api/burials/alice", (route) =>
      status === 0
        ? route.abort("failed")
        : route.fulfill({
            status,
            json:
              status === 500 ? { error: "private SQL detail", referenceId: "test-reference" } : {},
          }),
    );
    await page.goto("/");
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "People and ownership" }).click();
    await page.getByRole("button", { name: "Edit burial Alice Example" }).click();
    const name = page.getByRole("textbox", { name: "First name", exact: true });
    await name.fill("Alicia");
    await page.getByRole("button", { name: "Save burial", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText(expected);
    await expect(page.getByRole("alert")).not.toContainText("private SQL");
    await expect(name).toHaveValue("Alicia");
  });
}

for (const malformedJson of [false, true]) {
  test(`invalid burial success response preserves edits (invalid JSON: ${malformedJson})`, async ({
    page,
  }) => {
    await overviewFixture(page);
    await page.route("**/api/burials/alice", (route) =>
      route.fulfill(
        malformedJson
          ? { status: 200, contentType: "application/json", body: "{broken" }
          : { json: { id: "alice", person: null, privateDebug: "private SQL detail" } },
      ),
    );
    await page.goto("/");
    await select(page, "A-TEST");
    await page.getByRole("tab", { name: "People and ownership" }).click();
    await page.getByRole("button", { name: "Edit burial Alice Example" }).click();
    const name = page.getByRole("textbox", { name: "First name", exact: true });
    await name.fill("Alicia");
    await page.getByRole("button", { name: "Save burial", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText("unexpected response");
    await expect(page.getByRole("alert")).not.toContainText("private SQL");
    await expect(name).toHaveValue("Alicia");
  });
}

test("malformed marker summary can retry without rendering partial records", async ({ page }) => {
  await overviewFixture(page);
  let malformed = true;
  await page.route("**/api/headstones/marker-1/overview", (route) =>
    route.fulfill({
      json: malformed
        ? [{ id: "A-TEST", burials: [{ person: null }] }]
        : [overviewGrave("A-TEST"), overviewGrave("B-TEST")],
    }),
  );
  await page.goto("/");
  await select(page, "A-TEST");
  const overview = page.getByRole("tabpanel", { name: "Overview", exact: true });
  await overview.getByRole("button", { name: /HS-OVERVIEW/ }).click();
  await expect(overview).toContainText("Some linked gravesite details could not be loaded.");
  await expect(overview).not.toContainText("Bob Example");
  malformed = false;
  await overview.getByRole("button", { name: "Retry linked records" }).click();
  await expect(overview).toContainText("Bob Example");
});
