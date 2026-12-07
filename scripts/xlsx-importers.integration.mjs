import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import pg from "pg";
import { loadApiConfig } from "../server/config.mjs";
import { integrationAdminDatabase } from "./lib/integration-admin.mjs";
import { importableRows, upsertHeadstone, replaceBurials } from "./db-import-headstones-xlsx.mjs";
import { insertRegistryEntries, parseRegistryRow } from "./db-import-deed-registry-xlsx.mjs";

test("XLSX importers write burial statuses, historical years, marker links and deed allocations in the current schema", async () => {
  const config = loadApiConfig();
  assert.equal(config.appEnv, "test");
  const client = new pg.Client(integrationAdminDatabase(config));
  await client.connect();
  try {
    await client.query("BEGIN");
    const cemeteryId = (await client.query(`INSERT INTO cemeteries(name,geometry)
      VALUES ('XLSX regression fixture',ST_Multi(ST_MakeEnvelope(-75.1,34.9,-74.9,35.1,4326))) RETURNING id`)).rows[0].id;
    const [imported] = importableRows([{ rowNumber: 10002, row: {
      Latitude: 35, Longitude: -75, Person1First: "Compatibility", Person1Last: "Fixture", Person1Yob: 1845, Person1Yod: 1901,
    } }], {});
    // Globally unique IDs keep this rollback fixture independent of existing data.
    imported.headstoneId = `XLSX-${randomUUID().slice(0, 20)}`;
    const gravesiteId = `XLSX-${randomUUID().slice(0, 20)}`;
    imported.gravesites[0].gravesiteId = gravesiteId;
    const graveUuid = (await client.query(`INSERT INTO gravesites(cemetery_id,gravesite_id,grave_id,geometry,status_type_id)
      VALUES ($1,$2,'10002',ST_SetSRID(ST_GeomFromGeoJSON($3),4326),(SELECT id FROM gravesite_status_types WHERE code='occupied')) RETURNING id`,
    [cemeteryId, gravesiteId, JSON.stringify(imported.geometry)])).rows[0].id;
    const markerUuid = await upsertHeadstone(client, imported, graveUuid);
    for (let run = 0; run < 2; run += 1) {
      assert.equal(await replaceBurials(client, imported, imported.gravesites[0], graveUuid, markerUuid, "XLSX regression"), 1);
      const rows = (await client.query(`SELECT b.birth_date,b.birth_date_text,b.death_date,b.death_date_text,
        s.code AS record_status,hb.headstone_uuid FROM burials b
        JOIN burial_record_status_types s ON s.id=b.burial_record_status_type_id
        JOIN headstone_burials hb ON hb.burial_uuid=b.id WHERE b.gravesite_uuid=$1`, [graveUuid])).rows;
      assert.deepEqual(rows, [{ birth_date: null, birth_date_text: "1845", death_date: null, death_date_text: "1901", record_status: "interred", headstone_uuid: markerUuid }]);
    }

    const batchId = (await client.query(`INSERT INTO deed_registry_import_batches(cemetery_id,source_name)
      VALUES ($1,'XLSX regression fixture') RETURNING id`, [cemeteryId])).rows[0].id;
    const row = { rowNumber: 7, firstName: "Compatibility", lastName: "Fixture", lot: "G - 47-49", section: "", remarks: "3 graves", lastKnownDate: "1845" };
    const parsed = parseRegistryRow(row);
    assert.equal(await insertRegistryEntries(client, batchId, cemeteryId, [{ row, parsed }]), parsed.allocations.length);
    const saved = (await client.query(`SELECT id,source_row_number,owner_display_name,last_known_date,ownership_scope,source_row
      FROM deed_registry_entries WHERE batch_id=$1`, [batchId])).rows;
    assert.equal(saved.length, 1);
    assert.equal(saved[0].source_row_number, 7);
    assert.equal(saved[0].owner_display_name, "Compatibility Fixture");
    assert.equal(saved[0].last_known_date, "1845");
    assert.equal(saved[0].ownership_scope, "section_g_gravesite");
    assert.deepEqual(saved[0].source_row, row);
    const allocations = (await client.query(`SELECT allocation_type,grave_number FROM deed_registry_entry_allocations
      WHERE entry_id=$1 AND allocation_type='section_g_gravesite' ORDER BY grave_number`, [saved[0].id])).rows;
    assert.deepEqual(allocations, ["47", "48", "49"].map((grave_number) => ({ allocation_type: "section_g_gravesite", grave_number })));
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});
