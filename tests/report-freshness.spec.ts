import { expect, test, type Page } from "@playwright/test";
import { fixture, showApplicationActions } from "./fixtures/cemetery";

const report = {
  id: "burials",
  title: "Burials",
  category: "Records",
  requiredRole: "reader",
  description: "Burials by year",
  examples: ["List burials"],
  parameters: [{ name: "year", label: "Year", required: true, type: "text" }],
};
const other = { ...report, id: "other", title: "Other report" };
function result(year: string) {
  return {
    report,
    summary: `Results for ${year}`,
    generatedAt: "2026-12-29T12:00:00Z",
    layout: "marker-burial-pages",
    columns: [],
    notes: [],
    rows: [{ marker_id: `Marker-${year}`, marker_uuid: year, burial_uuid: year }],
  };
}

declare global {
  interface Window {
    heldReport: { signal?: AbortSignal | null; finish: () => void };
  }
}

// Deliver an obsolete response even when the transport receives an abort.
async function holdFirst(page: Page, path: string, body: unknown) {
  await page.addInitScript(
    ({ path, body }) => {
      const original = window.fetch.bind(window);
      window.fetch = (input, init) => {
        if (window.heldReport || !String(input).endsWith(path)) return original(input, init);
        return new Promise<Response>((resolve) => {
          window.heldReport = {
            signal: init?.signal,
            finish: () => resolve(Response.json(body)),
          };
        });
      };
    },
    { path, body },
  );
}

async function openReports(page: Page) {
  await fixture(page);
  await page.route("**/api/reports", (route) => route.fulfill({ json: [report, other] }));
  await page.goto("/");
  await showApplicationActions(page);
  await page.getByRole("button", { name: /^Open reports:/ }).click();
  const dialog = page.getByRole("dialog", { name: "Reports", exact: true });
  const year = dialog.getByLabel("Year", { exact: true });
  await expect(year).toBeVisible();
  return {
    dialog,
    year,
    question: dialog.getByPlaceholder("Ask a cemetery question"),
    run: dialog.getByRole("button", { name: "Run", exact: true }),
    ask: dialog.getByRole("button", { name: "Ask", exact: true }),
    print: dialog.getByRole("button", { name: "Print", exact: true }),
  };
}

for (const action of ["run", "query"]) {
  test(`editing a pending ${action} cancels it and protects the newer result`, async ({ page }) => {
    const query = action === "query";
    const answer = (value: string) =>
      query
        ? {
            matched: true,
            report,
            parameters: { year: value },
            result: result(value),
            message: `Answer ${value}`,
          }
        : result(value);
    await holdFirst(page, `/reports/${action}`, answer("1929"));
    const { dialog, year, question, run, ask } = await openReports(page);
    await page.route(`**/api/reports/${action}`, (route) =>
      route.fulfill({ json: answer("1930") }),
    );
    const input = query ? question : year;
    const submit = query ? ask : run;
    const prefix = query ? "Burials in " : "";
    await input.fill(prefix + "1929");
    await submit.click();
    await page.waitForFunction(() => !!window.heldReport);
    await input.fill(prefix + "1930");
    await expect.poll(() => page.evaluate(() => window.heldReport.signal?.aborted)).toBe(true);
    await expect(submit).toBeEnabled();
    await submit.click();
    await expect(
      page.locator(".marker-burial-page h1").filter({ hasText: "Marker-1930" }),
    ).toBeVisible();
    await page.evaluate(() => window.heldReport.finish());
    await expect(year).toHaveValue("1930");
    await expect(input).toHaveValue(prefix + "1930");
    await expect(dialog).not.toContainText("1929");
    await expect(
      page.locator(".marker-burial-page h1").filter({ hasText: "Marker-1930" }),
    ).toBeVisible();
    await expect(dialog.getByText(/Previous results/)).toHaveCount(0);
  });
}

test("changing the question cancels an example's fallback report", async ({ page }) => {
  await holdFirst(page, "/reports/run", result("1929"));
  const { dialog, year, question, ask } = await openReports(page);
  await page.route("**/api/reports/query", (route) =>
    route.fulfill({ json: { matched: false, message: "No match" } }),
  );
  await year.fill("1929");
  await dialog.getByRole("button", { name: "List burials" }).click();
  await question.press("Enter");
  await page.waitForFunction(() => !!window.heldReport);
  await question.fill("A different question");
  await expect(ask).toBeEnabled();
  expect(await page.evaluate(() => window.heldReport.signal?.aborted)).toBe(true);
  await page.evaluate(() => window.heldReport.finish());
  await expect(dialog).not.toContainText("Ran the selected report example");
  await expect(dialog.locator(".report-result")).toHaveCount(0);
});

test("previous pages remain readable but cannot print until a successful refresh", async ({
  page,
}) => {
  const { dialog, year, run, print } = await openReports(page);
  let fail = false;
  await page.route("**/api/reports/run", (route) =>
    fail
      ? route.fulfill({ status: 503, json: {} })
      : route.fulfill({ json: result(route.request().postDataJSON().parameters.year) }),
  );
  await year.fill("1929");
  await run.click();
  const marker = page.locator(".marker-burial-page h1").filter({ hasText: "Marker-1929" });
  await expect(marker).toBeVisible();
  await expect(print).toBeEnabled();
  await year.fill("1930");
  await expect(dialog.getByText(/Previous results—filters changed/)).toBeVisible();
  await expect(marker).toBeVisible();
  await expect(print).toBeDisabled();
  await page.emulateMedia({ media: "print" });
  await expect(marker).toBeAttached();
  await expect(marker).toBeHidden();
  await expect(page.getByText(/Previous results—filters changed/)).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  fail = true;
  await run.click();
  await expect(dialog.getByText(/Previous results—latest request failed/)).toBeVisible();
  await expect(marker).toBeVisible();
  await expect(print).toBeDisabled();
  fail = false;
  await run.click();
  await expect(
    page.locator(".marker-burial-page h1").filter({ hasText: "Marker-1930" }),
  ).toBeVisible();
  await expect(print).toBeEnabled();
  await expect(dialog.getByText(/Previous results/)).toHaveCount(0);
  await page.emulateMedia({ media: "print" });
  await expect(
    page.locator(".marker-burial-page h1").filter({ hasText: "Marker-1930" }),
  ).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await dialog.getByRole("button", { name: "Other report reader" }).click();
  await expect(print).toBeDisabled();
  await expect(dialog.getByText(/Previous results/)).toBeVisible();
});

test("a pending question protects previous pages and an example cancels the old answer", async ({
  page,
}) => {
  await holdFirst(page, "/reports/query", {
    matched: true,
    report: other,
    parameters: { year: "1930" },
    result: result("1930"),
    message: "Old answer",
  });
  const { dialog, question, year, run, ask, print } = await openReports(page);
  await page.route("**/api/reports/run", (route) => route.fulfill({ json: result("1929") }));
  await year.fill("1929");
  await run.click();
  await expect(print).toBeEnabled();
  await question.fill("Burials in 1930");
  await expect(dialog.getByText(/Previous results—question changed/)).toBeVisible();
  await ask.click();
  await page.waitForFunction(() => !!window.heldReport);
  await expect(dialog.getByText(/Previous results—refresh in progress/)).toBeVisible();
  await expect(print).toBeDisabled();
  await dialog.getByRole("button", { name: "List burials" }).click();
  await expect(ask).toBeEnabled();
  expect(await page.evaluate(() => window.heldReport.signal?.aborted)).toBe(true);
  await page.evaluate(() => window.heldReport.finish());
  await expect(question).toHaveValue("List burials");
  await expect(year).toHaveValue("1929");
  await expect(dialog.getByText(/Previous results—question changed/)).toBeVisible();
  await expect(dialog).not.toContainText("Old answer");
  await expect(print).toBeDisabled();
});
