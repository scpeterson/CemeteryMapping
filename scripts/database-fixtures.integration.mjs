import assert from "node:assert/strict";
import test from "node:test";
import {
  withDatabaseFixture,
  createGravesiteFixture,
  createMarkerFixture,
} from "./lib/database-fixtures.mjs";

test("shared fixtures isolate records and roll back successful nested repository commits", async () => {
  const { first, second } = await withDatabaseFixture(async ({ client, pool }) => {
    const first = await createMarkerFixture(client);
    const second = await createGravesiteFixture(client);
    assert.notEqual(first.cemetery, second.cemetery);
    assert.notEqual(first.graveKey, second.graveKey);
    const nested = await pool.connect();
    try {
      await nested.query("BEGIN");
      await nested.query("UPDATE cemeteries SET name='Nested commit' WHERE id=$1", [
        first.cemetery,
      ]);
      await nested.query("COMMIT");
      assert.equal(
        (await client.query("SELECT name FROM cemeteries WHERE id=$1", [first.cemetery])).rows[0]
          .name,
        "Nested commit",
      );
      await nested.query("BEGIN");
      await nested.query("UPDATE cemeteries SET name='Nested rollback' WHERE id=$1", [
        first.cemetery,
      ]);
      await nested.query("ROLLBACK");
      assert.equal(
        (await client.query("SELECT name FROM cemeteries WHERE id=$1", [first.cemetery])).rows[0]
          .name,
        "Nested commit",
      );
    } finally {
      nested.release();
    }
    return { first, second };
  });
  await withDatabaseFixture(async ({ client }) => {
    assert.equal(
      (
        await client.query("SELECT id FROM cemeteries WHERE id=ANY($1::uuid[])", [
          [first.cemetery, second.cemetery],
        ])
      ).rowCount,
      0,
    );
    assert.equal(
      (await client.query("SELECT id FROM headstones WHERE id=$1", [first.id])).rowCount,
      0,
    );
  });
});

for (const sqlFailure of [false, true]) {
  test(`shared fixture rolls back after ${sqlFailure ? "SQL" : "callback"} failure`, async () => {
    let location;
    await assert.rejects(
      withDatabaseFixture(async ({ client }) => {
        location = await createGravesiteFixture(client);
        if (sqlFailure) await client.query("SELECT 1/0");
        throw new Error("Fixture callback failed");
      }),
      sqlFailure ? { code: "22012" } : /Fixture callback failed/,
    );
    await withDatabaseFixture(async ({ client }) => {
      assert.equal(
        (await client.query("SELECT id FROM cemeteries WHERE id=$1", [location.cemetery])).rowCount,
        0,
      );
    });
  });
}
