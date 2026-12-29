import type { GeoJSONFeatureDiff, GeoJSONSource, GeoJSONSourceDiff } from "maplibre-gl";

type SavedFeature = { geometry: GeoJSON.Geometry; properties: Record<string, unknown> };
type Snapshot = Map<string | number, SavedFeature>;

// The map builders emit points and areas with scalar properties. Detach their
// coordinates even when the next refresh reuses and mutates the input objects.
function copyPolygon(rings: GeoJSON.Position[][]) {
  return rings.map((ring) => ring.map((point) => point.slice()));
}

// Preserve bounding boxes and other geometry metadata through the JSON fallback.
function coordinatesOnly(geometry: GeoJSON.Geometry) {
  for (const key in geometry) if (key !== "type" && key !== "coordinates") return false;
  return true;
}

function copyGeometry(geometry: GeoJSON.Geometry): GeoJSON.Geometry {
  if (coordinatesOnly(geometry)) {
    if (geometry.type === "Point")
      return { type: "Point", coordinates: geometry.coordinates.slice() };
    if (geometry.type === "Polygon")
      return { type: "Polygon", coordinates: copyPolygon(geometry.coordinates) };
    if (geometry.type === "MultiPolygon")
      return { type: "MultiPolygon", coordinates: geometry.coordinates.map(copyPolygon) };
  }
  return JSON.parse(JSON.stringify(geometry));
}

function sameCoordinates(a: unknown[], b: unknown[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const left = a[i],
      right = b[i];
    if (left === right) continue;
    if (!Array.isArray(left) || !Array.isArray(right) || !sameCoordinates(left, right))
      return false;
  }
  return true;
}

function sameGeometry(a: GeoJSON.Geometry, b: GeoJSON.Geometry) {
  if (a.type !== b.type) return false;
  if ("coordinates" in a && "coordinates" in b && coordinatesOnly(a) && coordinatesOnly(b))
    return sameCoordinates(a.coordinates, b.coordinates);
  return JSON.stringify(a) === JSON.stringify(b);
}

// Preserve JSON semantics for nested properties, non-finite numbers and
// omitted optional fields. The usual scalar records need only a shallow copy.
function copyProperties(properties: GeoJSON.GeoJsonProperties): Record<string, unknown> {
  const copy = { ...properties };
  for (const key in copy) {
    const value = copy[key];
    if (
      value !== null &&
      typeof value !== "string" &&
      typeof value !== "boolean" &&
      !Number.isFinite(value)
    )
      return JSON.parse(JSON.stringify(properties));
  }
  return copy;
}

function sameProperties(old: Record<string, unknown>, next: GeoJSON.GeoJsonProperties) {
  const values = next ?? {};
  for (const key in old) if (old[key] !== values[key] || !Object.hasOwn(values, key)) return false;
  for (const key in values) if (values[key] !== undefined && !Object.hasOwn(old, key)) return false;
  return true;
}

function featureChanges(
  id: string | number,
  old: SavedFeature,
  next: SavedFeature,
): GeoJSONFeatureDiff | undefined {
  const change: GeoJSONFeatureDiff = { id };
  if (old.geometry !== next.geometry) change.newGeometry = copyGeometry(next.geometry);
  if (old.properties !== next.properties) {
    for (const key of Object.keys(old.properties)) {
      if (!Object.hasOwn(next.properties, key)) (change.removeProperties ??= []).push(key);
    }
    for (const [key, value] of Object.entries(next.properties)) {
      const prior = old.properties[key];
      if (
        Object.hasOwn(old.properties, key) &&
        (prior === value ||
          (typeof prior === "object" &&
            typeof value === "object" &&
            JSON.stringify(prior) === JSON.stringify(value)))
      )
        continue;
      (change.addOrUpdateProperties ??= []).push({
        key,
        value: typeof value === "object" && value !== null ? structuredClone(value) : value,
      });
    }
  }
  return change.newGeometry || change.removeProperties || change.addOrUpdateProperties
    ? change
    : undefined;
}

// Build a candidate snapshot in one pass. Never mutate the committed one:
// a failed or superseded worker operation may still need full recovery.
function planUpdate(
  data: GeoJSON.FeatureCollection,
  previous?: Snapshot,
): { next?: Snapshot; diff?: GeoJSONSourceDiff } {
  const next: Snapshot = new Map();
  const limit = Math.max(1, data.features.length / 4);
  const add: GeoJSON.Feature[] = [];
  const update: GeoJSONFeatureDiff[] = [];
  const remove: (string | number)[] = [];
  for (const feature of data.features) {
    const { id, geometry, properties } = feature;
    if (id === undefined || next.has(id) || !geometry) return {};
    const old = previous?.get(id);
    const shape =
      old && sameGeometry(old.geometry, geometry) ? old.geometry : copyGeometry(geometry);
    const fields =
      old && sameProperties(old.properties, properties)
        ? old.properties
        : copyProperties(properties);
    if (old && shape === old.geometry && fields === old.properties) {
      next.set(id, old);
      continue;
    }
    const saved = { geometry: shape, properties: fields };
    next.set(id, saved);
    // Stop allocating diff entries once a full replacement is inevitable.
    if (!previous || add.length + update.length > limit) continue;
    if (!old) add.push(feature);
    else {
      const change = featureChanges(id, old, saved);
      if (change) update.push(change);
    }
  }
  if (!previous || add.length + update.length > limit) return { next };
  for (const id of previous.keys()) {
    if (!next.has(id)) remove.push(id);
    if (remove.length + add.length + update.length > limit) return { next };
  }
  return { next, diff: { remove, add, update } };
}

type Source = Pick<GeoJSONSource, "setData" | "updateData" | "on">;

// A MapLibre worker failure can emit a source error and still resolve the
// update promise. Watch only this source, for the duration of this attempt.
async function applyUpdate(source: Source, write: () => Promise<void>) {
  let failure: Error | undefined;
  const subscription = source.on("error", (event) => {
    failure = new Error(event.error.message, { cause: event.error });
  });
  try {
    await write();
    if (failure) throw failure;
  } finally {
    subscription.unsubscribe();
  }
}

/** Serialize updates per source so rapid saves and cemetery switches cannot apply stale diffs. */
export function createGeoJsonSourceUpdater(mode: "incremental" | "replace" = "incremental") {
  const states = new WeakMap<Source, { previous?: Snapshot; tail: Promise<void> }>();
  return (
    source: Source,
    data: GeoJSON.FeatureCollection,
    isCurrent = () => true,
  ): Promise<void> => {
    let state = states.get(source);
    if (!state) {
      state = { tail: Promise.resolve() };
      states.set(source, state);
    }
    const current = state;
    const task = current.tail.then(async () => {
      if (!isCurrent()) return;
      if (mode === "replace") {
        // These layers always write a complete collection. Retry once, without
        // sending obsolete geometry after another edit or a map teardown.
        try {
          await applyUpdate(source, () => source.setData(data));
        } catch {
          if (isCurrent()) await applyUpdate(source, () => source.setData(data));
        }
        return;
      }
      const { next, diff } = planUpdate(data, current.previous);
      const count = diff ? diff.remove!.length + diff.add!.length + diff.update!.length : 0;
      if (diff && count === 0) return;
      // Full replacements are simpler and cheaper for initial loads, invalid IDs,
      // or broad scope changes. Keep sparse edits on the incremental path.
      if (!diff) {
        await applyUpdate(source, () => source.setData(data));
      } else {
        try {
          await applyUpdate(source, () => source.updateData(diff));
        } catch {
          // A failed diff may have partially changed the worker's records.
          // If superseded, let the next current write rebuild from scratch.
          current.previous = undefined;
          if (!isCurrent()) return;
          await applyUpdate(source, () => source.setData(data));
        }
      }
      current.previous = next;
    });
    current.tail = task.catch(() => {
      current.previous = undefined;
    });
    return task;
  };
}
