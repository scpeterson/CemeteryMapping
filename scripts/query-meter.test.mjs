import assert from "node:assert/strict";
import test from "node:test";
import { meterQueries, measurementDelta } from "./lib/query-meter.mjs";

test("query meter counts repeated statements and pooled transaction work without retaining records", async () => {
  let released;
  const client = {
    query: async (sql) => {
      if (sql === "SELECT fail") throw new Error("expected");
      return { rows: [{ privateValue: "record" }] };
    },
    release: (error) => {
      released = error;
    },
  };
  const meter = meterQueries({ ...client, connect: async () => client });
  const before = meter.snapshot();
  await meter.target.query("SELECT $1", ["private parameter"]);
  await meter.target.query("SELECT $1", ["private parameter"]);
  const connection = await meter.target.connect();
  await connection.query("BEGIN");
  await connection.query({ text: "SELECT 1" });
  await assert.rejects(connection.query("SELECT fail"), /expected/);
  await connection.query("ROLLBACK");
  const error = new Error("discard");
  connection.release(error);
  assert.equal(released, error);
  const delta = measurementDelta(before, meter.snapshot());
  assert.equal(delta.roundTrips, 6);
  assert.equal(delta.dataQueries, 4);
  assert.ok(delta.queryMs >= 0);
  assert.equal(before.roundTrips, 0);
  assert.deepEqual(Object.keys(delta).sort(), ["dataQueries", "queryMs", "roundTrips"]);
  assert.ok(!JSON.stringify(meter.snapshot()).includes("private"));
});
