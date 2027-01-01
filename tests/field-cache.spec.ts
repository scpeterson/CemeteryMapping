import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

test.skip(process.env.FIELD_BUILD !== "1", "Requires the compiled field service worker");

function sha(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

async function prepare(page: Page, count = 1) {
  return page.evaluate(async (count) => {
    const worker = (await navigator.serviceWorker.ready).active!;
    return Promise.all(
      Array.from(
        { length: count },
        () =>
          new Promise<boolean>((resolve) => {
            const channel = new MessageChannel();
            channel.port1.onmessage = (event) => {
              channel.port1.close();
              resolve(event.data.ok);
            };
            worker.postMessage({ type: "prepare-field-shell" }, [channel.port2]);
          }),
      ),
    );
  }, count);
}

async function state(page: Page) {
  return page.evaluate(async () => {
    const pointer = await caches.match("/__field_shell_version", {
      cacheName: "cemetery-field-control",
    });
    return {
      active: await pointer?.text(),
      names: (await caches.keys()).filter((name) => name.startsWith("cemetery-field-shell-")),
    };
  });
}

test("first install limits parallel downloads and ignores abandoned caches", async ({
  page,
  context,
}) => {
  await page.goto("/field/");
  await page.evaluate(async () => {
    const stale = await caches.open("cemetery-field-shell-abandoned");
    await stale.put("/field/", new Response("unfinished"));
  });
  let pending = 0;
  let maximum = 0;
  const gate = Promise.withResolvers<void>();
  await context.route("**/*", async (route) => {
    const request = route.request();
    if (!request.serviceWorker() || !/^\/(field\/|assets\/)/u.test(new URL(request.url()).pathname))
      return route.continue();
    pending++;
    maximum = Math.max(maximum, pending);
    try {
      await gate.promise;
      await route.continue();
    } finally {
      pending--;
    }
  });
  const install = page.evaluate(async () => {
    await navigator.serviceWorker.register("/field-sw.js", { scope: "/field" });
    await navigator.serviceWorker.ready;
  });
  try {
    // Browser scheduling may expose fewer concurrent requests than the worker limit.
    await expect.poll(() => pending).toBeGreaterThan(1);
  } finally {
    gate.resolve();
  }
  await install;
  expect(maximum).toBeLessThanOrEqual(4);
  const ready = await state(page);
  expect(ready.names).toEqual([ready.active]);
  expect(ready.active).not.toBe("cemetery-field-shell-abandoned");
});

test("field updates share downloads, reject broken builds and retain a working generation", async ({
  page,
  context,
  request,
}) => {
  const manifest = (await (await request.get("/field-assets.json")).json()) as {
    files: string[];
    hashes: Record<string, string>;
  };
  const html = await (await request.get("/field/")).text();
  await page.goto("/field/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/field-sw.js", { scope: "/field" });
    await navigator.serviceWorker.ready;
  });
  const first = await state(page);
  expect(first.names).toEqual([first.active]);
  const changed = "/assets/new-field-version.js";
  const body = "export const version = 2;";
  const nextHtml = html.replace(
    "<title>Cemetery Mapping</title>",
    "<title>Updated field page</title>",
  );
  const hashes = { ...manifest.hashes, "/field/": sha(nextHtml), [changed]: sha(body) };
  const update = {
    files: [...manifest.files, changed],
    hashes,
    revision: sha(JSON.stringify(hashes)).slice(0, 16),
  };
  let mode = "interrupted";
  let lists = 0;
  const downloads: string[] = [];
  await context.route("**/*", async (route) => {
    if (!route.request().serviceWorker()) return route.continue();
    const path = new URL(route.request().url()).pathname;
    if (path === "/field-assets.json") {
      lists++;
      if (mode === "unsafe") return route.fulfill({ json: { ...update, files: ["/api/me"] } });
      if (mode === "incomplete")
        return route.fulfill({ json: { ...update, files: manifest.files } });
      return route.fulfill({ json: update });
    }
    downloads.push(path);
    if (path === "/field/") return route.fulfill({ contentType: "text/html", body: nextHtml });
    if (path === changed) {
      if (mode === "interrupted") return route.abort();
      return route.fulfill({
        contentType: mode === "wrong type" ? "text/html" : "text/javascript",
        body: mode === "corrupt" ? "broken" : body,
      });
    }
    return route.continue();
  });
  for (mode of ["unsafe", "incomplete"]) {
    expect(await prepare(page)).toEqual([false]);
    expect(downloads).toEqual([]);
  }
  for (mode of ["interrupted", "wrong type", "corrupt"]) {
    expect(await prepare(page)).toEqual([false]);
    expect(await state(page)).toEqual(first);
  }
  mode = "valid";
  lists = 0;
  downloads.length = 0;
  expect(await prepare(page, 3)).toEqual([true, true, true]);
  expect(lists).toBe(1);
  expect(downloads.sort()).toEqual([changed, "/field/"]);
  const second = await state(page);
  expect(second.active).not.toBe(first.active);
  expect(second.names).toEqual([first.active, second.active]);

  downloads.length = 0;
  await page.evaluate(async (name) => {
    await (await caches.open(name)).delete("/assets/new-field-version.js");
  }, second.active!);
  expect(await prepare(page)).toEqual([true]);
  expect(downloads).toEqual([changed]);
  await context.unrouteAll({ behavior: "wait" });
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveTitle("Updated field page");
  await expect(page.getByRole("heading", { name: "Field collection", exact: true })).toBeVisible();
  await page.evaluate(async (name) => {
    await (await caches.open(name)).delete("/assets/new-field-version.js");
  }, second.active!);
  await page.reload();
  await expect(page).toHaveTitle("Cemetery Mapping");
  await expect(page.getByRole("heading", { name: "Field collection", exact: true })).toBeVisible();
});

async function prepareNavigation(page: Page) {
  await page.goto("/field/");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/field-sw.js", { scope: "/field" });
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  return page.getByRole("heading", { name: "Field collection", exact: true });
}

test("stalled field navigation opens the prepared page and the next load uses the network", async ({
  page,
  context,
}) => {
  const heading = await prepareNavigation(page);
  const release = Promise.withResolvers<void>();
  let stalled = false;
  await context.route("**/field/", async (route) => {
    if (!route.request().serviceWorker()) return route.continue();
    stalled = true;
    await release.promise;
    await route.abort();
  });
  try {
    const response = await page.reload({ timeout: 12000 });
    expect(stalled).toBe(true);
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(heading).toBeVisible();
    await expect(page.getByRole("heading", { name: "Open saved device work" })).toBeVisible();
  } finally {
    release.resolve();
    await context.unrouteAll({ behavior: "wait" });
  }
  await context.route("**/field/", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Live field page</h1>" }),
  );
  await page.reload();
  await expect(page.getByRole("heading", { name: "Live field page" })).toBeVisible();
});

test("temporary field failures use the shell without masking sign-in, access or other client errors", async ({
  page,
  context,
}) => {
  const heading = await prepareNavigation(page);
  const before = await state(page);
  let status = 503;
  await context.route(/\/field\/?$/, (route) =>
    route.fulfill({
      status,
      contentType: "text/html",
      body: `<h1>Server response ${status}</h1>`,
      headers: status === 302 ? { Location: "/sign-in" } : {},
    }),
  );
  await context.route("**/sign-in", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Sign in</h1>" }),
  );
  for (status of [503, 408, 500, 502, 504]) {
    const response = await page.goto(status === 408 ? "/field" : "/field/");
    expect(response?.status()).toBe(200);
    await expect(heading).toBeVisible();
  }
  for (status of [401, 403, 404, 429]) {
    const response = await page.goto("/field/");
    expect(response?.status()).toBe(status);
    await expect(page.getByText(`Server response ${status}`)).toBeVisible();
  }
  status = 302;
  await page.goto("/field/");
  await expect(page).toHaveURL(/\/sign-in$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  expect(await state(page)).toEqual(before);
});

test("an incomplete field cache preserves the server failure instead of serving a broken page", async ({
  page,
  context,
}) => {
  await prepareNavigation(page);
  const { active } = await state(page);
  await page.evaluate(async (name) => {
    const cache = await caches.open(name!);
    const file = (await cache.keys()).find((request) =>
      new URL(request.url).pathname.startsWith("/assets/"),
    );
    if (!file || !(await cache.delete(file))) throw new Error("Missing field fixture asset");
  }, active);
  await context.route("**/field/", (route) =>
    route.fulfill({ status: 503, contentType: "text/html", body: "<h1>Service unavailable</h1>" }),
  );
  const response = await page.reload();
  expect(response?.status()).toBe(503);
  await expect(page.getByRole("heading", { name: "Service unavailable" })).toBeVisible();
});

test("a field response that stalls after headers cannot leave a partial document", async ({
  page,
  context,
}) => {
  const heading = await prepareNavigation(page);
  const worker = context
    .serviceWorkers()
    .find((worker) => new URL(worker.url()).pathname === "/field-sw.js");
  if (!worker) throw new Error("Missing field service worker");
  // Route fulfillment sends a complete body. Simulate a connection that sends
  // the first bytes of HTML and stays open until the worker cancels the read.
  await worker.evaluate(() => {
    const original = globalThis.fetch.bind(globalThis);
    globalThis.fetch = (input, init) => {
      if (!(input instanceof Request) || new URL(input.url).pathname !== "/field/")
        return original(input, init);
      globalThis.fetch = original;
      const body = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode("<title>Partial page</title>"));
          init?.signal?.addEventListener(
            "abort",
            () => {
              performance.mark("field-read-aborted");
              controller.error(init.signal?.reason);
            },
            { once: true },
          );
        },
      });
      return Promise.resolve(
        new Response(body, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
      );
    };
  });
  await page.reload({ timeout: 12000 });
  expect(
    await worker.evaluate(() => performance.getEntriesByName("field-read-aborted").length),
  ).toBe(1);
  await expect(heading).toBeVisible();
  await expect(page).toHaveTitle("Cemetery Mapping");
});

test("a dropped navigation recovers without substituting the shell for data or photos", async ({
  page,
  context,
}) => {
  const heading = await prepareNavigation(page);
  await context.route("**/field/", (route) =>
    route.request().serviceWorker()
      ? route.abort("connectionreset")
      : route.fulfill({ status: 503, body: "Unavailable" }),
  );
  await page.reload();
  await expect(heading).toBeVisible();
  await context.route("**/api/me", (route) => route.fulfill({ status: 401, body: "Sign in" }));
  await context.route("**/media/field.jpg", (route) =>
    route.fulfill({ status: 503, body: "Unavailable" }),
  );
  const responses = await page.evaluate(async () => {
    const results = [];
    for (const path of ["/api/me", "/media/field.jpg", "/field/"]) {
      const response = await fetch(path);
      results.push([response.status, await response.text(), Boolean(await caches.match(path))]);
    }
    return results;
  });
  expect(responses).toEqual([
    [401, "Sign in", false],
    [503, "Unavailable", false],
    [503, "Unavailable", true],
  ]);
});
