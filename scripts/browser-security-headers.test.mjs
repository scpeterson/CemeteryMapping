import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { browserSecurityHeaders } from "../shared/browserSecurityHeaders.mjs";

test("nginx and local policies share protections while HSTS stays hosted-only", () => {
  const local = browserSecurityHeaders({ auth0Domain: "nhcemeteries-test.us.auth0.com" });
  assert.equal(local["Strict-Transport-Security"], undefined);
  assert.equal(local["X-Frame-Options"], "SAMEORIGIN");
  assert.equal(local["Content-Security-Policy"], "frame-ancestors 'self'; base-uri 'self'");
  assert.match(local["Permissions-Policy"], /camera=\(self\), geolocation=\(self\)/u);
  const hosted = browserSecurityHeaders({ auth0Domain: "nhcemeteries-test.us.auth0.com", httpsOnly: true });
  assert.equal(hosted["Strict-Transport-Security"], "max-age=300");
  const config = readFileSync(new URL("../deploy/test/nginx.conf", import.meta.url), "utf8");
  for (const [name, value] of Object.entries(hosted)) assert.ok(config.includes(`add_header ${name} "${value}" always;`), `${name} must also cover errors and protected responses`);
});

test("report-only policy supports identity, maps, PDF previews and offline workers without broad script permissions", () => {
  const policy = browserSecurityHeaders({ auth0Domain: "tenant.example.com" })["Content-Security-Policy-Report-Only"];
  assert.ok(policy.includes("https://tenant.example.com"));
  assert.ok(policy.includes("https://challenges.cloudflare.com"));
  assert.ok(policy.includes("frame-src 'self' blob:"));
  assert.ok(policy.includes("worker-src 'self' blob:"));
  assert.ok(policy.includes("https://imagery.pasda.psu.edu"));
  const script = policy.split("; ").find(part => part.startsWith("script-src"));
  assert.ok(!script.includes("'unsafe-inline'") && !script.includes("'unsafe-eval'") && !script.includes("*"));
  assert.ok(browserSecurityHeaders({ development: true })["Content-Security-Policy-Report-Only"].includes("ws:"));
});

test("configured identity hosts cannot inject or widen headers", () => {
  for (const auth0Domain of ["https://tenant.example.com", "tenant.example.com/path", "*.example.com", "tenant.example.com; script-src *", "tenant.example.com\r\nX-Injected: yes"]) {
    assert.throws(() => browserSecurityHeaders({ auth0Domain }), /bare Auth0 hostname/u);
  }
});
