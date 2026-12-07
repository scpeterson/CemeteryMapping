import type { GeoJSONSource, GeoJSONSourceDiff } from "maplibre-gl";

type Snapshot = Map<string | number, { feature: GeoJSON.Feature; serialized: string }>;

function snapshot(data: GeoJSON.FeatureCollection): Snapshot | undefined {
  const result: Snapshot = new Map();
  for (const feature of data.features) {
    if (feature.id === undefined || result.has(feature.id) || !feature.geometry) return undefined;
    result.set(feature.id, { feature, serialized: JSON.stringify(feature) });
  }
  return result;
}

function changes(previous: Snapshot, next: Snapshot): GeoJSONSourceDiff {
  const remove = [...previous.keys()].filter(id => !next.has(id));
  const add: GeoJSON.Feature[] = [];
  const update: NonNullable<GeoJSONSourceDiff["update"]> = [];
  for (const [id, entry] of next) {
    const old = previous.get(id);
    if (!old) add.push(entry.feature);
    else if (entry.serialized !== old.serialized) {
      update.push({
        id,
        newGeometry: entry.feature.geometry!,
        removeProperties: Object.keys(JSON.parse(old.serialized).properties ?? {}).filter(key => !Object.hasOwn(entry.feature.properties ?? {}, key)),
        addOrUpdateProperties: Object.entries(entry.feature.properties ?? {}).map(([key, value]) => ({ key, value })),
      });
    }
  }
  return { remove, add, update };
}

/** Serialize updates per source so rapid saves and cemetery switches cannot apply stale diffs. */
export function createGeoJsonSourceUpdater() {
  type Source = Pick<GeoJSONSource, "setData" | "updateData">;
  const states = new WeakMap<Source, { previous?: Snapshot; tail: Promise<void> }>();
  return (source: Source, data: GeoJSON.FeatureCollection): Promise<void> => {
    let state = states.get(source);
    if (!state) { state = { tail: Promise.resolve() }; states.set(source, state); }
    const current = state;
    const task = current.tail.then(async () => {
      const next = snapshot(data);
      const diff = current.previous && next ? changes(current.previous, next) : undefined;
      const count = diff ? diff.remove!.length + diff.add!.length + diff.update!.length : 0;
      if (diff && count === 0) return;
      // Full replacements are simpler and cheaper for initial loads, invalid IDs,
      // or broad scope changes. Keep sparse edits on the incremental path.
      if (!diff || count > Math.max(1, data.features.length / 4)) {
        await source.setData(data);
      } else {
        try { await source.updateData(diff); }
        catch { await source.setData(data); }
      }
      current.previous = next;
    });
    current.tail = task.catch(() => { current.previous = undefined; });
    return task;
  };
}
