import { useMemo } from "react";
import type { CemeteryData, GraveStatus } from "../types";
import { indexSearchGraves, searchGraves, searchLots, searchMonuments } from "../lib/search";
import { combineSearchMatches, graveSearchResultIds } from "../lib/searchResults";
import { useCemeterySearch } from "./useCemeterySearch";

/** Build list results and map highlights from the already cemetery-scoped data. */
export function useCemeterySearchResults(
  scopedData: CemeteryData,
  query: string,
  statuses: Set<GraveStatus>,
  cemeteryScope: string | null,
) {
  const { graves, lots: scopedLots, headstones } = scopedData;
  const { remoteMatches, ...workflow } = useCemeterySearch(query, statuses, cemeteryScope);
  const localMatches = useMemo(
    () => (remoteMatches === undefined ? searchGraves({ graves }, query, statuses) : []),
    [graves, query, statuses, remoteMatches],
  );
  const gravesByKey = useMemo(() => indexSearchGraves(graves), [graves]);
  const monuments = useMemo(
    () => searchMonuments({ headstones, graves }, query, statuses, gravesByKey),
    [headstones, graves, query, statuses, gravesByKey],
  );
  const lots = useMemo(() => searchLots({ lots: scopedLots }, query), [scopedLots, query]);
  const matches = useMemo(
    () => combineSearchMatches(monuments, lots, remoteMatches ?? localMatches, cemeteryScope),
    [monuments, lots, remoteMatches, localMatches, cemeteryScope],
  );
  const searchResultIds = useMemo(() => graveSearchResultIds(matches, query), [matches, query]);
  return { ...workflow, matches, searchResultIds };
}
