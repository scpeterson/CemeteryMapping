import { test, expect, type Page } from "@playwright/test";
import { fixture, cemeteryId, showApplicationActions } from "./fixtures/cemetery";
import { blankSourcePersonRecordForm } from "../src/components/admin/adminWorkflowConfig";

const searches = [
  ["Deeds", "deed-registry-review", "Family names, plot, deed, remarks"],
  ["Readings", "north-hills-ocr-review", "Name, page number, inscription, or OCR text"],
  ["Source People", "source-person-records", "Name, page, source text, or notes"],
  ["Audit", "audit-events", "Email or database user"],
  ["System", "system-events", "Message, detail, path, or actor"],
] as const;

const person = {
  ...blankSourcePersonRecordForm(cemeteryId),
  id: "person-1",
  fullName: "Alice Example",
  rawText: "Alice",
  links: [],
};
const people = { cemeteries: [{ id: cemeteryId, name: "Test Cemetery" }], records: [person] };
const review = { batches: [], selectedBatchId: "", summary: [], entries: [], comparison: null };

declare global {
  interface Window {
    adminQueries: { signal?: AbortSignal | null; resolve: (result: Response) => void }[];
  }
}

async function openAdmin(page: Page, tab: string, endpoint: string) {
  await fixture(page);
  await page.route("**/api/admin/**", (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    let json: unknown = [];
    if (path.endsWith("/cemetery-records")) json = { cemeteries: [], sections: [], lots: [] };
    if (path.endsWith("/access-request-stats"))
      json = { pending: 0, lastHour: 0, limits: { pending: 200, hourly: 100 } };
    if (path.endsWith("/cloudflare-access-sync")) json = { enabled: false };
    if (path.endsWith("retention-policy"))
      json = { retentionDays: 400, minimumProtectedDays: 365, batchSize: 5000, isEnabled: true };
    if (path.endsWith("-review")) json = review;
    if (path.endsWith("/deed-registry-review"))
      json = {
        batches: [
          {
            id: "deed-batch",
            sourceName: "Deed registry",
            worksheetName: "Updated 2022",
            createdAt: "2026-10-15T12:00:00Z",
            entryCount: 1,
          },
        ],
        selectedBatchId: "deed-batch",
        summary: [],
        comparison: null,
        removedOriginalEntries: [],
        entries: [
          {
            id: "deed-entry",
            batchId: "deed-batch",
            sourceRowNumber: 1,
            rowType: "owner_record",
            ownerDisplayName: "A long family name and associated cemetery ownership record",
            deedOnFile: "Yes",
            deedRegisterOnFile: "Yes",
            parsedSectionName: "D",
            parsedSectionAlias: "",
            originalRawLotText: "12",
            originalRawSectionText: "D",
            originalRawRemarks: "",
            rawLotText: "12",
            rawSectionText: "Original Cemetery",
            lastKnownDate: "1944",
            modernSection: "D",
            correctedLotText: "12",
            correctedLastKnownDate: "1944",
            rawRemarks: "Notes",
            correctedRemarks: "Notes",
            parsedLotNumbers: ["12"],
            parsedPlotNumbers: [],
            parsedGraveNumbers: [],
            ownershipScope: "lot",
            parseConfidence: "high",
            parseNotes: [],
            status: "staged",
            allocationCount: 1,
            relatedInvestigationNotes: [],
            comparisonStatus: "matched",
          },
        ],
      };
    if (path.endsWith("/source-person-records"))
      json = url.searchParams.get("q") === "none" ? { ...people, records: [] } : people;
    return route.fulfill({ json });
  });
  // Retain the response even after abort so that late completions are deterministic.
  await page.addInitScript((path) => {
    const original = window.fetch.bind(window);
    window.adminQueries = [];
    const held = new Set<string>();
    window.fetch = (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (url.pathname === path && url.search.includes("pending") && !held.has(url.href)) {
        held.add(url.href);
        return new Promise<Response>((resolve) =>
          window.adminQueries.push({ resolve, signal: init?.signal }),
        );
      }
      return original(input, init);
    };
  }, "/api/admin/" + endpoint);
  await page.goto("/");
  await expect(page.locator(".result-card")).toHaveCount(2);
  await showApplicationActions(page);
  await page.getByRole("button", { name: /^Open administration:/ }).press("Enter");
  const admin = page.getByRole("dialog", { name: "Admin management" });
  const button = (name: string) => admin.getByRole("button", { name, exact: true });
  await button(tab).click();
  const apply = button("Apply filters");
  await expect(apply).toBeEnabled();
  return { admin, button, apply };
}

for (const [tab, endpoint, placeholder] of searches) {
  test(tab + " cancels obsolete searches on filter edits and navigation", async ({ page }) => {
    const { admin, button, apply } = await openAdmin(page, tab, endpoint);
    const input = admin.getByPlaceholder(placeholder);
    async function start(index: number) {
      await input.fill("pending" + index);
      await apply.click();
      await expect.poll(() => page.evaluate(() => window.adminQueries.length)).toBe(index + 1);
    }
    async function aborted(index: number) {
      await expect
        .poll(() => page.evaluate((i) => window.adminQueries[i].signal?.aborted, index))
        .toBe(true);
    }
    async function fail(index: number) {
      await page.evaluate(
        (i) =>
          window.adminQueries[i].resolve(
            Response.json({ error: "Obsolete failure" }, { status: 400 }),
          ),
        index,
      );
    }
    await start(0);
    await input.fill("new");
    await aborted(0);
    await start(1);
    await fail(0);
    await expect(apply).toHaveCount(0);
    await expect(admin.getByText(/Obsolete failure/)).toHaveCount(0);
    await button("Users").click();
    await aborted(1);
    await fail(1);
    await expect(admin.getByText(/Obsolete failure/)).toHaveCount(0);
    await button(tab).click();
    await expect(apply).toBeEnabled();
  });
}

test("Source People keeps the current edit attached to its ID and clears a filtered-out clean record", async ({
  page,
}) => {
  const { admin, button, apply } = await openAdmin(page, "Source People", "source-person-records");
  const name = admin.getByRole("textbox", { name: "Full name", exact: true });
  const input = admin.getByPlaceholder("Name, page, source text, or notes");
  const writes: { method: string; path: string; name: string }[] = [];
  await page.route("**/api/admin/source-person-records**", (route) => {
    const req = route.request();
    if (req.method() === "GET") return route.fallback();
    const body = req.postDataJSON();
    writes.push({ method: req.method(), path: new URL(req.url()).pathname, name: body.fullName });
    return route.fulfill({ json: { ...person, ...body } });
  });
  await button("Edit").click();
  await input.fill("pending");
  await apply.click();
  await expect.poll(() => page.evaluate(() => window.adminQueries.length)).toBe(1);
  await name.fill("Edited Alice");
  await expect.poll(() => page.evaluate(() => window.adminQueries[0].signal?.aborted)).toBe(true);
  await page.evaluate((data) => window.adminQueries[0].resolve(Response.json(data)), {
    ...people,
    records: [],
  });
  await input.fill("none");
  const dialog = page.waitForEvent("dialog");
  const click = apply.click();
  await (await dialog).dismiss();
  await click;
  await expect(name).toHaveValue("Edited Alice");
  await button("Save record").click();
  await expect(admin.getByText("Saved source-only person record for Edited Alice.")).toBeVisible();
  expect(writes).toEqual([
    { method: "PUT", path: "/api/admin/source-person-records/person-1", name: "Edited Alice" },
  ]);
  await apply.click();
  await expect(name).toHaveValue("");
  await expect(button("Save record")).toBeDisabled();
});

test("Clear supersedes a pending system search and a current failure can be retried", async ({
  page,
}) => {
  const { admin, button, apply } = await openAdmin(page, "System", "system-events");
  const input = admin.getByPlaceholder("Message, detail, path, or actor");
  await input.fill("pending");
  await apply.click();
  await expect.poll(() => page.evaluate(() => window.adminQueries.length)).toBe(1);
  await button("Clear").click();
  await expect(input).toHaveValue("");
  await expect(apply).toBeEnabled();
  await expect.poll(() => page.evaluate(() => window.adminQueries[0].signal?.aborted)).toBe(true);
  await page.evaluate(() => window.adminQueries[0].resolve(Response.json([])));
  await input.fill("pending failure");
  await apply.click();
  await expect.poll(() => page.evaluate(() => window.adminQueries.length)).toBe(2);
  await page.evaluate(() =>
    window.adminQueries[1].resolve(
      Response.json({ error: "Current search failed." }, { status: 400 }),
    ),
  );
  await expect(admin.getByText("Current search failed.")).toBeVisible();
  await apply.click();
  await expect(apply).toBeEnabled();
  await expect(admin.getByText("Current search failed.")).toHaveCount(0);
});

test("a pending deed search cannot discard a mapping correction or interrupt its save", async ({
  page,
}) => {
  const { admin, button, apply } = await openAdmin(page, "Deeds", "deed-registry-review");
  const section = admin.getByLabel("ModernSection");
  await admin.getByPlaceholder("Family names, plot, deed, remarks").fill("pending");
  await apply.click();
  await expect.poll(() => page.evaluate(() => window.adminQueries.length)).toBe(1);
  await section.fill("E");
  await expect.poll(() => page.evaluate(() => window.adminQueries[0].signal?.aborted)).toBe(true);
  await page.evaluate((data) => window.adminQueries[0].resolve(Response.json(data)), review);
  await expect(section).toHaveValue("E");
  const saved: unknown[] = [];
  await page.route("**/api/admin/deed-registry-review/deed-entry", (route) => {
    saved.push(route.request().postDataJSON());
    return route.fulfill({ json: { id: "deed-entry" } });
  });
  await button("Save mapping").click();
  await expect(admin.getByText("Mapping saved.")).toBeVisible();
  expect(saved).toEqual([expect.objectContaining({ modernSection: "E" })]);
});
