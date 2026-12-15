import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { loadApiConfig } from "../../server/config.mjs";
import { fieldTransactionPool } from "../../server/fieldOperationReceipts.mjs";
import { integrationAdminDatabase } from "./integration-admin.mjs";

/** Run sequential work on one connection; repository commits become savepoints. */
export async function withDatabaseFixture(run) {
  const config = loadApiConfig();
  assert.equal(config.appEnv, "test", "Database fixtures require APP_ENV=test");
  const client = new pg.Client(integrationAdminDatabase(config));
  let began = false;
  try {
    await client.connect();
    await client.query("BEGIN");
    began = true;
    return await run({ client, pool: fieldTransactionPool(client) });
  } finally {
    // Always close even when rollback fails (for example, a lost connection).
    try {
      if (began) await client.query("ROLLBACK");
    } finally {
      await client.end();
    }
  }
}

const area = "ST_Multi(ST_MakeEnvelope(-80,40,-79.99,40.01,4326))";

/** Caller owns a rollback transaction. Only migration-seeded lookups are reused. */
export async function createGravesiteFixture(
  client,
  { status = "sold", name = "Database regression" } = {},
) {
  const cemetery = randomUUID(),
    section = randomUUID(),
    lot = randomUUID(),
    grave = randomUUID();
  const graveKey = `FX-${grave.replaceAll("-", "").slice(0, 24)}`;
  const statusId = (
    await client.query("SELECT id FROM gravesite_status_types WHERE code=$1", [status])
  ).rows[0]?.id;
  assert.ok(statusId, `Missing gravesite status lookup: ${status}`);
  await client.query(`INSERT INTO cemeteries(id,name,geometry) VALUES($1,$2,${area})`, [
    cemetery,
    name,
  ]);
  await client.query(
    `INSERT INTO sections(section_id,cemetery_id,name,geometry) VALUES($1,$2,'A',${area})`,
    [section, cemetery],
  );
  await client.query(
    `INSERT INTO lots(id,cemetery_id,section_uuid,section_id,lot_id,geometry) VALUES($1,$2,$3,'A','1',${area})`,
    [lot, cemetery, section],
  );
  await client.query(
    `INSERT INTO gravesites(id,cemetery_id,section_uuid,section_id,grave_id,gravesite_id,lot_uuid,lot_id,status_type_id,geometry)
    VALUES($1,$2,$3,'A','1',$4,$5,'1',$6,${area})`,
    [grave, cemetery, section, graveKey, lot, statusId],
  );
  return { cemetery, section, lot, grave, graveKey };
}

/** Create a normal linked marker using explicit lookup codes, never a live row. */
export async function createMarkerFixture(client, location) {
  location ??= await createGravesiteFixture(client);
  const lookups = (
    await client.query(`SELECT
    (SELECT id FROM marker_types WHERE code='upright_headstone') AS marker_type_id,
    (SELECT id FROM marker_scope_types WHERE code='single') AS marker_scope_type_id,
    (SELECT id FROM marker_material_types WHERE code='granite') AS material_type_id,
    (SELECT id FROM headstone_condition_types WHERE code='good') AS condition_type_id`)
  ).rows[0];
  assert.ok(
    Object.values(lookups).every(Boolean),
    "Missing migration-seeded marker fixture lookups",
  );
  const id = randomUUID();
  await client.query(
    `INSERT INTO headstones(id,headstone_id,gravesite_uuid,marker_type_id,marker_scope_type_id,material_type_id,condition_type_id,geometry,latitude,longitude,last_inspected_at,inscription)
    SELECT $1,$2,id,$4,$5,$6,$7,ST_PointOnSurface(geometry),40.005,-79.995,'2026-06-12','Fixture field reading' FROM gravesites WHERE id=$3`,
    [
      id,
      `REGRESSION-${id}`,
      location.grave,
      lookups.marker_type_id,
      lookups.marker_scope_type_id,
      lookups.material_type_id,
      lookups.condition_type_id,
    ],
  );
  return {
    ...location,
    ...lookups,
    id,
    gravesite_uuid: location.grave,
    cemetery_id: location.cemetery,
    gravesite_id: location.graveKey,
  };
}
