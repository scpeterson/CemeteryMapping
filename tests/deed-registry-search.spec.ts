import { expect, test, type Page } from "@playwright/test";
import { fixture, select } from "./fixtures/cemetery";
import type { DeedRegistrySuggestion } from "../src/types";

declare global {
  interface Window {
    registryRequests: {
      query: string | null;
      signal?: AbortSignal | null;
      finish: (response: Response) => void;
    }[];
  }
}

function match(name: string): DeedRegistrySuggestion {
  return {
    id: name,
    ownerDisplayName: name,
    address: "Imported street",
    city: "Pittsburgh",
    state: "PA",
    effectiveDate: "2017-05-03",
    deedOnFile: true,
    deedRegisterOnFile: true,
    modernSection: "A",
    lotText: "1",
    documentReference: "Reference " + name,
    notes: "Notes " + name,
  };
}

async function openDeed(page: Page) {
  await fixture(page);
  // Observe cancellation but deliberately let obsolete responses reach the client.
  await page.addInitScript(() => {
    window.registryRequests = [];
    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (!url.pathname.endsWith("/deed-registry-suggestions")) return originalFetch(input, init);
      return new Promise<Response>((finish) => {
        window.registryRequests.push({
          query: url.searchParams.get("q"),
          signal: init?.signal,
          finish,
        });
      });
    };
  });
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership", exact: true }).click();
  const open = page.getByRole("button", { name: "Record deed or transfer", exact: true });
  await open.click();
  const form = page.getByRole("form", { name: "Record ownership", exact: true });
  const find = form.getByRole("button", { name: "Find imported record" });
  const queries: string[] = [];
  return {
    open,
    form,
    find,
    first: form.getByRole("textbox", { name: "First name", exact: true }).first(),
    reference: form.getByRole("textbox", { name: "Document reference", exact: true }),
    apply: form.getByRole("button", { name: "Use this record" }),
    async search(query: string) {
      await find.click();
      queries.push(query);
      await expect
        .poll(() => page.evaluate(() => window.registryRequests.map((request) => request.query)))
        .toEqual(queries);
    },
    async aborted(index: number) {
      await expect
        .poll(() => page.evaluate((i) => window.registryRequests[i].signal?.aborted, index))
        .toBe(true);
    },
    async respond(index: number, body: DeedRegistrySuggestion[] | { error: string }) {
      await page.evaluate(
        ({ index, body }) => {
          window.registryRequests[index].finish(
            Response.json(body, { status: Array.isArray(body) ? 200 : 400 }),
          );
        },
        { index, body },
      );
    },
  };
}

test("only the latest owner search can populate the deed draft", async ({ page }) => {
  const { form, first, search, respond, aborted, apply, reference } = await openDeed(page);
  const address = form.getByRole("textbox", { name: "Street address", exact: true });
  await first.fill("Alice");
  await search("Alice");
  await first.fill("Bob");
  await aborted(0);
  await search("Bob");
  await address.fill("Manual street");
  await respond(1, [match("Bob")]);
  await expect(apply).toBeVisible();
  await respond(0, [match("Alice")]);
  await expect(form.getByText("Bob", { exact: true })).toBeVisible();
  await expect(apply).toHaveCount(1);
  await apply.click();
  await expect(reference).toHaveValue("Reference Bob");
  await expect(address).toHaveValue("Manual street");
  await expect(apply).toHaveCount(0);
});

test("owner changes and repeated searches retire completed matches and preserve the draft on failure", async ({
  page,
}) => {
  const { form, first, search, respond, apply, reference } = await openDeed(page);
  await first.fill("Jane");
  await reference.fill("Draft");
  await search("Jane");
  await respond(0, [match("Jane")]);
  await expect(apply).toBeVisible();
  await form.getByRole("button", { name: "Add another person" }).click();
  await expect(apply).toHaveCount(0);
  await form.getByRole("button", { name: "Remove", exact: true }).last().click();
  await expect(apply).toHaveCount(0);
  await search("Jane");
  await respond(1, [match("Jane")]);
  await expect(apply).toBeVisible();
  await search("Jane");
  await expect(apply).toHaveCount(0);
  await respond(2, { error: "Registry unavailable." });
  await expect(form.getByRole("alert")).toContainText("Registry unavailable.");
  await expect(reference).toHaveValue("Draft");
  await first.fill("Mary");
  await expect(form.getByRole("alert")).toHaveCount(0);
  await search("Mary");
  await respond(3, []);
  const empty = form.getByText("No imported owner matched those names.");
  await expect(empty).toBeVisible();
  await first.fill("Jane");
  await expect(empty).toHaveCount(0);
  await expect(apply).toHaveCount(0);
});

test("switching events and canceling the form abort lookups even when the same name returns", async ({
  page,
}) => {
  const { open, form, first, search, respond, aborted, apply, find } = await openDeed(page);
  await first.fill("Jane");
  await search("Jane");
  const event = form.getByRole("combobox", { name: "Event", exact: true });
  await event.selectOption("sale");
  await aborted(0);
  await event.selectOption("deed");
  await search("Jane");
  await respond(0, { error: "Old search failed." });
  await expect(form.getByRole("button", { name: "Searching..." })).toBeDisabled();
  page.once("dialog", (dialog) => dialog.accept());
  await form.getByRole("button", { name: "Cancel", exact: true }).click();
  await aborted(1);
  await open.click();
  await first.fill("Jane");
  await respond(1, [match("Jane")]);
  await expect(find).toBeEnabled();
  await expect(apply).toHaveCount(0);
  await expect(form.getByRole("alert")).toHaveCount(0);
});

test("a failed registry search and retry leave the ownership save error intact", async ({
  page,
}) => {
  const { form, first, search, respond, apply } = await openDeed(page);
  await page.route("**/grave-spaces/A-TEST/ownership-events", (route) =>
    route.fulfill({ status: 409, json: { error: "Ownership changed." } }),
  );
  await first.fill("Jane");
  await form.getByRole("button", { name: "Record ownership", exact: true }).click();
  const saveError = form.getByRole("alert").filter({ hasText: "Ownership changed." });
  await expect(saveError).toBeVisible();
  await search("Jane");
  await respond(0, { error: "Registry unavailable." });
  await expect(form.getByRole("alert")).toHaveCount(2);
  await search("Jane");
  await respond(1, [match("Jane")]);
  await apply.click();
  await expect(form.getByRole("alert")).toHaveCount(1);
  await expect(saveError).toBeVisible();
});
