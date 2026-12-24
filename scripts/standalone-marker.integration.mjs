import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";
import { createHeadstoneForGrave } from "../server/cemeteryRepository.mjs";
import { validateCreateHeadstonePayload } from "../server/routes/cemeteryRouteValidation.mjs";
import { fieldTransactionPool } from "../server/fieldOperationReceipts.mjs";
import { ConflictError } from "../server/requestValidation.mjs";

async function fixture(client) {
  const cemetery = randomUUID(),
    grave = randomUUID(),
    actorUser = { subject: randomUUID(), role: "admin" };
  const polygon = "ST_Multi(ST_MakeEnvelope(0,0,0.01,0.01,4326))";
  await client.query(
    `INSERT INTO cemeteries(id,name,geometry) VALUES($1,'Standalone marker',${polygon})`,
    [cemetery],
  );
  await client.query(`INSERT INTO sections(cemetery_id,name,geometry) VALUES($1,'A',${polygon})`, [
    cemetery,
  ]);
  await client.query(
    `INSERT INTO gravesites(id,cemetery_id,section_uuid,section_id,grave_id,gravesite_id,status_type_id,geometry)
 SELECT $2,cemetery_id,section_id,'A','1','A-1',(SELECT id FROM gravesite_status_types WHERE code='available'),${polygon}
 FROM sections WHERE cemetery_id=$1`,
    [cemetery, grave],
  );
  const {
    rows: [lookups],
  } =
    await client.query(`SELECT t.id AS "markerTypeId", s.id AS "markerScopeId",m.id AS "materialId", c.id AS "conditionId"
 FROM marker_types t, marker_scope_types s, marker_material_types m, headstone_condition_types c
 WHERE t.code='flat_marker' AND s.code='unknown' AND m.code='unknown' AND c.code='unknown'`);
  const input = validateCreateHeadstonePayload(
    {
      ...lookups,
      relationshipType: "primary",
      operationId: randomUUID(),
      latitude: 0.001,
      longitude: 0.001,
    },
    "A-1",
  );
  const save = (pool, data = input, options = {}) =>
    createHeadstoneForGrave(pool, cemetery, "A-1", data, {
      actorUser,
      allowedCemeteryIds: [cemetery],
      ...options,
    });
  const counts = async () =>
    (
      await client.query(
        `SELECT
 (SELECT count(*)::int FROM headstones WHERE gravesite_uuid=$1) markers,
 (SELECT count(*)::int FROM headstone_gravesites WHERE gravesite_uuid=$1) links,
 (SELECT count(*)::int FROM field_operations WHERE actor_subject=$2) receipts`,
        [grave, actorUser.subject],
      )
    ).rows[0];
  return { input, save, counts };
}

test("standalone marker retries roll back failures and replay only an authorized, unchanged request", async () => {
  const client = new pg.Client(integrationAdminDatabase(loadApiConfig()));
  await client.connect();
  try {
    await client.query("BEGIN");
    const { input, save, counts } = await fixture(client);
    const pool = fieldTransactionPool(client);
    const broken = fieldTransactionPool({
      query(sql, values) {
        if (sql.includes("INSERT INTO headstone_gravesites")) return client.query("SELECT 1/0");
        return client.query(sql, values);
      },
    });
    await assert.rejects(save(broken), /division by zero/);
    assert.deepEqual(await counts(), { markers: 0, links: 0, receipts: 0 });
    const first = await save(pool);
    assert.ok(first.headstoneId);
    const retry = await save(pool);
    assert.equal(retry.id, first.id);
    assert.equal(retry.headstoneId, first.headstoneId);
    assert.deepEqual(await save(pool, input, { allowedCemeteryIds: [] }), { forbidden: true });
    await assert.rejects(save(pool, { ...input, relationshipNotes: "changed" }), ConflictError);
    assert.deepEqual(await counts(), { markers: 1, links: 1, receipts: 1 });
    const next = await save(pool, { ...input, operationId: randomUUID() });
    assert.notEqual(next.id, first.id);
    const other = await save(pool, input, { actorUser: { subject: randomUUID(), role: "admin" } });
    assert.notEqual(other.id, first.id);
    await client.query("UPDATE headstone_gravesites SET deleted_at=now() WHERE headstone_uuid=$1", [
      first.id,
    ]);
    await assert.rejects(save(pool), ConflictError);
    await client.query("UPDATE headstones SET deleted_at=now() WHERE id=$1", [first.id]);
    await assert.rejects(save(pool), ConflictError);
    assert.deepEqual(await counts(), { markers: 3, links: 3, receipts: 2 });
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});

test("simultaneous standalone requests commit exactly one marker, link and receipt", async () => {
  const config = integrationAdminDatabase(loadApiConfig());
  const schema = "marker_retry_" + randomUUID().replaceAll("-", "");
  const setup = new pg.Client(config);
  await setup.connect();
  const pool = new pg.Pool({ ...config, max: 2, options: `-c search_path=${schema},public` });
  try {
    // Give both writers committed rows without changing the shared TEST data.
    await setup.query(`CREATE SCHEMA ${schema}`);
    await setup.query(`SET search_path=${schema},public`);
    for (const table of [
      "cemeteries",
      "sections",
      "gravesites",
      "headstones",
      "headstone_gravesites",
      "field_operations",
    ]) {
      await setup.query(`CREATE TABLE ${schema}.${table} (LIKE public.${table} INCLUDING ALL)`);
    }
    // LIKE copies constraints but omits the normal marker initialization triggers.
    for (const name of [
      "assign_marker_identifier",
      "ensure_new_monument_face",
      "sync_headstone_faces",
    ]) {
      await setup.query(
        `CREATE TRIGGER ${name} BEFORE INSERT ON ${schema}.headstones FOR EACH ROW EXECUTE FUNCTION public.${name}()`,
      );
    }
    const { save, counts } = await fixture(setup);
    const [a, b] = await Promise.all([save(pool), save(pool)]);
    assert.ok(a.headstoneId);
    assert.equal(a.id, b.id);
    assert.deepEqual(await counts(), { markers: 1, links: 1, receipts: 1 });
  } finally {
    await pool.end();
    await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await setup.end();
  }
});
