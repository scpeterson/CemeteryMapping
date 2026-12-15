import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { withDatabaseFixture, createGravesiteFixture } from "./lib/database-fixtures.mjs";
import { updateBurial } from "../server/cemeteryBurialMutations.mjs";
import { validateBurialPayload } from "../server/routes/cemeteryRouteValidation.mjs";
const unit = "Company E, 136th Pennsylvania Infantry Regiment";
test("military unit round-trips, preserves legacy updates, clears explicitly and respects cemetery scope", async () => {
  return withDatabaseFixture(async ({ client, pool }) => {
    if (
      !(
        await client.query(
          "SELECT 1 FROM information_schema.columns WHERE table_name='burials' AND column_name='military_unit'",
        )
      ).rows.length
    )
      await client.query(
        await readFile(
          new URL("../db/changelog/changes/510-burial-military-unit.sql", import.meta.url),
          "utf8",
        ),
      );
    const location = await createGravesiteFixture(client);
    const {
      rows: [record],
    } = await client.query(
      `INSERT INTO burials(gravesite_uuid,gravesite_id,first_name,last_name,full_name,interment_type_id,burial_record_status_type_id,veteran)
   VALUES($1,$2,'Unit','Fixture','Unit Fixture',(SELECT id FROM burial_interment_types WHERE code='unknown'),(SELECT id FROM burial_record_status_types WHERE code='interred'),'Yes') RETURNING id::text`,
      [location.grave, location.graveKey],
    );
    const payload = (extra = {}) =>
      validateBurialPayload({
        firstName: "Unit",
        lastName: "Fixture",
        veteran: true,
        intermentType: "unknown",
        recordStatusCode: "interred",
        ...extra,
      });
    assert.equal(
      (await updateBurial(pool, record.id, payload({ militaryUnit: unit }))).militaryUnit,
      unit,
    );
    assert.equal((await updateBurial(pool, record.id, payload())).militaryUnit, unit);
    assert.equal(
      await updateBurial(pool, record.id, payload({ militaryUnit: "Denied" }), {
        allowedCemeteryIds: [],
      }),
      undefined,
    );
    assert.equal(
      (await client.query("SELECT military_unit FROM burials WHERE id=$1", [record.id])).rows[0]
        .military_unit,
      unit,
    );
    assert.equal(
      (await updateBurial(pool, record.id, payload({ militaryUnit: "" }))).militaryUnit,
      "",
    );
    await updateBurial(pool, record.id, payload({ militaryUnit: unit }));
    assert.equal(
      (await updateBurial(pool, record.id, payload({ veteran: false, militaryUnit: unit })))
        .militaryUnit,
      "",
    );
  });
});
