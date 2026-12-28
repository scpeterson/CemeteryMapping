import { expect, test, type Page } from "@playwright/test";
import { select } from "./fixtures/cemetery";
import { overviewFixture, overviewGrave } from "./fixtures/overview";

function matches(name: string) {
  return {
    available: true,
    results: [{ provider: "geonames", providerId: name, displayName: name }],
  };
}

async function openEditor(page: Page) {
  await overviewFixture(page);
  await page.route("**/api/headstone-lookups*", (route) =>
    route.fulfill({
      json: { verifiedPlaces: [{ id: "existing", label: "Existing place", code: "existing" }] },
    }),
  );
  await page.goto("/");
  await select(page, "A-TEST");
  await page.getByRole("tab", { name: "People and ownership" }).click();
  const edit = page.getByRole("button", { name: "Edit burial Alice Example" });
  await edit.click();
  const form = page.locator(".burial-form");
  function location(name: string) {
    const group = form.getByRole("group", { name: name + " location geographic search" });
    const input = group.getByRole("textbox");
    const find = group.getByRole("button", { name: "Search geographic registry" });
    return {
      group,
      input,
      find,
      choice: form.getByRole("combobox", { name: new RegExp("^" + name + " location") }),
      use: group.getByRole("button", { name: /^Use / }),
      async search(q: string) {
        await input.fill(q);
        await find.click();
      },
    };
  }
  return {
    edit,
    form,
    birth: location("Birth"),
    death: location("Death"),
    save: form.getByRole("button", { name: "Save burial" }),
  };
}

test("edited queries retire results and verification retries without losing selected places", async ({
  page,
}) => {
  const { birth, death } = await openEditor(page);
  await page.route("**/api/places/search?**", (route) =>
    route.fulfill({ json: matches("Pittsburgh") }),
  );
  await page.route("**/api/places/import", (route) =>
    route.fulfill({ status: 400, json: { error: "Verification failed." } }),
  );
  await birth.choice.selectOption("existing");
  await birth.search("Pittsburgh");
  await expect(birth.use).toBeVisible();
  await birth.input.fill("Erie");
  await expect(birth.use).toHaveCount(0);
  await birth.input.fill("Pittsburgh");
  await expect(birth.use).toHaveCount(0);
  await death.search("Pittsburgh");
  await death.use.click();
  const retry = death.group.getByRole("button", { name: "Retry place verification" });
  await expect(retry).toBeVisible();
  await death.input.fill("Erie");
  await expect(retry).toHaveCount(0);
  await expect(death.group.getByRole("alert")).toHaveCount(0);
  await expect(birth.choice).toHaveValue("existing");
});

declare global {
  interface Window {
    placeRequests: {
      key: string;
      signal?: AbortSignal | null;
      resolve: (response: Response) => void;
    }[];
  }
}

// Deliver responses even after cancellation to exercise the draft's stale-response guard.
async function controlPlaces(page: Page) {
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    window.placeRequests = [];
    window.fetch = (input, init) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      if (!url.pathname.startsWith("/api/places/")) return fetch(input, init);
      const key = url.pathname.endsWith("/import")
        ? "verify " + JSON.parse(String(init?.body)).providerId
        : "search " + url.searchParams.get("q");
      return new Promise<Response>((resolve) =>
        window.placeRequests.push({ key, signal: init?.signal, resolve }),
      );
    };
  });
  const expected: string[] = [];
  return async (key: string) => {
    const index = expected.push(key) - 1;
    await expect
      .poll(() => page.evaluate(() => window.placeRequests.map((r) => r.key)))
      .toEqual(expected);
    return {
      async aborted() {
        await expect
          .poll(() => page.evaluate((i) => window.placeRequests[i].signal?.aborted, index))
          .toBe(true);
      },
      async reply(body: unknown, status = 200) {
        await page.evaluate(
          ({ index, body, status }) =>
            window.placeRequests[index].resolve(Response.json(body, { status })),
          { index, body, status },
        );
      },
    };
  };
}

test("a replacement search hides previous matches and ignores late responses and stale errors", async ({
  page,
}) => {
  const request = await controlPlaces(page);
  const { birth } = await openEditor(page);
  await birth.choice.selectOption("existing");
  await birth.search("Erie");
  await (await request("search Erie")).reply(matches("Erie"));
  await expect(birth.use).toHaveText("Use Erie");
  await birth.find.click();
  const slow = await request("search Erie");
  await expect(birth.use).toHaveCount(0);
  await birth.search("Pittsburgh");
  await slow.aborted();
  await (await request("search Pittsburgh")).reply(matches("Pittsburgh"));
  await expect(birth.use).toHaveText("Use Pittsburgh");
  await slow.reply(matches("Erie"));
  await expect(birth.use).toHaveText("Use Pittsburgh");
  await birth.find.click();
  await (await request("search Pittsburgh")).reply({ error: "Search failed." }, 400);
  await expect(birth.group.getByRole("alert")).toContainText("Search failed.");
  await expect(birth.use).toHaveCount(0);
  await birth.input.fill("P");
  await expect(birth.find).toBeDisabled();
  await expect(birth.group.getByRole("alert")).toHaveCount(0);
  await expect(birth.group.getByRole("button", { name: "Retry place search" })).toHaveCount(0);
  await expect(birth.choice).toHaveValue("existing");
});

test("a manual selection supersedes verification and the two locations save independently", async ({
  page,
}) => {
  const request = await controlPlaces(page);
  const { birth, death, save, form } = await openEditor(page);
  const writes: unknown[] = [];
  await page.route("**/api/burials/alice", (route) => {
    writes.push(route.request().postDataJSON());
    return route.fulfill({ json: overviewGrave("A-TEST").burials[0] });
  });
  await birth.search("Erie");
  await (await request("search Erie")).reply(matches("Erie"));
  await birth.use.click();
  const older = await request("verify Erie");
  await expect(save).toBeDisabled();
  await death.search("Pittsburgh");
  await (await request("search Pittsburgh")).reply(matches("Pittsburgh"));
  await death.use.click();
  const current = await request("verify Pittsburgh");
  await birth.choice.selectOption("existing");
  await older.aborted();
  await older.reply({ id: "old", displayName: "Erie" });
  await expect(save).toBeDisabled();
  await form.evaluate((f: HTMLFormElement) => f.requestSubmit());
  await current.reply({ id: "verified", displayName: "Pittsburgh" });
  await expect(death.choice).toHaveValue("verified");
  await expect(birth.choice).toHaveValue("existing");
  await expect(save).toBeEnabled();
  await save.click();
  await expect(form).toHaveCount(0);
  expect(writes).toEqual([
    expect.objectContaining({ birthPlaceId: "existing", deathPlaceId: "verified" }),
  ]);
});

test("closing the burial editor cancels a pending search and verification before reopening", async ({
  page,
}) => {
  const request = await controlPlaces(page);
  const { birth, death, form, edit, save } = await openEditor(page);
  await death.search("Erie");
  await (await request("search Erie")).reply(matches("Erie"));
  await death.use.click();
  const verify = await request("verify Erie");
  await birth.search("Pittsburgh");
  const search = await request("search Pittsburgh");
  await form.getByRole("button", { name: "Cancel", exact: true }).click();
  await verify.aborted();
  await search.aborted();
  await edit.click();
  await verify.reply({ id: "old", displayName: "Erie" });
  await search.reply({ error: "Obsolete failure." }, 400);
  await expect(death.choice).toHaveValue("");
  await expect(birth.group.getByRole("alert")).toHaveCount(0);
  await expect(save).toBeEnabled();
});

test("a confirmed conflict reload discards old results and pending verification", async ({
  page,
}) => {
  const request = await controlPlaces(page);
  const { birth, death, form, save } = await openEditor(page);
  const record = overviewGrave("A-TEST").burials[0];
  await page.route("**/api/burials/alice", (route) =>
    route.request().method() === "GET"
      ? route.fulfill({
          json: { ...record, version: "11", person: { ...record.person, firstName: "Updated" } },
        })
      : route.fulfill({ status: 409, json: { error: "This record changed." } }),
  );
  await save.click();
  const reload = form.getByRole("button", { name: /Reload latest values/ });
  await expect(reload).toBeVisible();
  await birth.search("Erie");
  await (await request("search Erie")).reply(matches("Erie"));
  await expect(birth.use).toBeVisible();
  await death.search("Pittsburgh");
  await (await request("search Pittsburgh")).reply(matches("Pittsburgh"));
  await death.use.click();
  const verify = await request("verify Pittsburgh");
  page.once("dialog", (dialog) => dialog.accept());
  await reload.click();
  await expect(form.getByRole("textbox", { name: "First name", exact: true })).toHaveValue(
    "Updated",
  );
  await verify.aborted();
  await verify.reply({ id: "old", displayName: "Pittsburgh" });
  await expect(birth.use).toHaveCount(0);
  await expect(death.choice).toHaveValue("");
  await expect(save).toBeEnabled();
});
