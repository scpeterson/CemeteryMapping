import { useCallback, useEffect, useMemo, type RefObject } from "react";
import type { Map as MapLibreMap, Marker } from "maplibre-gl";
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
import { useMapSource } from "./useMapSource";

export function veteranGraveKeySet(graves: GraveSpaceSummary[]) {
  return new Set(
    graves.filter((grave) => grave.hasVeteran).map((grave) => graveSelectionKey(grave)),
  );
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
    syncCemeteryMarkers(map, geometry, cemeteryMarkersRef.current);
  }, [boundary, boundaries, mapLoaded, mapRef, cemeteryMarkersRef]);

  const buildBoundary = useCallback(
    () => boundariesFeatureCollection({ boundary, boundaries }),
    [boundary, boundaries],
  );
  const buildSections = useCallback(() => sectionsFeatureCollection({ sections }), [sections]);
  const buildRestrictions = useCallback(
    () => lotRestrictedAreasFeatureCollection({ lotRestrictedAreas }),
    [lotRestrictedAreas],
  );
  const buildLots = useCallback(() => lotsFeatureCollection({ lots }), [lots]);
  const buildGraves = useCallback(() => gravesFeatureCollection(data.graves), [data.graves]);
  const buildHeadstones = useCallback(
    () => headstonesFeatureCollection(headstones ?? [], veteranKeys),
    [headstones, veteranKeys],
  );
  const retryBoundary = useMapSource(mapRef, mapLoaded, "boundary", buildBoundary);
  const retrySections = useMapSource(mapRef, mapLoaded, "sections", buildSections);
  const retryRestrictions = useMapSource(
    mapRef,
    mapLoaded,
    "lot-restricted-areas",
    buildRestrictions,
  );
  const retryLots = useMapSource(mapRef, mapLoaded, "lots", buildLots);
  const retryGraves = useMapSource(mapRef, mapLoaded, "graves", buildGraves);
  const retryHeadstones = useMapSource(mapRef, mapLoaded, "headstones", buildHeadstones);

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

  return [
    { label: "boundaries", retry: retryBoundary },
    { label: "sections", retry: retrySections },
    { label: "restricted areas", retry: retryRestrictions },
    { label: "lots", retry: retryLots },
    { label: "gravesites", retry: retryGraves },
    { label: "markers", retry: retryHeadstones },
  ];
}
