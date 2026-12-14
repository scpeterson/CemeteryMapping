import { expect, test } from "@playwright/test";
import { fixture } from "./fixtures/cemetery";

test("frontend enforces resource and framing protections", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(headers["content-security-policy-report-only"]).toBeUndefined();
  expect(headers["x-frame-options"]).toBe("SAMEORIGIN");
  expect(headers["content-security-policy"]).toContain("worker-src 'self' blob:");
  expect(headers["permissions-policy"]).toContain("geolocation=(self)");
  expect(headers["strict-transport-security"]).toBeUndefined();
});

test("same-origin frames work and resource CSP blocks unlisted scripts", async ({ page }) => {
  await fixture(page);
  await page.goto("/tests/auth.html");
  await expect(page.getByRole("banner")).toBeVisible();
  await page.route("https://csp-probe.example.test/probe.js", route => route.fulfill({ contentType: "application/javascript", body: "document.documentElement.dataset.cspProbe = 'loaded'" }));
  await page.evaluate(() => {
    document.addEventListener("securitypolicyviolation", event => {
      if (event.disposition === "enforce" && event.blockedURI.startsWith("https://csp-probe.example.test")) document.documentElement.dataset.cspReport = "observed";
    });
    const script = document.createElement("script");
    script.src = "https://csp-probe.example.test/probe.js";
    document.head.append(script);
    const iframe = document.createElement("iframe");
    iframe.title = "Same-origin preview";
    iframe.src = "/tests/auth.html";
    document.body.append(iframe);
  });
  await expect(page.locator("html")).not.toHaveAttribute("data-csp-probe", "loaded");
  await expect(page.locator("html")).toHaveAttribute("data-csp-report", "observed");
  await expect(page.frameLocator('iframe[title="Same-origin preview"]').getByRole("banner")).toBeVisible();
});

test("cross-origin framing is blocked by the actual response policy", async ({ page, baseURL }) => {
  await fixture(page);
  const child = new URL("/tests/auth.html", baseURL).href;
  const parent = new URL("/__security_frame_parent", baseURL);
  parent.hostname = "localhost";
  await page.route("**/__security_frame_parent", route => route.fulfill({ contentType: "text/html", body: `<iframe title="Cross-origin frame" src="${child}"></iframe>` }));
  const attempted = page.waitForRequest(child);
  await page.goto(parent.href, { waitUntil: "networkidle" });
  await attempted;
  await expect(page.frameLocator('iframe[title="Cross-origin frame"]').getByRole("banner")).toHaveCount(0);
});
