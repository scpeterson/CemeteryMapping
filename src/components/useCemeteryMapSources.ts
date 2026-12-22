import { useCallback, useEffect, useMemo, useState, type RefObject } from "react";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import type {
  CemeteryData,
  CemeteryLot,
  GraveSpaceSummary,
  GraveStatus,
  HeadstoneSummary,
} from "../types";
import {
  boundariesFeatureCollection,
  gravesFeatureCollection,
  headstonesFeatureCollection,
  lotRestrictedAreasFeatureCollection,
  lotsFeatureCollection,
  sectionsFeatureCollection,
} from "../lib/geojson";
import { graveSelectionKey, lotSelectionKey } from "../lib/format";
import { createMapHighlightState, markerIdsByGrave, linkedMarkerIds } from "./mapHighlightState";
import { applyGraveStatusFilters } from "./mapStatusFilters";
import { syncCemeteryMarkers } from "./cemeteryMapMarkers";
import { createGeoJsonSourceUpdater } from "./geoJsonSourceUpdates";

export function veteranGraveKeySet(graves: GraveSpaceSummary[]) {
  return new Set(
    graves.filter((grave) => grave.hasVeteran).map((grave) => graveSelectionKey(grave)),
  );
}

export function getGeoJsonSource(map: MapLibreMap, sourceName: string) {
  return map.getSource(sourceName) as GeoJSONSource | undefined;
}

type Input = {
  mapRef: RefObject<MapLibreMap | null>;
  cemeteryMarkersRef: RefObject<Marker[]>;
  highlightStateRef: RefObject<ReturnType<typeof createMapHighlightState>>;
  mapLoaded: boolean;
  data: CemeteryData;
  selectedGrave?: GraveSpaceSummary;
  selectedLot?: CemeteryLot;
  selectedHeadstone?: HeadstoneSummary;
  selectedStatuses: ReadonlySet<GraveStatus>;
  searchResultIds: Set<string>;
};

function useRecordSource(
  mapRef: Input["mapRef"],
  mapLoaded: boolean,
  id: "lots" | "graves" | "headstones",
  build: () => GeoJSON.FeatureCollection,
) {
  const [updateSource] = useState(createGeoJsonSourceUpdater);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const map = mapRef.current;
    const source = map && mapLoaded ? getGeoJsonSource(map, id) : undefined;
    if (!source) return;
    // A newer save or scope change owns the warning, even while older writes finish.
    let active = true;
    void updateSource(source, build()).then(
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

export function useCemeteryMapSources({
  mapRef,
  cemeteryMarkersRef,
  highlightStateRef,
  mapLoaded,
  data,
  selectedGrave,
  selectedLot,
  selectedHeadstone,
  selectedStatuses,
  searchResultIds,
}: Input) {
  const { boundary, boundaries, sections, lots, lotRestrictedAreas, headstones } = data;
  const markerIndex = useMemo(() => markerIdsByGrave(headstones ?? []), [headstones]);
  const veteranKeys = useMemo(() => veteranGraveKeySet(data.graves), [data.graves]);
  const selectedGraveKey = selectedGrave ? graveSelectionKey(selectedGrave) : undefined;
  const selectedLotKey = selectedLot ? lotSelectionKey(selectedLot) : undefined;
  const selectedMarkerId = selectedHeadstone?.id;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const geometry = { boundary, boundaries };
    getGeoJsonSource(map, "boundary")?.setData(boundariesFeatureCollection(geometry));
    syncCemeteryMarkers(map, geometry, cemeteryMarkersRef.current);
  }, [boundary, boundaries, mapLoaded, mapRef, cemeteryMarkersRef]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && mapLoaded)
      getGeoJsonSource(map, "sections")?.setData(sectionsFeatureCollection({ sections }));
  }, [sections, mapLoaded, mapRef]);

  useEffect(() => {
    const map = mapRef.current;
    if (map && mapLoaded)
      getGeoJsonSource(map, "lot-restricted-areas")?.setData(
        lotRestrictedAreasFeatureCollection({ lotRestrictedAreas }),
      );
  }, [lotRestrictedAreas, mapLoaded, mapRef]);

  const buildLots = useCallback(() => lotsFeatureCollection({ lots }), [lots]);
  const buildGraves = useCallback(() => gravesFeatureCollection(data.graves), [data.graves]);
  const buildHeadstones = useCallback(
    () => headstonesFeatureCollection(headstones ?? [], veteranKeys),
    [headstones, veteranKeys],
  );
  const retryLots = useRecordSource(mapRef, mapLoaded, "lots", buildLots);
  const retryGraves = useRecordSource(mapRef, mapLoaded, "graves", buildGraves);
  const retryHeadstones = useRecordSource(mapRef, mapLoaded, "headstones", buildHeadstones);

  useEffect(() => {
    const map = mapRef.current;
    if (map && mapLoaded) applyGraveStatusFilters(map, selectedStatuses);
  }, [data.graves, selectedStatuses, mapLoaded, mapRef]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const sync = highlightStateRef.current;
    sync(map, "graves", "selected", new Set(selectedGraveKey ? [selectedGraveKey] : []));
    sync(map, "lots", "selected", new Set(selectedLotKey ? [selectedLotKey] : []));
    sync(
      map,
      "headstones",
      "selected",
      selectedMarkerId
        ? new Set([selectedMarkerId])
        : linkedMarkerIds(markerIndex, selectedGraveKey ? [selectedGraveKey] : []),
    );
    sync(map, "graves", "searchMatch", searchResultIds);
    sync(map, "headstones", "searchMatch", linkedMarkerIds(markerIndex, searchResultIds));
  }, [
    selectedGraveKey,
    selectedLotKey,
    selectedMarkerId,
    searchResultIds,
    markerIndex,
    mapLoaded,
    mapRef,
    highlightStateRef,
  ]);

  return { retryLots, retryGraves, retryHeadstones };
}
