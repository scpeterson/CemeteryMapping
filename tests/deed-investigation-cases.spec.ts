import { expect, test, type Page } from "@playwright/test";
import { blankDeedActionForm, blankDeedCaseForm } from "../src/components/AdminPanelDeedConfig";
import { cemeteryId, fixture, showApplicationActions } from "./fixtures/cemetery";

function investigation(id: string, subjectName: string) {
  return {
    ...blankDeedCaseForm(),
    id,
    cemeteryId,
    caseNumber: "DI-" + id,
    subjectName,
    findings: "Findings " + id,
    linkedEntries: [],
    linkedEntryCount: 0,
    recommendedActions: [
      { ...blankDeedActionForm(), id: "action-" + id, subjectName: "Person " + id },
    ],
  };
}
const alice = investigation("A", "Alice"),
  bob = investigation("B", "Bob");
const endpoint = "/api/admin/deed-investigation-cases";

async function openCases(page: Page) {
  await fixture(page);
  await page.route("**/api/admin/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const json = path.endsWith("/cemetery-records")
      ? { cemeteries: [], sections: [], lots: [] }
      : path.endsWith("/access-request-stats")
        ? { pending: 0, lastHour: 0, limits: { pending: 200, hourly: 100 } }
        : path.endsWith("/cloudflare-access-sync")
          ? { enabled: false }
          : [];
    return route.fulfill({ json });
  });
  const writes: { path: string; method: string; body: Record<string, unknown> }[] = [];
  await page.route("**/api/admin/deed-registry-review**", (route) =>
    route.fulfill({
      json: { batches: [], selectedBatchId: "", summary: [], comparison: null, entries: [] },
    }),
  );
  await page.route("**" + endpoint + "**", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() !== "GET") {
      const body = request.postDataJSON();
      writes.push({ path: url.pathname, method: request.method(), body });
      return route.fulfill({
        json: url.pathname.endsWith("/actions") ? { ...body, id: "added" } : { ...bob, ...body },
      });
    }
    const q = url.searchParams.get("q");
    if (q === "error")
      return route.fulfill({ status: 400, json: { error: "Case search failed." } });
    return route.fulfill({ json: q === "none" ? [] : q === "Bob" ? [bob] : [alice, bob] });
  });
  await page.goto("/");
  await showApplicationActions(page);
  await page.getByRole("button", { name: /^Open administration:/ }).click();
  const admin = page.getByRole("dialog", { name: "Admin management" });
  await admin.getByRole("button", { name: "Deeds", exact: true }).click();
  const button = (name: string) => admin.getByRole("button", { name, exact: true });
  const field = (name: string) => admin.getByRole("textbox", { name, exact: true });
  const subject = field("Subject"),
    person = field("Person"),
    number = field("Case number");
  await expect(subject).toHaveValue("Alice");
  async function search(q: string) {
    await field("Case search").fill(q);
    await button("Find cases").click();
  }
  return { admin, subject, number, person, search, writes, button };
}

test("filtering changes both editors and saves only the matching case and action", async ({
  page,
}) => {
  const { admin, subject, person, number, search, writes, button } = await openCases(page);
  await admin.getByRole("button", { name: /^Person A/ }).click();
  await expect(person).toHaveValue("Person A");
  await search("Bob");
  await expect(number).toHaveValue("DI-B");
  await expect(subject).toHaveValue("Bob");
  await expect(person).toHaveValue("");
  await subject.fill("Bob edited");
  await button("Save case").click();
  await expect(admin.getByText("Saved deed investigation case DI-B.")).toBeVisible();
  await person.fill("New person");
  await button("Add action").click();
  await expect(button("Save action")).toBeVisible();
  expect(writes).toEqual([
    {
      method: "PUT",
      path: endpoint + "/B",
      body: expect.objectContaining({
        subjectName: "Bob edited",
        caseNumber: "DI-B",
        findings: "Findings B",
      }),
    },
    {
      method: "POST",
      path: endpoint + "/B/actions",
      body: expect.objectContaining({ subjectName: "New person" }),
    },
  ]);
});

test("failed and declined searches preserve drafts, while accepted empty results reset both forms", async ({
  page,
}) => {
  const { admin, subject, number, person, search, button, writes } = await openCases(page);
  await subject.fill("Draft subject");
  await search("error");
  await expect(admin.getByText("Case search failed.")).toBeVisible();
  await expect(subject).toHaveValue("Draft subject");
  const prompts: string[] = [];
  page.on("dialog", async (dialog) => {
    prompts.push(dialog.message());
    if (prompts.length === 3) await dialog.accept();
    else await dialog.dismiss();
  });
  await search("Bob");
  await expect.poll(() => prompts.length).toBe(1);
  await expect(subject).toHaveValue("Draft subject");
  await subject.fill("Alice");
  await person.fill("Draft action");
  await admin.getByRole("button", { name: /^DI-B/ }).click();
  await expect.poll(() => prompts.length).toBe(2);
  await expect(number).toHaveValue("DI-A");
  await expect(person).toHaveValue("Draft action");
  await search("none");
  await expect(button("Create case")).toBeDisabled();
  await expect(subject).toHaveValue("");
  await expect(person).toHaveValue("");
  await expect(button("Add action")).toBeDisabled();
  expect(prompts).toHaveLength(3);
  expect(writes).toEqual([]);
});

test("an obsolete response cannot replace a manual selection, an edit or a new case", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (
        !url.pathname.endsWith("/deed-investigation-cases") ||
        url.searchParams.get("q") !== "slow"
      )
        return original(input, init);
      return new Promise<Response>((resolve) => {
        const signal = init?.signal;
        document.addEventListener(
          "release-case",
          () => {
            document.documentElement.dataset.caseAborted = String(signal?.aborted);
            resolve(Response.json([]));
          },
          { once: true },
        );
        document.documentElement.dataset.caseAborted = "pending";
      });
    };
  });
  const { admin, subject, number, search, button } = await openCases(page);
  const root = page.locator("html");
  async function start() {
    await search("slow");
    await expect(root).toHaveAttribute("data-case-aborted", "pending");
  }
  async function release() {
    await page.evaluate(() => {
      document.dispatchEvent(new Event("release-case"));
    });
    await expect(root).toHaveAttribute("data-case-aborted", "true");
    await expect(button("Find cases")).toBeEnabled();
  }
  await start();
  await admin.getByRole("button", { name: /^DI-B/ }).click();
  await release();
  await expect(subject).toHaveValue("Bob");
  await start();
  await subject.fill("Updated Bob");
  await release();
  await expect(subject).toHaveValue("Updated Bob");
  await expect(number).toHaveValue("DI-B");
  await subject.fill("Bob");
  await start();
  await button("New case").click();
  await release();
  await expect(button("Create case")).toBeDisabled();
  await expect(subject).toHaveValue("");
});

test("refresh keeps a matching selection and prevents switching cases mid-save", async ({
  page,
}) => {
  const { admin, subject, number, search, button } = await openCases(page);
  await admin.getByRole("button", { name: /^DI-B/ }).click();
  await admin.getByRole("button", { name: /^Person B/ }).click();
  await search("all");
  await expect(button("Find cases")).toBeEnabled();
  await expect(number).toHaveValue("DI-B");
  await expect(admin.getByRole("textbox", { name: "Person", exact: true })).toHaveValue("Person B");
  const pending = Promise.withResolvers<void>();
  const started = Promise.withResolvers<void>();
  await page.route("**" + endpoint + "/B", async (route) => {
    started.resolve();
    await pending.promise;
    await route.fulfill({ json: { ...bob, subjectName: "Saved Bob" } });
  });
  await subject.fill("Saved Bob");
  await button("Save case").click();
  try {
    await started.promise;
    await expect(admin.locator(".deed-case-workbench")).toHaveJSProperty("inert", true);
  } finally {
    pending.resolve();
  }
  await expect(button("Save case")).toBeEnabled();
  await expect(subject).toHaveValue("Saved Bob");
  await expect(number).toHaveValue("DI-B");
});
