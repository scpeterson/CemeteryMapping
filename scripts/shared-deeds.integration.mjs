import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import express from "express";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";
import { registerGravesiteDeedRoutes } from "../server/routes/gravesiteDeedRoutes.mjs";

// Exercise the real SQL and route permissions inside a rolled-back TEST transaction.
test("shared deeds remain private, support unlink/relink, and preserve other gravesite links", async () => {
  const config = loadApiConfig();
  assert.equal(config.appEnv, "test");
  const client = new pg.Client(integrationAdminDatabase(config));
  await client.connect();
  const uploadRoot = await mkdtemp(join(tmpdir(), "shared-deeds-"));
  const pdf = Buffer.from("%PDF-1.4 Sharp Scanned Image\n%%EOF\n");
  let server;
  try {
    await client.query("BEGIN");
    const [cemetery, otherCemetery, first, second, outsider, deed, userId] = Array.from({ length: 7 }, () => randomUUID());
    for (const id of [cemetery, otherCemetery]) await client.query("INSERT INTO cemeteries(id,name,geometry) VALUES($1,'Shared deed fixture',ST_Multi(ST_MakeEnvelope(0,0,1,1,4326)))", [id]);
    for (const [id, scope, label] of [[first, cemetery, "G-001"], [second, cemetery, "G-002"], [outsider, otherCemetery, "G-003"]]) {
      await client.query("INSERT INTO gravesites(id,cemetery_id,gravesite_id,grave_id,section_id,status_type_id,geometry) VALUES($1,$2,$3,$3,'G',(SELECT id FROM gravesite_status_types LIMIT 1),ST_Multi(ST_MakeEnvelope(0,0,0.00001,0.00001,4326)))", [id, scope, label]);
    }
    await client.query("INSERT INTO app_users(id,external_subject,email,display_name,role_name,is_active) VALUES($1,$2,'shared-deeds@example.test','Deed fixture','admin',true)", [userId, `fixture|${userId}`]);
    await client.query(`INSERT INTO media_assets(id,cemetery_id,asset_type,storage_key,file_url,original_filename,content_type)
      VALUES($1,$2,'document',$3,$4,'Shared.pdf','application/pdf')`, [deed, cemetery, `${deed}.pdf`, `/api/cemeteries/${cemetery}/grave-spaces/${first}/deeds/${deed}`]);
    await client.query("INSERT INTO gravesite_media_assets(media_asset_id,gravesite_uuid) VALUES($1,$2)", [deed, first]);
    await writeFile(join(uploadRoot, `${deed}.pdf`), pdf);
    const assetBefore = (await client.query("SELECT * FROM media_assets WHERE id=$1", [deed])).rows[0];
    const gravesBefore = (await client.query("SELECT * FROM gravesites WHERE id=ANY($1::uuid[]) ORDER BY id", [[first, second]])).rows;
    // Route transactions use savepoints so the outer fixture transaction never commits.
    const pool = {
      query: (...args) => client.query(...args),
      async connect() {
        return { release() {}, query(sql, values) {
          return client.query(({ BEGIN: "SAVEPOINT deed_change", COMMIT: "RELEASE SAVEPOINT deed_change", ROLLBACK: "ROLLBACK TO SAVEPOINT deed_change" })[sql] ?? sql, values);
        } };
      },
    };
    const app = express();
    let role = "admin";
    const pass = (_req, _res, next) => next();
    app.use((req, _res, next) => { req.user = { id: userId, role, cemeteryAccess: [{ cemeteryId: cemetery, canEdit: true }] }; next(); });
    let extractionCalls = 0;
    registerGravesiteDeedRoutes(app, { express, pool, requireReader: pass, requireCemeteryAdmin: pass, uploadRoot,
      extractText: async path => {
        extractionCalls++;
        assert.equal(path, join(uploadRoot, `${deed}.pdf`));
        return { text: "Grantee: Jane Smith\nAddress: 10 Main St, Test City PA 15000\nDeed date: 2021-03-23", method: "text", pages: 1 };
      },
    });
    app.use((error, _req, res, next) => { void next; res.status(error.status ?? 500).json({ error: error.message }); });
    server = app.listen(0, "127.0.0.1");
    await new Promise(resolve => server.once("listening", resolve));
    const root = `http://127.0.0.1:${server.address().port}/api/cemeteries`;
    const url = (grave, scope = cemetery) => `${root}/${scope}/grave-spaces/${grave}/deeds`;
    const change = (grave, method = "POST", scope = cemetery) => fetch(`${url(grave, scope)}/${deed}/link`, { method });
    for (role of ["reader", "power-user"]) {
      assert.equal((await change(second)).status, 403);
      assert.equal((await fetch(`${url(second)}/available`)).status, 403);
      assert.equal((await change(first, "DELETE")).status, 403);
    }
    role = "reader";
    assert.equal((await fetch(`${url(first)}/${deed}/review`, { method: "POST" })).status, 403);
    assert.equal(extractionCalls, 0);
    role = "admin";
    assert.equal((await fetch(`${url(second)}/${deed}/review`, { method: "POST" })).status, 404);
    assert.equal((await fetch(`${url(outsider, otherCemetery)}/${deed}/review`, { method: "POST" })).status, 404);
    assert.equal(extractionCalls, 0);
    role = "power-user";
    const reviewed = await fetch(`${url(first)}/${deed}/review`, { method: "POST" });
    assert.equal(reviewed.status, 200);
    assert.equal(reviewed.headers.get("cache-control"), "private, no-store");
    const suggestions = await reviewed.json();
    assert.equal(suggestions.owners[0].firstName, "Jane");
    assert.equal(suggestions.effectiveDate, "2021-03-23");
    assert.equal(suggestions.storage_key, undefined);
    assert.equal(extractionCalls, 1);
    role = "admin";
    assert.equal((await change(outsider, "POST", otherCemetery)).status, 404);
    assert.equal((await change(outsider)).status, 404);
    assert.equal((await fetch(`${url(second)}/${deed}`)).status, 404);
    assert.equal((await change(second)).status, 200);
    assert.equal((await change(second)).status, 200); // Idempotent.
    const linked = await (await fetch(url(second))).json();
    assert.equal(linked.length, 1);
    assert.deepEqual(linked[0].appliesTo.map(g => g.label), ["G-001", "G-002"]);
    assert.equal(linked[0].storage_key, undefined);
    const downloaded = await fetch(`${url(second)}/${deed}`);
    assert.equal(downloaded.status, 200);
    assert.equal(downloaded.headers.get("content-type"), "application/pdf");
    assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), pdf);
    assert.equal((await change(second, "DELETE")).status, 200);
    assert.deepEqual(await (await fetch(url(second))).json(), []);
    assert.equal((await fetch(`${url(second)}/${deed}`)).status, 404);
    assert.equal((await (await fetch(url(first))).json()).length, 1);
    assert.equal((await change(first, "DELETE")).status, 200);
    const available = await (await fetch(`${url(second)}/available`)).json();
    assert.deepEqual(available[0].appliesTo, []); // Last unlink retains the document.
    assert.equal((await change(second)).status, 200);
    assert.equal((await client.query("SELECT count(*)::int AS n FROM gravesite_media_assets WHERE media_asset_id=$1 AND gravesite_uuid=$2", [deed, second])).rows[0].n, 1);
    assert.deepEqual((await client.query("SELECT * FROM media_assets WHERE id=$1", [deed])).rows[0], assetBefore);
    assert.deepEqual((await client.query("SELECT * FROM gravesites WHERE id=ANY($1::uuid[]) ORDER BY id", [[first, second]])).rows, gravesBefore);
    const audit = (await client.query("SELECT * FROM audit_events WHERE target_table='gravesite_media_assets' AND actor_app_user_id=$1", [userId])).rows;
    assert.ok(audit.length > 0);
    assert.deepEqual(await readFile(join(uploadRoot, `${deed}.pdf`)), pdf);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await client.query("ROLLBACK");
    await client.end();
    await rm(uploadRoot, { recursive: true, force: true });
  }
});
