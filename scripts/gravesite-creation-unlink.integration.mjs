import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";
import { createGraveSpaceMutation } from "../server/cemeteryGraveMutations.mjs";
import { removeGravesiteOwnershipRight } from "../server/cemeteryOwnershipMutations.mjs";

const geometry = "MULTIPOLYGON(((0 0,0.01 0,0.01 0.01,0 0.01,0 0)))";
const loadGrave = async (client, cemetery, id) => (await client.query(
  "SELECT gravesite_id, grave_id FROM gravesites WHERE cemetery_id=$1 AND gravesite_id=$2", [cemetery, id],
)).rows[0];
const create = (pool, cemetery, longitude = 0.001) => createGraveSpaceMutation(pool, cemetery,
  { longitude, latitude: 0.001, status: "available" }, {}, loadGrave);

function transactionalPool(client) {
  return { connect: async () => ({ release() {}, query: (sql, values) => client.query(
    ({ BEGIN: "SAVEPOINT regression", COMMIT: "RELEASE SAVEPOINT regression", ROLLBACK: "ROLLBACK TO SAVEPOINT regression" })[sql] ?? sql, values,
  ) }) };
}

async function fixture(client) {
  const cemetery = randomUUID();
  await client.query("INSERT INTO cemeteries(id,name,geometry) VALUES($1,'Creation regression',ST_GeomFromText($2,4326))", [cemetery, geometry]);
  const sections = {};
  for (const [name, west, east] of [["A", 0, 0.005], ["B", 0.005, 0.01]]) {
    sections[name] = (await client.query(`INSERT INTO sections(cemetery_id,name,geometry)
      VALUES($1,$2,ST_Multi(ST_MakeEnvelope($3,0,$4,0.01,4326))) RETURNING section_id`, [cemetery, name, west, east])).rows[0].section_id;
    await client.query(`INSERT INTO lots(cemetery_id,section_uuid,section_id,lot_id,name,geometry)
      VALUES($1,$2,$3::text,'1',$3::text||'-1',ST_Multi(ST_MakeEnvelope($4,0,$5,0.01,4326)))`, [cemetery, sections[name], name, west, east]);
  }
  return { cemetery, sections };
}

async function seedGrave(client, cemetery, section, graveId, id, deleted = false) {
  return (await client.query(`INSERT INTO gravesites(cemetery_id,section_id,grave_id,gravesite_id,status_type_id,geometry,deleted_at)
    VALUES($1,$2,$3,$4,(SELECT id FROM gravesite_status_types WHERE code='available'),ST_GeomFromText($5,4326),
      CASE WHEN $6 THEN now() END) RETURNING id`, [cemetery, section, graveId, id, geometry, deleted])).rows[0].id;
}

test("creation allocates cemetery-wide IDs, retains deleted identifiers and grows beyond four digits", async () => {
  const client = new pg.Client(integrationAdminDatabase(loadApiConfig()));
  await client.connect();
  try {
    await client.query("BEGIN");
    const { cemetery } = await fixture(client);
    const pool = transactionalPool(client);
    await seedGrave(client, cemetery, "A", "0576", "TLC-GPS-0576");
    await seedGrave(client, cemetery, "B", "0577", "TLC-GPS-0577");
    assert.equal((await create(pool, cemetery)).gravesite_id, "TLC-GPS-0578");
    await client.query("UPDATE gravesites SET deleted_at=now() WHERE cemetery_id=$1 AND gravesite_id='TLC-GPS-0578'", [cemetery]);
    assert.equal((await create(pool, cemetery)).gravesite_id, "TLC-GPS-0579");
    // Imported rows may have a numeric label different from their generated identifier.
    await seedGrave(client, cemetery, "B", "old", "TLC-GPS-9999", true);
    const large = await create(pool, cemetery);
    assert.equal(large.gravesite_id, "TLC-GPS-10000");
    assert.equal(large.grave_id, "10000");
    assert.equal((await create(pool, cemetery, 0.006)).gravesite_id, "TLC-GPS-10001");
    const other = await fixture(client);
    assert.equal((await create(pool, other.cemetery)).gravesite_id, "TLC-GPS-0001");
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});

test("concurrent creators in different sections receive distinct cemetery-wide IDs", async () => {
  const config = loadApiConfig();
  const schema = `creation_${randomUUID().replaceAll("-", "")}`;
  const setup = new pg.Pool(integrationAdminDatabase(config));
  let writers;
  try {
    // Private, committed fixtures allow independent transactions without changing live records.
    await setup.query(`CREATE SCHEMA ${schema}`);
    for (const table of ["cemeteries", "sections", "lots", "gravesites", "gravesite_status_types", "audit_events", "location_policies"]) {
      await setup.query(`CREATE TABLE ${schema}.${table} (LIKE public.${table} INCLUDING ALL)`);
    }
    await setup.query(`INSERT INTO ${schema}.gravesite_status_types SELECT * FROM public.gravesite_status_types`);
    const admin = await setup.connect();
    let cemetery;
    try {
      await admin.query(`SET search_path=${schema},public`);
      ({ cemetery } = await fixture(admin));
      await seedGrave(admin, cemetery, "B", "0577", "TLC-GPS-0577");
    } finally { admin.release(); }
    // Keep the first insert uncommitted long enough for the second allocator to
    // encounter it; without serialization both writers choose the same number.
    await setup.query(`CREATE FUNCTION ${schema}.delay_creation() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN PERFORM pg_sleep(0.1); RETURN NEW; END $$;
      CREATE TRIGGER delay_creation BEFORE INSERT ON ${schema}.gravesites
      FOR EACH ROW EXECUTE FUNCTION ${schema}.delay_creation()`);
    const role = `"${config.database.user.replaceAll('"', '""')}"`;
    await setup.query(`GRANT USAGE ON SCHEMA ${schema} TO ${role}; GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA ${schema} TO ${role}`);
    writers = new pg.Pool({ ...config.database, max: 2, options: `-c search_path=${schema},public` });
    // Hold both requests immediately before allocation so the race is reproducible.
    let arrivals = 0;
    let release;
    const ready = new Promise((resolve) => { release = resolve; });
    const pool = { connect: async () => {
      const client = await writers.connect();
      return { release: () => client.release(), query: async (sql, values) => {
        if (sql.includes("AS creation_prohibited")) {
          const result = await client.query(sql, values);
          if (++arrivals === 2) release();
          await ready;
          return result;
        }
        return client.query(sql, values);
      } };
    } };
    const results = await Promise.all([create(pool, cemetery), create(pool, cemetery, 0.006)]);
    assert.deepEqual(results.map((row) => row.gravesite_id).sort(), ["TLC-GPS-0578", "TLC-GPS-0579"]);
    assert.equal((await setup.query(`SELECT count(*)::int AS n FROM ${schema}.audit_events WHERE action='create'`)).rows[0].n, 2);
  } finally {
    await writers?.end();
    await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await setup.end();
  }
});

test("ownership unlink stores the actor UUID, preserves sibling rights and retains attributed history", async () => {
  const client = new pg.Client(integrationAdminDatabase(loadApiConfig()));
  await client.connect();
  try {
    await client.query("BEGIN");
    const pool = transactionalPool(client);
    const { cemetery } = await fixture(client);
    const actorUser = { id: randomUUID(), subject: `fixture|${randomUUID()}`, email: `${randomUUID()}@example.test`, role: "admin" };
    await client.query("INSERT INTO app_users(id,external_subject,email,role_name) VALUES($1,$2,$3,'admin')", [actorUser.id, actorUser.subject, actorUser.email]);
    const grave = await seedGrave(client, cemetery, "A", "0001", "TLC-GPS-0001");
    const event = (await client.query("INSERT INTO ownership_events(cemetery_id,event_type) VALUES($1,'deed') RETURNING id", [cemetery])).rows[0].id;
    const lot = (await client.query("SELECT id FROM lots WHERE cemetery_id=$1 AND section_id='A'", [cemetery])).rows[0].id;
    const rights = [];
    for (const [type, graveId, lotId] of [["gravesite", grave, null], ["gravesite", grave, null], ["lot", null, lot]]) {
      rights.push((await client.query(`INSERT INTO ownership_event_rights(ownership_event_uuid,cemetery_id,target_type,gravesite_uuid,lot_uuid)
        VALUES($1,$2,$3,$4,$5) RETURNING id`, [event, cemetery, type, graveId, lotId])).rows[0].id);
    }
    const options = { actorUser, reason: "Incorrect synthetic assignment", allowedCemeteryIds: [cemetery] };
    assert.equal(await removeGravesiteOwnershipRight(pool, rights[0], { ...options, allowedCemeteryIds: [] }), undefined);
    assert.equal(await removeGravesiteOwnershipRight(pool, rights[2], options), undefined);
    assert.deepEqual(await removeGravesiteOwnershipRight(pool, rights[0], options), { id: rights[0] });
    const removed = (await client.query("SELECT deleted_at,deleted_by,delete_reason FROM ownership_event_rights WHERE id=$1", [rights[0]])).rows[0];
    assert.ok(removed.deleted_at);
    assert.equal(removed.deleted_by, actorUser.id);
    assert.equal(removed.delete_reason, options.reason);
    assert.equal(await removeGravesiteOwnershipRight(pool, rights[0], options), undefined);
    assert.equal((await client.query("SELECT count(*)::int AS n FROM ownership_event_rights WHERE id=ANY($1::uuid[]) AND deleted_at IS NULL", [rights.slice(1)])).rows[0].n, 2);
    const audits = (await client.query(`SELECT actor_app_user_id,actor_email,reason FROM audit_events
      WHERE target_table='ownership_event_rights' AND target_record_id=$1 AND action='soft_delete'`, [rights[0]])).rows;
    assert.deepEqual(audits, [{ actor_app_user_id: actorUser.id, actor_email: actorUser.email, reason: options.reason }]);
    // Internal callers without an authenticated actor have no UUID to attribute.
    assert.deepEqual(await removeGravesiteOwnershipRight(pool, rights[1]), { id: rights[1] });
    assert.equal((await client.query("SELECT deleted_by FROM ownership_event_rights WHERE id=$1", [rights[1]])).rows[0].deleted_by, null);
    assert.equal((await client.query("SELECT deleted_at FROM ownership_events WHERE id=$1", [event])).rows[0].deleted_at, null);
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});
