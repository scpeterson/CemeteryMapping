import test from "node:test";
import assert from "node:assert/strict";
import { createCloudflareAccessClient, loadCloudflareAccessConfig, managedGroupName } from "./cloudflareAccess.mjs";

const config = { enabled: true, accountId: "a".repeat(32), groupId: "11111111-1111-4111-8111-111111111111", token: "private-token", groupName: managedGroupName("test") };
const group = (extra = {}) => ({ id: config.groupId, name: config.groupName, include: [{ email: { email: "old@example.test" } }], exclude: [], require: [], ...extra });
function fake(initial) {
  let current = structuredClone(initial);
  const calls = [];
  return { calls, fetchImpl: async (url, options) => {
    assert.equal(url, `https://api.cloudflare.com/client/v4/accounts/${config.accountId}/access/groups/${config.groupId}`);
    assert.equal(options.redirect, "error"); assert.equal(options.headers.Authorization, "Bearer private-token");
    calls.push(options.method);
    if (options.method === "PUT") current = { ...current, ...JSON.parse(options.body) };
    return new Response(JSON.stringify({ success: true, result: current }));
  } };
}
test("configuration is explicitly enabled and requires complete server credentials", () => {
  assert.equal(loadCloudflareAccessConfig({}, "dev").enabled, false);
  for (const env of [{ CLOUDFLARE_ACCESS_SYNC_ENABLED: "yes" }, { CLOUDFLARE_ACCESS_SYNC_ENABLED: "true" }]) {
    assert.throws(() => loadCloudflareAccessConfig(env, "test"));
  }
  const actual = loadCloudflareAccessConfig({ CLOUDFLARE_ACCESS_SYNC_ENABLED: "true", CLOUDFLARE_ACCESS_ACCOUNT_ID: config.accountId,
    CLOUDFLARE_ACCESS_GROUP_ID: config.groupId, CLOUDFLARE_ACCESS_API_TOKEN: config.token }, "test");
  assert.deepEqual(actual, config);
});
test("approval, email change, deactivation and idempotent replay replace only the managed group", async () => {
  const api = fake(group()); const client = createCloudflareAccessClient(config, api);
  assert.equal(await client.synchronize(["New@Example.test", "new@example.test"]), 1);
  assert.deepEqual(api.calls, ["GET", "PUT", "GET"]);
  await client.synchronize(["new@example.test"]);
  assert.deepEqual(api.calls.slice(3), ["GET", "GET"]);
  await client.synchronize([]);
  await client.synchronize([]);
  await client.synchronize(["reactivated@example.test"]);
  assert.equal(api.calls.filter(x => x === "PUT").length, 3);
});
test("shared/default/complex groups are refused before any write", async () => {
  for (const initial of [group({ name: "Administrators" }), group({ is_default: true }),
    group({ include: [{ everyone: {} }] }), group({ require: [{ email: { email: "admin@example.test" } }] }),
    group({ exclude: [{ email: { email: "admin@example.test" } }] })]) {
    const api = fake(initial);
    await assert.rejects(createCloudflareAccessClient(config, api).synchronize(["new@example.test"]), /dedicated/);
    assert.deepEqual(api.calls, ["GET"]);
  }
});
test("HTTP, transport, invalid JSON and readback failures never disclose upstream secrets", async () => {
  for (const fetchImpl of [async () => { throw new Error(config.token); }, async () => new Response(config.token),
    async () => new Response(JSON.stringify({ success: false, errors: [{ message: config.token }] }), { status: 403 })]) {
    await assert.rejects(createCloudflareAccessClient(config, { fetchImpl }).synchronize([]), error => {
      assert(!error.message.includes(config.token)); return true;
    });
  }
  await assert.rejects(createCloudflareAccessClient(config, { fetchImpl: async () => new Response(JSON.stringify({ success: true, result: group() })) }).synchronize([]), /readback/);
});


test("sync status and retry endpoints require a system administrator", async t => {
  const { createApp } = await import("./index.mjs");
  const app = createApp({ appEnv: "test", auth: { mode: "trusted-header", roleHeader: "x-role", emailHeader: "x-email", subjectHeader: "x-subject", auth0: { management: {} } } }, {
    query: async () => { throw new Error("Disabled sync must not query the database"); },
  });
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api/admin/cloudflare-access-sync`;
  for (const [url, method] of [[base, "GET"], [`${base}/retry`, "POST"]]) {
    assert.equal((await fetch(url, { method })).status, 401);
    for (const role of ["reader", "power-user", "cemetery-admin"]) {
      assert.equal((await fetch(url, { method, headers: { "x-role": role, "x-email": "user@example.test" } })).status, 403);
    }
    const response = await fetch(url, { method, headers: { "x-role": "admin", "x-email": "admin@example.test" } });
    assert.equal(response.status, method === "GET" ? 200 : 202);
    assert.deepEqual(await response.json(), { status: "disabled" });
  }
});
