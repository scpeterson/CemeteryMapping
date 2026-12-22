import { Map, type GeoJSONSource } from "maplibre-gl";

// Instrument actual sources only in the browser fixture; production has no test hooks.
const params = new URLSearchParams(location.search);
const calls: Record<string, number> = {};
const original = Map.prototype.addSource;
Map.prototype.addSource = function (...args: Parameters<Map["addSource"]>) {
  const result = original.apply(this, args);
  const [id, specification] = args;
  if (specification.type === "geojson") {
    const source = this.getSource(id) as GeoJSONSource;
    let failures = params.getAll("fail").includes(id) ? 2 : 0;
    const setData = source.setData.bind(source);
    source.setData = (...data: Parameters<GeoJSONSource["setData"]>) => {
      calls[id] = (calls[id] ?? 0) + 1;
      const collection = data[0];
      if (
        failures &&
        typeof collection !== "string" &&
        collection.type === "FeatureCollection" &&
        collection.features.length
      ) {
        failures--;
        return setData(new URL("/failed-source.geojson", location.href).href);
      }
      return setData(...data);
    };
  }
  Object.assign(window, { mapHighlightTest: { map: this, calls } });
  return result;
};
if (params.has("collector")) {
  // The retired collector stays out of the app. Exercise its map in isolation.
  await import("./collectorHarness");
} else {
  await import("../src/main");
}
