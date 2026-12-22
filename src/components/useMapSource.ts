import { useEffect, useMemo, useState, type RefObject } from "react";
import type { GeoJSONSource, Map as MapLibreMap } from "maplibre-gl";
import { createGeoJsonSourceUpdater } from "./geoJsonSourceUpdates";

export function useMapSource(
  mapRef: RefObject<MapLibreMap | null>,
  mapLoaded: boolean,
  id:
    | "lots"
    | "graves"
    | "headstones"
    | "boundary"
    | "sections"
    | "lot-restricted-areas"
    | "measurement"
    | "control-points",
  build: () => GeoJSON.FeatureCollection,
) {
  const updateSource = useMemo(
    () =>
      createGeoJsonSourceUpdater(
        id === "lots" || id === "graves" || id === "headstones" ? "incremental" : "replace",
      ),
    [id],
  );
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const map = mapRef.current;
    const source = map && mapLoaded ? map.getSource<GeoJSONSource>(id) : undefined;
    if (!source) return;
    // A newer save or scope change owns the warning, even while older writes finish.
    let active = true;
    void updateSource(source, build(), () => active && mapRef.current === map).then(
      () => {
        if (active) setFailed(false);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [mapRef, mapLoaded, id, build, updateSource, attempt]);

  return failed ? () => setAttempt((value) => value + 1) : undefined;
}
