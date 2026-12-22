import assert from "node:assert/strict";
import test from "node:test";
import { resolveAuth0Config } from "../src/config/auth0.ts";
import { signInMessage } from "../src/auth/authMessages.ts";

const tenant = {
  domain: "login.cemetery.example",
  clientId: "test-client",
  audience: "https://example.test/api",
};

test("complete tenant settings use the existing scope or the configured override", () => {
  assert.deepEqual(resolveAuth0Config(tenant, "PROD"), {
    ...tenant,
    mode: "auth0",
    scope: "read:cemetery write:cemetery read:deeds write:deeds",
  });
  assert.equal(
    resolveAuth0Config({ ...tenant, scope: "read:cemetery" }, "TEST").scope,
    "read:cemetery",
  );
});

test("credential-free local development and explicit browser fixtures stay available", () => {
  for (const environment of ["DEV", "TEST"]) {
    assert.equal(resolveAuth0Config({}, environment).mode, "disabled");
    assert.equal(resolveAuth0Config({ ...tenant, mode: "disabled" }, environment).mode, "disabled");
  }
  for (const environment of ["STAGE", "PROD"])
    assert.equal(resolveAuth0Config({}, environment).mode, "invalid");
});

test("partial, malformed or explicitly required settings never bypass sign-in", () => {
  for (const settings of [
    { mode: "auth0" },
    { ...tenant, mode: "typo" },
    { ...tenant, clientId: "  " },
    { ...tenant, audience: undefined },
    { ...tenant, domain: undefined },
  ]) {
    assert.equal(resolveAuth0Config(settings, "DEV").mode, "invalid");
  }
  for (const domain of [
    "",
    "login",
    "https://tenant.example",
    "tenant.example/path",
    "-tenant.example",
    "tenant-.example",
    "tenant..example",
    "tenant.example:443",
    "*.example",
    "a".repeat(64) + ".example",
  ]) {
    assert.equal(resolveAuth0Config({ ...tenant, domain }, "TEST").mode, "invalid", domain);
  }
});

test("sign-in guidance uses stable codes without exposing SDK diagnostics", () => {
  for (const [error, message] of [
    ["access_denied", /approved account/],
    ["network_error", /connection/],
    ["timeout", /connection/],
    ["cancelled", /closed/],
    ["popup_open", /blocked/],
    ["unknown", /Try again/],
  ]) {
    const result = signInMessage({ error, message: "private callback details" });
    assert.match(result, message);
    assert.doesNotMatch(result, /private callback/);
  }
});
