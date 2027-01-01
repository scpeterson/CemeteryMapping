import { expect, test, type Page } from "@playwright/test";

const alpha = { id: "alpha", name: "Alpha Cemetery" };
const beta = { id: "beta", name: "Beta Cemetery" };
const account = {
  subject: "fixture|field",
  role: "admin",
  assignedCemeteryIds: [],
  displayName: "Field User",
};

async function openField(page: Page) {
  await page.route("**/api/me", (route) => route.fulfill({ json: account }));
  await page.route("**/api/maintenance-notices**", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/field-markers**", (route) => route.fulfill({ json: [] }));
  await page.goto("/field/");
  await page.getByRole("button", { name: "Connect for downloads and synchronization" }).click();
  const connect = page.getByRole("button", { name: "Connect to cemetery records" });
  await connect.click();
  await page.getByLabel("Create offline passphrase").fill("field passphrase");
  return {
    search: page.getByLabel("Find cemetery"),
    select: page.getByRole("combobox", { name: "Cemetery", exact: true }),
    create: page.getByRole("button", { name: "Create device workspace" }),
    connect,
  };
}

declare global {
  interface Window {
    heldCemeterySearch: { signal?: AbortSignal | null; finish: () => void };
  }
}

test("a new search blocks the old default and only the latest cemetery is used", async ({
  page,
}) => {
  await page.addInitScript((old) => {
    const original = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (!String(input).endsWith("/field-cemeteries?q=slow")) return original(input, init);
      return new Promise<Response>((resolve) => {
        window.heldCemeterySearch = {
          signal: init?.signal,
          finish: () => resolve(Response.json([old])),
        };
      });
    };
  }, alpha);
  await page.route("**/api/field-cemeteries**", (route) =>
    route.fulfill({ json: [route.request().url().endsWith("q=Beta") ? beta : alpha] }),
  );
  const { search, select, create } = await openField(page);
  await expect(select).toHaveValue(alpha.id);
  await search.fill("slow");
  await expect(create).toBeDisabled();
  await page.waitForFunction(() => !!window.heldCemeterySearch);
  await expect(select).toBeDisabled();
  await expect(select).toHaveValue("");
  await search.fill("Beta");
  await expect(select).toHaveValue(beta.id);
  expect(await page.evaluate(() => window.heldCemeterySearch.signal?.aborted)).toBe(true);
  await page.evaluate(() => window.heldCemeterySearch.finish());
  await expect(select.locator("option")).toHaveText(["Choose cemetery", beta.name]);
  const markers = page.waitForResponse("**/api/field-markers**");
  await create.click();
  await expect(page.getByRole("heading", { name: beta.name })).toBeVisible();
  expect(new URL((await markers).url()).searchParams.get("cemeteryId")).toBe(beta.id);
});

test("multiple matches require a choice and an explicit selection never silently switches", async ({
  page,
}) => {
  await page.route("**/api/field-cemeteries**", (route) => {
    const q = new URL(route.request().url()).searchParams.get("q");
    const rows = q === "Alpha" ? [alpha] : q === "Cemetery" ? [beta, alpha] : [alpha, beta];
    return route.fulfill({ json: rows });
  });
  const { search, select, create } = await openField(page);
  await expect(select.locator("option")).toHaveCount(3);
  await expect(select).toHaveValue("");
  await expect(create).toBeDisabled();
  await select.selectOption(beta.id);
  await search.fill("Cemetery");
  await expect(select.locator("option")).toHaveText(["Choose cemetery", beta.name, alpha.name]);
  await expect(select).toHaveValue(beta.id);
  await expect(create).toBeEnabled();
  await search.fill("Alpha");
  await expect(select.locator("option")).toHaveText(["Choose cemetery", alpha.name]);
  await expect(select).toHaveValue("");
  await expect(create).toBeDisabled();
  await select.selectOption(alpha.id);
  await expect(create).toBeEnabled();
  await select.selectOption("");
  await expect(create).toBeDisabled();
});

test("empty and failed searches block creation until a successful retry", async ({ page }) => {
  let fail = true;
  await page.route("**/api/field-cemeteries**", (route) => {
    const q = new URL(route.request().url()).searchParams.get("q");
    if (q === "Beta" && fail) return route.fulfill({ status: 503, json: {} });
    return route.fulfill({ json: q === "missing" ? [] : [q ? beta : alpha] });
  });
  const { search, select, create } = await openField(page);
  await expect(select).toHaveValue(alpha.id);
  await search.fill("missing");
  await expect(page.getByText("No matching cemeteries.")).toBeVisible();
  await expect(create).toBeDisabled();
  await search.fill("Beta");
  const retry = page.getByRole("button", { name: "Retry cemetery search" });
  await expect(retry).toBeVisible();
  await expect(create).toBeDisabled();
  await expect(select).toHaveValue("");
  fail = false;
  await retry.click();
  await expect(select).toHaveValue(beta.id);
  await expect(retry).toHaveCount(0);
  await expect(create).toBeEnabled();
});

test("reconnecting rechecks the selected cemetery against current access", async ({
  page,
  context,
}) => {
  let rows = [alpha, beta];
  await page.route("**/api/field-cemeteries**", (route) => route.fulfill({ json: rows }));
  const { select, create } = await openField(page);
  await select.selectOption(beta.id);
  await expect(create).toBeEnabled();
  await context.setOffline(true);
  await expect(create).toHaveCount(0);
  rows = [alpha];
  await context.setOffline(false);
  await expect(select.locator("option")).toHaveText(["Choose cemetery", alpha.name]);
  await expect(select).toHaveValue("");
  await expect(create).toBeDisabled();
});

test("an account switch blocks creation and clears the previous account's choice", async ({
  page,
}) => {
  await page.route("**/api/field-cemeteries**", (route) => route.fulfill({ json: [alpha, beta] }));
  const { select, create, connect } = await openField(page);
  await select.selectOption(beta.id);
  await page.route("**/api/me", (route) =>
    route.fulfill({ json: { ...account, subject: "fixture|second", displayName: "Second User" } }),
  );
  await create.click();
  await expect(page.getByText(/The connected account changed/)).toBeVisible();
  await expect(create).toHaveCount(0);
  await expect(page.getByRole("heading", { name: beta.name })).toHaveCount(0);
  await connect.click();
  await expect(page.getByText("Connected as Second User.")).toBeVisible();
  await expect(page.getByText(/The connected account changed/)).toHaveCount(0);
  await expect(select.locator("option")).toHaveCount(3);
  await expect(select).toHaveValue("");
  await expect(create).toBeDisabled();
  await expect(page.getByLabel("Create offline passphrase")).toHaveValue("");
});
