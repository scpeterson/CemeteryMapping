import assert from "node:assert/strict";
import test from "node:test";
import { createGeoJsonSourceUpdater } from "../src/components/geoJsonSourceUpdates.ts";
const feature = (id, properties = { status: "available" }, coordinates = [0, 0]) => ({
  type: "Feature",
  id,
  properties,
  geometry: { type: "Point", coordinates },
});
const collection = (features) => ({ type: "FeatureCollection", features });
function harness() {
  let records = new Map();
  const calls = [];
  const updates = [];
  const listeners = new Set();
  return {
    on(type, listener) {
      assert.equal(type, "error");
      listeners.add(listener);
      return { unsubscribe: () => listeners.delete(listener) };
    },
    fail() {
      for (const listener of listeners) listener({ error: new Error("worker failed") });
    },
    listenerCount: () => listeners.size,
    calls,
    updates,
    records: () => [...records.values()],
    async setData(data) {
      calls.push("full");
      records = new Map(data.features.map((f) => [f.id, structuredClone(f)]));
    },
    async updateData(diff) {
      calls.push("incremental");
      for (const id of diff.remove) records.delete(id);
      for (const f of diff.add) records.set(f.id, structuredClone(f));
      for (const update of diff.update) {
        updates.push(structuredClone(update));
        const record = records.get(update.id);
        if (update.newGeometry) record.geometry = structuredClone(update.newGeometry);
        for (const key of update.removeProperties ?? []) delete record.properties[key];
        for (const { key, value } of update.addOrUpdateProperties ?? []) {
          record.properties[key] = structuredClone(value);
        }
      }
    },
  };
}

test("status, geometry and removal edits send only the changed fields", async () => {
  const source = harness();
  const sync = createGeoJsonSourceUpdater();
  const point = feature(0, { status: "available", label: "A", tags: ["shared"] });
  const data = collection([point]);
  await sync(source, data);
  point.properties.status = "reserved";
  await sync(source, data);
  point.geometry.coordinates[0] = 1;
  await sync(source, data);
  delete point.properties.label;
  await sync(source, data);
  assert.deepEqual(source.updates, [
    { id: 0, addOrUpdateProperties: [{ key: "status", value: "reserved" }] },
    { id: 0, newGeometry: point.geometry },
    { id: 0, removeProperties: ["label"] },
  ]);
  assert.deepEqual(source.records(), [point]);
  assert.deepEqual(source.calls, ["full", "incremental", "incremental", "incremental"]);
});

test("reordered properties skip writes and mixed changes preserve falsy and null values", async () => {
  const source = harness();
  const sync = createGeoJsonSourceUpdater();
  await sync(source, collection([feature("m", { label: "old", linked: true, tags: [1] })]));
  await sync(source, collection([feature("m", { tags: [1], linked: true, label: "old" })]));
  assert.deepEqual(source.calls, ["full"]);
  const next = feature("m", { linked: false, count: 0, label: "", lot: null, tags: [2] }, [3, 4]);
  await sync(source, collection([next]));
  assert.deepEqual(source.updates, [
    {
      id: "m",
      newGeometry: next.geometry,
      addOrUpdateProperties: Object.entries(next.properties).map(([key, value]) => ({
        key,
        value,
      })),
    },
  ]);
  assert.deepEqual(source.records(), [next]);
});

test("sparse edits, additions and removals preserve exact geometry and remove old properties", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const initial = Array.from({ length: 20 }, (_, id) => feature(String(id)));
  await sync(source, collection(initial));
  const next = initial
    .map((f, i) => (i === 0 ? feature(f.id, { label: "Changed" }, [1, 2]) : f))
    .slice(0, -1);
  next.push(feature("new"));
  await sync(source, collection(next));
  assert.deepEqual(source.calls, ["full", "incremental"]);
  assert.deepEqual(source.records(), next);
  await sync(source, collection(structuredClone(next)));
  assert.equal(source.calls.length, 2, "identical refreshed records do not resubmit geometry");
});

test("rapid edits are serialized and failed diffs recover with a full replacement", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const initial = Array.from({ length: 20 }, (_, id) => feature(String(id)));
  const second = initial.map((f, i) => (i === 0 ? feature(f.id, { status: "sold" }) : f));
  const third = second.map((f, i) => (i === 1 ? feature(f.id, { status: "occupied" }) : f));
  source.updateData = async () => {
    throw new Error("worker failed");
  };
  await Promise.all([
    sync(source, collection(initial)),
    sync(source, collection(second)),
    sync(source, collection(third)),
  ]);
  assert.deepEqual(source.records(), third);
  assert.deepEqual(source.calls, ["full", "full", "full"]);
});

test("new source instances, broad scope changes and invalid IDs use full replacements", async () => {
  const source = harness(),
    other = harness(),
    sync = createGeoJsonSourceUpdater();
  await sync(source, collection([feature("a"), feature("b")]));
  await sync(source, collection([feature("c"), feature("d")]));
  await sync(other, collection([feature("c")]));
  await sync(source, collection([feature("same"), feature("same")]));
  await sync(source, collection([feature(undefined)]));
  assert.deepEqual(source.calls, ["full", "full", "full", "full"]);
  assert.deepEqual(other.calls, ["full"]);
});

test("a failed full replacement invalidates the snapshot so the next edit retries safely", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const setData = source.setData.bind(source);
  source.setData = async () => {
    throw new Error("source removed");
  };
  await assert.rejects(sync(source, collection([feature("a")])), /source removed/);
  source.setData = setData;
  await sync(source, collection([feature("b")]));
  assert.deepEqual(source.records(), [feature("b")]);
  assert.deepEqual(source.calls, ["full"]);
});

test("a resolved worker error recovers once and does not affect other sources", async () => {
  const source = harness(),
    other = harness(),
    sync = createGeoJsonSourceUpdater();
  const original = collection([feature("A")]);
  const sold = collection([feature("A", { status: "sold" })]);
  await Promise.all([sync(source, original), sync(other, original)]);
  source.updateData = async () => {
    source.calls.push("incremental");
    await Promise.resolve();
    source.fail();
  };
  await Promise.all([sync(source, sold), sync(other, sold)]);
  await sync(source, sold);
  assert.deepEqual(source.calls, ["full", "incremental", "full"]);
  assert.deepEqual(other.calls, ["full", "incremental"]);
  assert.deepEqual(source.records(), sold.features);
  assert.equal(source.listenerCount(), 0);
  assert.equal(other.listenerCount(), 0);
});

test("failed recovery invalidates the snapshot even when the next input matches the old state", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const original = collection([feature("A")]);
  await sync(source, original);
  const full = source.setData;
  source.updateData = async () => source.fail();
  source.setData = async () => {
    source.calls.push("failed replacement");
    source.fail();
  };
  await assert.rejects(
    sync(source, collection([feature("A", { status: "sold" })])),
    /worker failed/,
  );
  assert.equal(source.listenerCount(), 0);
  source.setData = full;
  await sync(source, original);
  assert.deepEqual(source.calls, ["full", "failed replacement", "full"]);
});

test("queued saves and a cemetery switch finish in order after a worker error", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  await sync(source, collection([feature("first:A")]));
  const incremental = source.updateData;
  const gate = Promise.withResolvers();
  source.updateData = async () => {
    source.updateData = incremental;
    await gate.promise;
    source.fail();
  };
  const switchTo = collection([feature("second:A")]);
  const writes = [
    sync(source, collection([feature("first:A", { status: "sold" })])),
    sync(source, collection([feature("first:A", { status: "occupied" })])),
    sync(source, switchTo),
  ];
  await Promise.resolve();
  assert.equal(source.listenerCount(), 1);
  gate.resolve();
  await Promise.all(writes);
  assert.deepEqual(source.calls, ["full", "full", "incremental", "full"]);
  assert.deepEqual(source.records(), switchTo.features);
  assert.equal(source.listenerCount(), 0);
});

test("replacement-only sources retry a resolved error once and always send full geometry", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater("replace");
  const data = collection([feature("p")]);
  const full = source.setData;
  source.setData = async () => {
    source.setData = full;
    source.calls.push("event");
    source.fail();
  };
  await sync(source, data);
  assert.deepEqual(source.records(), data.features);
  await sync(source, data);
  await sync(source, collection([]));
  assert.deepEqual(source.calls, ["event", "full", "full", "full"]);
  assert.deepEqual(source.records(), []);
  assert.equal(source.listenerCount(), 0);
});

test("a rejected full write and failed retry leave the source available for a manual retry", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater("replace");
  const data = collection([feature("area")]);
  const full = source.setData;
  source.setData = async () => {
    source.calls.push("failed");
    throw new Error("worker unavailable");
  };
  await assert.rejects(sync(source, data), /worker unavailable/);
  assert.equal(source.listenerCount(), 0);
  source.setData = full;
  await sync(source, data);
  assert.deepEqual(source.calls, ["failed", "failed", "full"]);
  assert.deepEqual(source.records(), data.features);
});

test("superseded or unmounted overlays skip stale retries and queued writes", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater("replace");
  const started = Promise.withResolvers(),
    release = Promise.withResolvers();
  const full = source.setData;
  let active = true;
  source.setData = async () => {
    source.setData = full;
    source.calls.push("started");
    started.resolve();
    await release.promise;
    source.fail();
  };
  const stale = sync(source, collection([feature("old")]), () => active);
  await started.promise;
  const queued = sync(source, collection([feature("intermediate")]), () => active);
  active = false;
  const latest = sync(source, collection([feature("latest")]));
  release.resolve();
  await Promise.all([stale, queued, latest]);
  assert.deepEqual(source.records(), [feature("latest")]);
  assert.deepEqual(source.calls, ["started", "full"]);
  assert.equal(source.listenerCount(), 0);
});

test("a superseded worker error skips recovery and rebuilds even when edits revert", async () => {
  const source = harness();
  const sync = createGeoJsonSourceUpdater();
  const original = collection([feature("A")]);
  await sync(source, original);
  const started = Promise.withResolvers();
  const release = Promise.withResolvers();
  const incremental = source.updateData;
  let active = true;
  source.updateData = async (diff) => {
    source.updateData = incremental;
    // The worker may have changed its records before reporting failure.
    await incremental(diff);
    started.resolve();
    await release.promise;
    source.fail();
  };
  const stale = sync(source, collection([feature("A", { status: "sold" })]), () => active);
  await started.promise;
  const queued = sync(source, collection([feature("other-cemetery:B")]), () => active);
  active = false;
  const latest = sync(source, original);
  release.resolve();
  await Promise.all([stale, queued, latest]);
  assert.deepEqual(source.calls, ["full", "incremental", "full"]);
  assert.deepEqual(source.records(), original.features);
  assert.equal(source.listenerCount(), 0);
});

test("a rejected incremental update cannot write to a torn-down map", async () => {
  const source = harness();
  const sync = createGeoJsonSourceUpdater();
  await sync(source, collection([feature("A")]));
  let mounted = true;
  source.updateData = async () => {
    source.calls.push("incremental");
    mounted = false;
    throw new Error("map removed");
  };
  await sync(source, collection([feature("A", { status: "sold" })]), () => mounted);
  assert.deepEqual(source.calls, ["full", "incremental"]);
  assert.equal(source.listenerCount(), 0);
});

test("rebuilt scalar features and sparse status edits avoid full feature serialization", async (t) => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const input = collection(
    Array.from({ length: 100 }, (_, i) => feature(i, { name: "Grave " + i, available: true })),
  );
  await sync(source, input);
  const fresh = structuredClone(input);
  fresh.features.reverse();
  const stringify = t.mock.method(JSON, "stringify");
  await sync(source, fresh);
  fresh.features[0].properties.available = false;
  await sync(source, fresh);
  const calls = stringify.mock.callCount();
  stringify.mock.restore();
  assert.equal(calls, 0);
  assert.deepEqual(source.calls, ["full", "incremental"]);
  assert.deepEqual(source.updates, [
    { id: 99, addOrUpdateProperties: [{ key: "available", value: false }] },
  ]);
});

test("nested multipolygon edits survive input reuse, worker mutation and reversion", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const area = feature("lot", { tags: { labels: ["one"] }, status: "open" });
  area.geometry = {
    type: "MultiPolygon",
    coordinates: [
      [
        [
          [0, 0],
          [4, 0],
          [4, 4],
          [0, 0],
        ],
        [
          [1, 1],
          [2, 1],
          [2, 2],
          [1, 1],
        ],
      ],
    ],
  };
  const input = collection([area]);
  const write = source.updateData.bind(source);
  source.updateData = async (diff) => {
    await write(diff);
    const change = diff.update[0];
    if (change.newGeometry) change.newGeometry.coordinates[0][1][1][0] = 999;
    if (change.addOrUpdateProperties) change.addOrUpdateProperties[0].value.labels.push("worker");
  };
  await sync(source, input);
  area.geometry.coordinates[0][1][1][0] = 2.5;
  area.properties.tags.labels.push("two");
  await sync(source, input);
  await sync(source, structuredClone(input));
  assert.deepEqual(source.calls, ["full", "incremental"]);
  assert.deepEqual(source.records(), [area]);
  area.geometry.coordinates[0].pop();
  area.properties.tags.labels.pop();
  await sync(source, input);
  assert.deepEqual(source.records(), [area]);
  assert.equal(source.updates.length, 2);
});

test("optional properties, geometry metadata and collections retain JSON behavior", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const point = feature("marker", { label: "old", count: 0 });
  const data = collection([point]);
  await sync(source, data);
  point.properties.label = undefined;
  await sync(source, data);
  delete point.properties.label;
  await sync(source, data);
  assert.deepEqual(source.updates, [{ id: "marker", removeProperties: ["label"] }]);
  point.geometry.bbox = [0, 0, 1, 1];
  await sync(source, data);
  point.geometry.bbox[3] = 2;
  await sync(source, data);
  point.geometry = { type: "GeometryCollection", geometries: [point.geometry] };
  await sync(source, data);
  point.geometry.geometries[0].coordinates[0] = 1;
  await sync(source, data);
  await sync(source, structuredClone(data));
  assert.equal(source.updates.length, 5);
  assert.deepEqual(source.records(), [point]);
});

test("mixed edits exactly at one quarter use a diff and broader changes reset the baseline", async () => {
  const source = harness(),
    sync = createGeoJsonSourceUpdater();
  const input = collection(Array.from({ length: 12 }, (_, i) => feature(i)));
  await sync(source, input);
  input.features[0] = feature("0");
  input.features[1].properties.status = "occupied";
  await sync(source, input);
  assert.deepEqual(source.calls, ["full", "incremental"]);
  assert.equal(
    source.records().some((f) => f.id === 0),
    false,
  );
  assert.equal(
    source.records().some((f) => f.id === "0"),
    true,
  );
  for (const f of input.features.slice(0, 4)) f.properties.status = "reserved";
  await sync(source, input);
  await sync(source, structuredClone(input));
  input.features[0].properties.status = "sold";
  await sync(source, input);
  assert.deepEqual(source.calls, ["full", "incremental", "full", "incremental"]);
  assert.deepEqual(source.records(), input.features);
});
