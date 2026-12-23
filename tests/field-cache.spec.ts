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
