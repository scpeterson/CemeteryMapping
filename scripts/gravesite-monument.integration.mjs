import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";
import { createGraveSpace } from "../server/cemeteryRepository.mjs";
import { validateCreateGraveSpacePayload as validate } from "../server/routes/cemeteryRouteValidation.mjs";
import { fieldTransactionPool } from "../server/fieldOperationReceipts.mjs";

test("gravesite and monument writes roll back together and replay once per actor", async () => {
  const client = new pg.Client(integrationAdminDatabase(loadApiConfig()));
  await client.connect();
  try {
    await client.query("BEGIN");
    const cemetery = randomUUID();
    const actorUser = { subject: randomUUID(), role: "admin" };
    const options = { actorUser, allowedCemeteryIds: [cemetery] };
    const polygon = "ST_Multi(ST_MakeEnvelope(0,0,0.01,0.01,4326))";
    await client.query(
      `INSERT INTO cemeteries(id,name,geometry) VALUES($1,'Atomic creation',${polygon})`,
      [cemetery],
    );
    await client.query(
      `INSERT INTO sections(cemetery_id,name,geometry) VALUES($1,'A',${polygon})`,
      [cemetery],
    );
    await client.query(
      `INSERT INTO lots(cemetery_id,section_uuid,section_id,lot_id,name,geometry)
 SELECT cemetery_id,section_id,'A','1','A-1',${polygon} FROM sections WHERE cemetery_id=$1`,
      [cemetery],
    );
    const pool = fieldTransactionPool(client);
    const failedLink = fieldTransactionPool({
      query(sql, values) {
        if (/INSERT INTO headstone_gravesites/i.test(sql)) return client.query("SELECT 1/0");
        return client.query(sql, values);
      },
    });
    const counts = async () =>
      (
        await client.query(
          `SELECT
 (SELECT count(*)::int FROM gravesites WHERE cemetery_id=$1) graves,
 (SELECT count(*)::int FROM headstones h JOIN gravesites g ON g.id=h.gravesite_uuid WHERE g.cemetery_id=$1) markers,
 (SELECT count(*)::int FROM headstone_gravesites l JOIN gravesites g ON g.id=l.gravesite_uuid WHERE g.cemetery_id=$1) links,
 (SELECT count(*)::int FROM field_operations WHERE actor_subject=$2) receipts`,
          [cemetery, actorUser.subject],
        )
      ).rows[0];
    const input = validate({
      operationId: randomUUID(),
      createMonument: true,
      anchorMode: "monument",
      latitude: 0.001,
      longitude: 0.001,
      status: "available",
    });
    const save = (data, db = pool) => createGraveSpace(db, cemetery, data, options);
    // Shadow the lookup only on this connection. Never disable a shared TEST option.
    await client.query("SAVEPOINT missing_defaults");
    await client.query(
      "CREATE TEMP TABLE marker_types AS SELECT id,code,false AS is_active FROM marker_types",
    );
    await assert.rejects(save(input), /defaults are unavailable/);
    assert.deepEqual(await counts(), { graves: 0, markers: 0, links: 0, receipts: 0 });
    await client.query("ROLLBACK TO SAVEPOINT missing_defaults");
    await assert.rejects(save(input, failedLink), /division by zero/);
    assert.deepEqual(await counts(), { graves: 0, markers: 0, links: 0, receipts: 0 });
    const missingLink = fieldTransactionPool({
      async query(sql, values) {
        const result = await client.query(sql, values);
        if (/INSERT INTO headstone_gravesites/i.test(sql)) {
          await client.query(
            "UPDATE headstone_gravesites SET relationship_type='secondary' WHERE headstone_uuid=$1 AND gravesite_uuid=$2",
            values.slice(0, 2),
          );
        }
        return result;
      },
    });
    await assert.rejects(save(input, missingLink), /confirm the primary monument link/);
    assert.deepEqual(await counts(), { graves: 0, markers: 0, links: 0, receipts: 0 });
    const grave = await save(input);
    assert.equal(grave.headstones.length, 1);
    const marker = grave.headstones[0];
    assert.equal(marker.markerType.code, "upright_headstone");
    assert.equal((await save(input)).uuid, grave.uuid);
    await assert.rejects(save({ ...input, status: "reserved" }), /different data/);
    assert.equal(
      await createGraveSpace(pool, cemetery, input, { actorUser, allowedCemeteryIds: [] }),
      undefined,
    );
    const existing = validate({
      operationId: randomUUID(),
      monumentId: marker.id,
      anchorMode: "monument",
    });
    assert.deepEqual(await createGraveSpace(pool, randomUUID(), existing, { actorUser }), {
      invalid: "monument_not_found",
    });
    await assert.rejects(save(existing, failedLink), /division by zero/);
    assert.deepEqual(await counts(), { graves: 1, markers: 1, links: 1, receipts: 1 });
    const linked = await save(existing);
    assert.equal(linked.headstones[0].id, marker.id);
    assert.equal((await save(existing)).uuid, linked.uuid);
    assert.deepEqual(await counts(), { graves: 2, markers: 1, links: 2, receipts: 2 });
    const plain = validate({ operationId: randomUUID(), latitude: 0.002, longitude: 0.002 });
    assert.deepEqual(await save({ ...plain, longitude: 2 }), { invalid: "no_section" });
    assert.equal((await save(plain)).headstones.length, 0);
    assert.deepEqual(await counts(), { graves: 3, markers: 1, links: 2, receipts: 3 });
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});

for (const { name, policies, expected } of [
  { name: "unrestricted G", policies: [], expected: "upright_headstone" },
  {
    name: "cemetery flat rule",
    policies: [["cemetery", "flat_markers_only", true]],
    expected: "flat_marker",
  },
  {
    name: "section single-primary rule alone",
    policies: [["section", "single_primary_marker", true]],
    expected: "flat_marker",
  },
  {
    name: "block overrides section",
    policies: [
      ["section", "flat_markers_only", true],
      ["block", "flat_markers_only", false],
    ],
    expected: "upright_headstone",
  },
  {
    name: "block requires flat",
    policies: [["block", "flat_markers_only", true]],
    expected: "flat_marker",
  },
  {
    name: "interactive creation prohibited",
    policies: [
      ["section", "no_interactive_creation", true],
      ["section", "flat_markers_only", true],
    ],
    expected: null,
  },
]) {
  test(`combined monument creation respects ${name}`, async () => {
    const client = new pg.Client(integrationAdminDatabase(loadApiConfig()));
    await client.connect();
    try {
      await client.query("BEGIN");
      const cemetery = randomUUID(),
        section = randomUUID(),
        block = randomUUID();
      const polygon = "ST_Multi(ST_MakeEnvelope(0,0,0.01,0.01,4326))";
      await client.query(
        `INSERT INTO cemeteries(id,name,geometry) VALUES($1,'Location-aware creation',${polygon})`,
        [cemetery],
      );
      await client.query(
        `INSERT INTO sections(section_id,cemetery_id,name,geometry) VALUES($1,$2,'G',${polygon})`,
        [section, cemetery],
      );
      await client.query(
        `INSERT INTO blocks(id,cemetery_id,section_uuid,section_id,block_id,geometry) VALUES($1,$2,$3,'G','1',${polygon})`,
        [block, cemetery, section],
      );
      await client.query(
        `INSERT INTO lots(cemetery_id,section_uuid,block_uuid,section_id,block_id,lot_id,geometry) VALUES($1,$2,$3,'G','1','1',${polygon})`,
        [cemetery, section, block],
      );
      for (const [scope, rule, enabled] of policies) {
        await client.query(
          `INSERT INTO location_policies(cemetery_id,section_uuid,block_uuid,rule_key,enabled,reason)
 VALUES($1,$2,$3,$4,$5,'Creation regression')`,
          [
            cemetery,
            scope === "cemetery" ? null : section,
            scope === "block" ? block : null,
            rule,
            enabled,
          ],
        );
      }
      const pool = fieldTransactionPool(client);
      const actorUser = { subject: randomUUID(), role: "admin" };
      const input = validate({
        operationId: randomUUID(),
        createMonument: true,
        anchorMode: "monument",
        latitude: 0.001,
        longitude: 0.001,
      });
      const save = () => createGraveSpace(pool, cemetery, input, { actorUser });
      const assertEmpty = async () => {
        assert.equal(
          (await client.query("SELECT id FROM gravesites WHERE cemetery_id=$1", [cemetery]))
            .rowCount,
          0,
        );
        assert.equal(
          (
            await client.query("SELECT operation_id FROM field_operations WHERE actor_subject=$1", [
              actorUser.subject,
            ])
          ).rowCount,
          0,
        );
      };
      if (expected === "flat_marker") {
        // Keep upright active to detect accidental fallback when flat is missing.
        await client.query("SAVEPOINT missing_flat");
        await client.query(
          "CREATE TEMP TABLE marker_types AS SELECT id,code,is_active FROM marker_types WHERE code <> 'flat_marker'",
        );
        await assert.rejects(save(), /defaults are unavailable/);
        await assertEmpty();
        await client.query("ROLLBACK TO SAVEPOINT missing_flat");
      }
      const grave = await save();
      await client.query("SET CONSTRAINTS ALL IMMEDIATE");
      if (!expected) {
        assert.equal(grave.invalid, "section_not_allowed");
        await assertEmpty();
        return;
      }
      assert.equal(grave.headstones.length, 1);
      const [marker] = grave.headstones;
      assert.equal(marker.markerType.code, expected);
      assert.equal(marker.relationshipType, "primary");
      assert.equal((await save()).headstones[0].id, marker.id);
    } finally {
      await client.query("ROLLBACK");
      await client.end();
    }
  });
}
