import type { GeoJSONFeatureDiff, GeoJSONSource, GeoJSONSourceDiff } from "maplibre-gl";

type Snapshot = Map<string | number, string>;

function snapshot(data: GeoJSON.FeatureCollection): Snapshot | undefined {
  const result: Snapshot = new Map();
  for (const feature of data.features) {
    if (feature.id === undefined || result.has(feature.id) || !feature.geometry) return undefined;
    result.set(feature.id, JSON.stringify(feature));
  }
  return result;
}

// Only decode changed features. Compare the serialized snapshots so in-place
// edits and optional properties omitted from GeoJSON are handled consistently.
function featureChanges(
  id: string | number,
  before: string,
  after: string,
): GeoJSONFeatureDiff | undefined {
  const old: GeoJSON.Feature = JSON.parse(before);
  const next: GeoJSON.Feature = JSON.parse(after);
  const previous = old.properties ?? {};
  const properties = next.properties ?? {};
  const change: GeoJSONFeatureDiff = { id };

  if (JSON.stringify(old.geometry) !== JSON.stringify(next.geometry)) {
    change.newGeometry = next.geometry;
  }
  for (const key of Object.keys(previous)) {
    if (!Object.hasOwn(properties, key)) (change.removeProperties ??= []).push(key);
  }
  for (const [key, value] of Object.entries(properties)) {
    if (Object.hasOwn(previous, key) && JSON.stringify(previous[key]) === JSON.stringify(value))
      continue;
    (change.addOrUpdateProperties ??= []).push({ key, value });
  }
  return change.newGeometry || change.removeProperties || change.addOrUpdateProperties
    ? change
    : undefined;
}

function changes(
  previous: Snapshot,
  next: Snapshot,
  data: GeoJSON.FeatureCollection,
): GeoJSONSourceDiff | undefined {
  // Stop constructing a diff once the source requires a full replacement.
  const limit = Math.max(1, data.features.length / 4);
  const remove = [...previous.keys()].filter((id) => !next.has(id));
  if (remove.length > limit) return undefined;
  const add: GeoJSON.Feature[] = [];
  const update: GeoJSONFeatureDiff[] = [];
  for (const feature of data.features) {
    const id = feature.id!;
    const old = previous.get(id);
    const current = next.get(id)!;
    if (old === current) continue;
    if (old === undefined) add.push(feature);
    else {
      const change = featureChanges(id, old, current);
      if (change) update.push(change);
    }
    if (remove.length + add.length + update.length > limit) return undefined;
  }
  return { remove, add, update };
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
      const next = snapshot(data);
      const diff = current.previous && next ? changes(current.previous, next, data) : undefined;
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
