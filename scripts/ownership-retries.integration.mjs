import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { createOwnershipEvent } from "../server/cemeteryOwnershipMutations.mjs";
import { validateOwnershipEventPayload } from "../server/routes/cemeteryRouteValidation.mjs";
import { fieldTransactionPool } from "../server/fieldOperationReceipts.mjs";
import { ConflictError } from "../server/requestValidation.mjs";
import { createGravesiteFixture, withDatabaseFixture } from "./lib/database-fixtures.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";

async function fixture(client) {
  const { cemetery, graveKey, grave } = await createGravesiteFixture(client);
  const other = "B-" + randomUUID().slice(0, 8);
  await client.query(
    `INSERT INTO gravesites(cemetery_id,section_uuid,section_id,grave_id,gravesite_id,lot_uuid,lot_id,status_type_id,geometry)
 SELECT cemetery_id,section_uuid,section_id,'2',$2,lot_uuid,lot_id,status_type_id,geometry FROM gravesites WHERE id=$1`,
    [grave, other],
  );
  const actorUser = { role: "power-user", subject: randomUUID() };
  const operationId = randomUUID();
  const lastName = "Fixture-" + randomUUID();
  const data = validateOwnershipEventPayload({
    eventType: "sale",
    targetScope: "listed_gravesites",
    targetGravesiteIds: [graveKey, other, graveKey],
    owners: [
      { firstName: "Jane", lastName, shareNumerator: 1, shareDenominator: 2 },
      { firstName: "John", lastName, shareNumerator: 1, shareDenominator: 2 },
    ],
    previousOwners: [{ firstName: "Pat", lastName }],
    effectiveDate: "2025-01",
    documentReference: "Test deed",
  });
  const save = (pool, changes = {}, options = {}) =>
    createOwnershipEvent(
      pool,
      cemetery,
      graveKey,
      { ...data, ...changes },
      { actorUser, operationId, allowedCemeteryIds: [cemetery], ...options },
    );
  const counts = async () =>
    (
      await client.query(
        `SELECT
 (SELECT count(*)::int FROM ownership_events WHERE cemetery_id=$1) events,
 (SELECT count(*)::int FROM ownership_parties WHERE last_name=$2) parties,
 (SELECT count(*)::int FROM ownership_event_parties p JOIN ownership_events e ON e.id=p.ownership_event_uuid WHERE e.cemetery_id=$1) roles,
 (SELECT count(*)::int FROM ownership_event_rights r JOIN ownership_events e ON e.id=r.ownership_event_uuid WHERE e.cemetery_id=$1) rights,
 (SELECT count(*)::int FROM field_operations WHERE operation_id=$3) receipts`,
        [cemetery, lastName, operationId],
      )
    ).rows[0];
  return { save, counts, graveKey, other, grave, operationId };
}

test("transfer retries preserve all parties and rights, roll back a late failure and reject changed requests", async () => {
  await withDatabaseFixture(async ({ client, pool }) => {
    const { save, counts, graveKey, other, operationId } = await fixture(client);
    let rights = 0;
    const failing = fieldTransactionPool({
      query(sql, values) {
        if (sql.includes("INSERT INTO ownership_event_rights") && ++rights === 2)
          return client.query("SELECT 1/0");
        return client.query(sql, values);
      },
    });
    await assert.rejects(save(failing), /division by zero/);
    assert.deepEqual(await counts(), { events: 0, parties: 0, roles: 0, rights: 0, receipts: 0 });
    const created = await save(pool);
    assert.ok(created.id);
    assert.deepEqual(await save(pool), created);
    assert.equal(await save(pool, {}, { allowedCemeteryIds: [] }), undefined);
    for (const changes of [
      { documentReference: "Different" },
      { owners: [{ firstName: "Different", lastName: "Owner" }] },
      { targetGravesiteIds: [other] },
      { targetScope: "selected_gravesite", targetGravesiteIds: [] },
    ]) {
      await assert.rejects(save(pool, changes), ConflictError);
    }
    const expected = { events: 1, parties: 3, roles: 3, rights: 2, receipts: 1 };
    assert.deepEqual(await counts(), expected);
    assert.deepEqual(
      (
        await client.query("SELECT response FROM field_operations WHERE operation_id=$1", [
          operationId,
        ])
      ).rows[0].response,
      created,
    );
    await client.query(
      `UPDATE ownership_event_rights SET deleted_at=now() WHERE ownership_event_uuid=$1 AND gravesite_uuid IN (SELECT id FROM gravesites WHERE gravesite_id=$2)`,
      [created.id, graveKey],
    );
    await assert.rejects(save(pool), ConflictError);
    assert.deepEqual(await counts(), expected);
  });
});

test("whole-lot deeds replay per actor and fresh drafts remain independent", async () => {
  await withDatabaseFixture(async ({ client, pool }) => {
    const { save, counts } = await fixture(client);
    const deed = {
      eventType: "deed",
      previousOwners: [],
      targetScope: "selected_lot",
      targetGravesiteIds: [],
    };
    const created = await save(pool, deed);
    assert.deepEqual(await save(pool, deed), created);
    assert.deepEqual(await counts(), { events: 1, parties: 2, roles: 2, rights: 1, receipts: 1 });
    const other = await save(pool, deed, { actorUser: { role: "admin", subject: randomUUID() } });
    assert.notEqual(other.id, created.id);
    const fresh = await save(pool, deed, { operationId: randomUUID() });
    assert.notEqual(fresh.id, created.id);
    await client.query("UPDATE ownership_events SET deleted_at=now() WHERE id=$1", [created.id]);
    await assert.rejects(save(pool, deed), ConflictError);
  });
});

test("an unchanged whole-lot retry cannot create a deed on a reassigned lot", async () => {
  await withDatabaseFixture(async ({ client, pool }) => {
    const { save, counts, grave } = await fixture(client);
    const deed = {
      eventType: "deed",
      previousOwners: [],
      targetScope: "selected_lot",
      targetGravesiteIds: [],
    };
    const original = await save(pool, deed);
    const {
      rows: [newLot],
    } = await client.query(
      `INSERT INTO lots(cemetery_id,section_uuid,section_id,lot_id,geometry)
       SELECT cemetery_id,section_uuid,section_id,'2',geometry FROM gravesites WHERE id=$1
       RETURNING id`,
      [grave],
    );
    await client.query("UPDATE gravesites SET lot_uuid=$2,lot_id='2' WHERE id=$1", [
      grave,
      newLot.id,
    ]);
    await assert.rejects(save(pool, deed), ConflictError);
    assert.deepEqual(await counts(), { events: 1, parties: 2, roles: 2, rights: 1, receipts: 1 });
    const {
      rows: [right],
    } = await client.query(
      "SELECT lot_uuid FROM ownership_event_rights WHERE ownership_event_uuid=$1",
      [original.id],
    );
    assert.notEqual(right.lot_uuid, newLot.id);
  });
});

test("concurrent ownership requests commit a single event and set of rights", async () => {
  const config = integrationAdminDatabase(loadApiConfig());
  const schema = "ownership_retry_" + randomUUID().replaceAll("-", "");
  const setup = new pg.Client(config);
  await setup.connect();
  const pool = new pg.Pool({ ...config, max: 2, options: `-c search_path=${schema},public` });
  try {
    // Independent connections need committed fixtures. Keep all writes in a private schema.
    await setup.query(`CREATE SCHEMA ${schema}`);
    await setup.query(`SET search_path=${schema},public`);
    for (const table of [
      "cemeteries",
      "sections",
      "lots",
      "gravesites",
      "ownership_events",
      "ownership_parties",
      "ownership_event_parties",
      "ownership_event_rights",
      "field_operations",
    ]) {
      await setup.query(`CREATE TABLE ${schema}.${table} (LIKE public.${table} INCLUDING ALL)`);
    }
    const { save, counts } = await fixture(setup);
    const scope = { targetScope: "selected_gravesite", targetGravesiteIds: [] };
    const [a, b] = await Promise.all([save(pool, scope), save(pool, scope)]);
    assert.ok(a.id);
    assert.equal(a.id, b.id);
    assert.deepEqual(await counts(), { events: 1, parties: 3, roles: 3, rights: 1, receipts: 1 });
  } finally {
    await pool.end();
    await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await setup.end();
  }
});
