import { performance } from "node:perf_hooks";

/** Measure calls, not distinct SQL. Never retain SQL, parameters or row values. */
export function meterQueries(pool) {
  const totals = { roundTrips: 0, dataQueries: 0, queryMs: 0 };
  const wrap = (client) => async (sql, values) => {
    const text = typeof sql === "string" ? sql : sql.text;
    totals.roundTrips++;
    if (!/^\s*(BEGIN|COMMIT|ROLLBACK|SET|SAVEPOINT|RELEASE)\b/iu.test(text)) totals.dataQueries++;
    const start = performance.now();
    try {
      return await client.query(sql, values);
    } finally {
      totals.queryMs += performance.now() - start;
    }
  };
  return {
    target: {
      query: wrap(pool),
      connect: async () => {
        const client = await pool.connect();
        return { query: wrap(client), release: (error) => client.release(error) };
      },
    },
    snapshot: () => ({ ...totals }),
  };
}

export function measurementDelta(before, after) {
  return Object.fromEntries(Object.keys(before).map((key) => [key, after[key] - before[key]]));
}
