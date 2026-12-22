import { expect, test, type Page } from "@playwright/test";

// Use the actual SDK without a live tenant. Only the fixture's public settings change.
async function configure(page: Page, valid = true) {
  await page.route("**/src/config/environment.ts*", (route) => {
    if (route.request().url().endsWith("?original")) return route.continue();
    return route.fulfill({
      contentType: "text/javascript",
      body: `
      export * from "/src/config/environment.ts?original";
      import {resolveAuth0Config} from "/src/config/auth0.ts";
      export const authConfig=resolveAuth0Config({domain:"tenant.example",clientId:"fixture",audience:"${valid ? "fixture-api" : ""}"},"TEST");
    `,
    });
  });
  await page.route("https://tenant.example/**", (route) => route.abort());
}

test("invalid tenant settings block protected screens but leave field and access requests available", async ({
  page,
}) => {
  await configure(page, false);
  const requests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/api/")) requests.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("settings are incomplete");
  await page.goto("/field/");
  await page.getByRole("button", { name: "Connect for downloads and synchronization" }).click();
  await expect(page.getByRole("alert")).toContainText("settings are incomplete");
  await expect(page.getByRole("button", { name: "Connect to cemetery records" })).toHaveCount(0);
  expect(requests).toEqual([]);
  await page.goto("/request-access");
  await expect(page.getByRole("heading", { name: /request.*access/i }).first()).toBeVisible();
});

test("SDK startup can be retried and rejected redirects show safe guidance", async ({ page }) => {
  await configure(page);
  await page.addInitScript(() =>
    Object.defineProperty(window.crypto, "subtle", { value: undefined, configurable: true }),
  );
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("Unable to start the session");
  await page.evaluate(() => Reflect.deleteProperty(window.crypto, "subtle"));
  await page.getByRole("button", { name: "Try again" }).click();
  const signIn = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(signIn).toBeVisible();
  await page.evaluate(() => {
    window.crypto.getRandomValues = () => {
      throw new Error("private callback details");
    };
  });
  await signIn.click();
  await expect(page.getByRole("alert")).toContainText("Sign-in could not be completed");
  await expect(page.getByRole("alert")).not.toContainText("private callback");
});

test("field initialization and popup failures preserve unlocked work and saved actions", async ({
  page,
}) => {
  await configure(page);
  await page.goto("/field/");
  await page.evaluate(async () => {
    const vault = await import("/src/lib/offlineVault.ts");
    await vault.createOfflineVault(
      {
        format: 1,
        id: crypto.randomUUID(),
        ownerSubject: "test|field",
        cemeteryId: "fixture",
        cemeteryName: "Saved field visit",
        records: [],
        operations: [
          {
            id: "pending-edit",
            cemeteryId: "fixture",
            targetId: "marker",
            kind: "marker",
            payload: { notes: "saved locally" },
            state: "pending",
            attempted: false,
          },
        ],
        photos: [],
        savedAt: new Date().toISOString(),
      },
      "offline passphrase",
    );
  });
  await page.reload();
  await page.getByRole("combobox", { name: "Saved workspace" }).selectOption({ index: 1 });
  await page.getByLabel("Offline passphrase", { exact: true }).fill("offline passphrase");
  await page.getByRole("button", { name: "Unlock saved work" }).click();
  const saved = page.getByText("1 saved action awaiting synchronization.");
  await expect(saved).toBeVisible();
  await page.evaluate(() =>
    Object.defineProperty(window.crypto, "subtle", { value: undefined, configurable: true }),
  );
  await page.getByRole("button", { name: "Connect for downloads and synchronization" }).click();
  await expect(page.getByRole("alert")).toContainText("Saved fieldwork remains on this device");
  await expect(saved).toBeVisible();
  await page.evaluate(() => {
    Reflect.deleteProperty(window.crypto, "subtle");
    window.open = () => null;
  });
  await page.getByRole("button", { name: "Retry sign-in" }).click();
  await page.getByRole("button", { name: "Sign in to synchronize" }).click();
  await expect(page.getByRole("alert")).toContainText("window was blocked");
  await expect(page.getByRole("button", { name: "Synchronize saved work" })).toBeDisabled();
  await expect(saved).toBeVisible();
  const actions = await page.evaluate(async () => {
    const vault = await import("/src/lib/offlineVault.ts");
    const [entry] = await vault.listOfflineVaults();
    return (await vault.unlockOfflineVault(entry.id, "offline passphrase")).document.operations;
  });
  expect(actions).toMatchObject([
    { id: "pending-edit", payload: { notes: "saved locally" }, state: "pending", attempted: false },
  ]);
});

test("redirect uses the configured client, audience, callback and cemetery permissions", async ({
  page,
}) => {
  await configure(page);
  await page.route("https://tenant.example/authorize**", (route) =>
    route.fulfill({ contentType: "text/plain", body: "Mock sign-in" }),
  );
  await page.goto("/");
  const origin = new URL(page.url()).origin;
  const request = page.waitForRequest("https://tenant.example/authorize**");
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  const params = new URL((await request).url()).searchParams;
  expect(params.get("client_id")).toBe("fixture");
  expect(params.get("audience")).toBe("fixture-api");
  expect(params.get("redirect_uri")).toBe(origin);
  expect(params.get("scope")?.split(" ")).toEqual(
    expect.arrayContaining(["read:cemetery", "write:cemetery", "read:deeds", "write:deeds"]),
  );
});
