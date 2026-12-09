import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import pg from "pg";
import express from "express";
import { requireRole } from "../server/auth.mjs";
import { loadApiConfig } from "../server/config.mjs";
import { createUser, updateUser } from "../server/adminRepository.mjs";
import { submitAccessRequest } from "../server/accessRequestRepository.mjs";
import { createCloudflareAccessClient, managedGroupName } from "../server/cloudflareAccess.mjs";
import { getCloudflareAccessSyncStatus, retryCloudflareAccessSync, runCloudflareAccessSync } from "../server/cloudflareAccessSync.mjs";

const config = { enabled: true, accountId: "a".repeat(32), groupId: randomUUID(), token: "fixture-only", groupName: managedGroupName("test") };
test("approved users synchronize after commit; deactivation, email changes, outages, retries and audit results are durable", async () => {
  const api = loadApiConfig(); assert.equal(api.appEnv, "test");
  const pool = new pg.Pool(api.database), db = await pool.connect();
  const nested = { query: (...args) => db.query(...args), connect: async () => ({ release() {}, query: (sql, values) => db.query(
    sql === "BEGIN" ? "SAVEPOINT sync_write" : sql === "COMMIT" ? "RELEASE SAVEPOINT sync_write" : sql === "ROLLBACK" ? "ROLLBACK TO SAVEPOINT sync_write" : sql, values) }) };
  let group = { id: config.groupId, name: config.groupName, include: [], exclude: [], require: [] };
  let fail = false, writes = 0;
  const external = createCloudflareAccessClient(config, { fetchImpl: async (_url, options) => {
    if (fail) return new Response(JSON.stringify({ success: false }), { status: 503 });
    if (options.method === "PUT") { writes++; group = { ...group, ...JSON.parse(options.body) }; }
    return new Response(JSON.stringify({ success: true, result: group }));
  } });
  const run = () => runCloudflareAccessSync(nested, config, { client: external });
  const includes = email => group.include.some(rule => rule.email?.email === email);
  const email = `cloudflare-${randomUUID()}@example.test`;
  try {
    await db.query("BEGIN");
    await submitAccessRequest(db, { email, displayName: "Sync fixture", cemeteryInterest: "Test", reason: "Verify approval" });
    const { rows: [request] } = await db.query("SELECT id FROM access_requests WHERE email=$1", [email]);
    await retryCloudflareAccessSync(nested, config, { email: "admin@example.test", role: "admin" });
    await run(); assert(!includes(email));
    const input = { externalSubject: `fixture|${randomUUID()}`, email, displayName: "Sync fixture", role: "admin", isActive: true,
      assignedCemeteryIds: [], accessRequestId: request.id };
    await assert.rejects(createUser(nested, { ...input, email: "mismatched@example.test" }));
    assert(!includes(email));
    const revisionBefore = (await db.query("SELECT revision FROM cloudflare_access_sync WHERE id=1")).rows[0].revision;
    await assert.rejects(createUser(nested, { ...input, assignedCemeteryIds: [randomUUID()] }));
    assert.equal((await db.query("SELECT revision FROM cloudflare_access_sync WHERE id=1")).rows[0].revision, revisionBefore);
    assert.equal((await db.query("SELECT status FROM access_requests WHERE id=$1", [request.id])).rows[0].status, "pending");
    let saved = await createUser(nested, input);
    const app = express();
    const auth = { mode: "auth0", auth0Validator: (request, _response, next) => {
      request.auth = { payload: { sub: input.externalSubject } }; next();
    } };
    app.get("/protected", requireRole(auth, nested, "reader"), (_request, response) => response.json({ ok: true }));
    const server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const protectedRequest = () => fetch(`http://127.0.0.1:${server.address().port}/protected`);
    try {
    assert.equal((await protectedRequest()).status, 200);
    assert.equal((await db.query("SELECT status FROM access_requests WHERE id=$1", [request.id])).rows[0].status, "approved");
    assert.equal((await getCloudflareAccessSyncStatus(nested, config)).status, "pending");
    assert(!includes(email)); // Approval does not call Cloudflare or await its availability.
    await run(); assert(includes(email)); assert.equal((await getCloudflareAccessSyncStatus(nested, config)).status, "synced");
    const before = writes; await run(); assert.equal(writes, before);
    fail = true;
    saved = await updateUser(nested, saved.id, { ...saved, isActive: false });
    assert.equal(saved.isActive, false);
    assert.equal((await protectedRequest()).status, 403);
    assert.equal((await run()).status, "failed");
    assert.equal((await getCloudflareAccessSyncStatus(nested, config)).status, "failed");
    assert.equal((await db.query("SELECT is_active FROM app_users WHERE id=$1", [saved.id])).rows[0].is_active, false);
    assert(includes(email)); // The gateway is stale; application access is already disabled.
    assert.equal(await run(), undefined); // Backoff prevents an immediate retry storm.
    fail = false; await retryCloudflareAccessSync(nested, config, { email: "admin@example.test", role: "admin" });
    await run(); assert(!includes(email));
    saved = await updateUser(nested, saved.id, { ...saved, isActive: true });
    await run(); assert(includes(email));
    assert.equal((await protectedRequest()).status, 200);
    const nextEmail = `renamed-${randomUUID()}@example.test`;
    saved = await updateUser(nested, saved.id, { ...saved, email: nextEmail });
    await run(); assert(!includes(email)); assert(includes(nextEmail));
    // A user edit during the external call must remain pending, never be lost.
    await retryCloudflareAccessSync(nested, config, {});
    await runCloudflareAccessSync(nested, config, { client: { synchronize: async emails => {
      await updateUser(nested, saved.id, { ...saved, isActive: false }); return emails.length;
    } } });
    assert.equal((await getCloudflareAccessSyncStatus(nested, config)).status, "pending");
    await run(); assert(!includes(nextEmail));
    const { rows: events } = await db.query("SELECT status, actor_email FROM system_events WHERE source='cloudflare-access-sync'");
    assert(events.some(row => row.status === "failed")); assert(events.some(row => row.status === "succeeded"));
    assert(events.some(row => row.status === "started" && row.actor_email === "admin@example.test"));
    } finally { await new Promise(resolve => server.close(resolve)); }
  } finally { await db.query("ROLLBACK"); db.release(); await pool.end(); }
});

test("two API replicas cannot write the managed group concurrently", async () => {
  const api = loadApiConfig(); assert.equal(api.appEnv, "test");
  const pool = new pg.Pool(api.database), lock = await pool.connect();
  try {
    await lock.query("BEGIN"); await lock.query("SELECT pg_advisory_xact_lock(528, 1)");
    let called = false;
    await runCloudflareAccessSync(pool, config, { client: { synchronize: async () => { called = true; } } });
    assert.equal(called, false);
  } finally { await lock.query("ROLLBACK"); lock.release(); await pool.end(); }
});
