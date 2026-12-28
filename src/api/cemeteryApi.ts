import {
  parseBurialResponse,
  parseMarkerOverviewResponse,
} from "../../shared/recordResponseContracts.mjs";
import { retryTransient } from "./retry";
import { apiBaseUrl } from "../config/environment";
import type {
  AppVersion,
  Burial,
  CreateBurialInput,
  CemeteryData,
  CurrentUser,
  GeographicPlaceCandidate,
  GraveFeature,
  GraveSpace,
  GraveOverviewSummary,
  GraveStatus,
  Headstone,
  HeadstoneGravesiteRelationship,
  HeadstoneLookups,
  HeadstoneRelationship,
  MaintenanceRecord,
  PlaceSearchResponse,
  SaveBurialInput,
  SaveGraveFeatureInput,
  SaveGraveSpaceInput,
  CreateGraveSpaceInput,
  SaveHeadstoneCreateInput,
  SaveHeadstoneGravesiteRelationshipInput,
  SaveHeadstoneInput,
  SaveHeadstoneRelationshipInput,
  SaveMaintenanceRecordInput,
  SearchMatch,
  VerifiedPlace,
} from "../types";
import { authorizedFetch, jsonRequest, jsonResponse, normalizeBaseUrl } from "./apiClient";

export { setAccessTokenProvider } from "./apiClient";

export async function fetchCemeteryData(attempts = 5, signal?: AbortSignal): Promise<CemeteryData> {
  const url = `${normalizeBaseUrl(apiBaseUrl)}/cemetery-map`;
  return retryTransient(
    async (timeoutMs) => {
      const response = await authorizedFetch(url, { signal, timeoutMs });
      return jsonResponse<CemeteryData>(response, "Cemetery API");
    },
    { attempts, signal },
  );
}

export async function fetchAppVersion(): Promise<AppVersion> {
  const response = await authorizedFetch(`${normalizeBaseUrl(apiBaseUrl)}/version`);
  return jsonResponse<AppVersion>(response, "Version API");
}

export async function fetchGraveSpace(
  cemeteryId: string,
  id: string,
  signal?: AbortSignal,
): Promise<GraveSpace> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-spaces/${encodeURIComponent(id)}`,
    { signal },
  );
  return jsonResponse<GraveSpace>(response, "Grave API");
}

export async function updateGraveSpace(
  cemeteryId: string,
  id: string,
  graveSpace: SaveGraveSpaceInput,
): Promise<GraveSpace> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-spaces/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", graveSpace),
  );
  return jsonResponse<GraveSpace>(response, "Update grave space API");
}

export async function createGraveSpace(
  cemeteryId: string,
  graveSpace: CreateGraveSpaceInput,
): Promise<GraveSpace> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-spaces`,
    jsonRequest("POST", graveSpace),
  );
  return jsonResponse<GraveSpace>(response, "Create gravesite API");
}

export async function updateBurial(id: string, burial: SaveBurialInput): Promise<Burial> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/burials/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", burial),
  );
  return jsonResponse(response, "Update burial API", parseBurialResponse);
}

export async function createBurial(
  cemeteryId: string,
  gravesiteId: string,
  burial: CreateBurialInput,
): Promise<Burial> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-spaces/${encodeURIComponent(gravesiteId)}/burials`,
    jsonRequest("POST", burial),
  );
  return jsonResponse(response, "Add burial API", parseBurialResponse);
}

export async function searchGeographicPlaces(
  query: string,
  signal?: AbortSignal,
): Promise<PlaceSearchResponse> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/places/search?q=${encodeURIComponent(query)}`,
    { signal },
  );
  return jsonResponse<PlaceSearchResponse>(response, "Place search API");
}

export async function importVerifiedPlace(
  candidate: GeographicPlaceCandidate,
  signal?: AbortSignal,
): Promise<VerifiedPlace> {
  const response = await authorizedFetch(`${normalizeBaseUrl(apiBaseUrl)}/places/import`, {
    ...jsonRequest("POST", { providerId: candidate.providerId }),
    signal,
  });
  return jsonResponse<VerifiedPlace>(response, "Place import API");
}

export async function createGraveFeature(
  cemeteryId: string,
  feature: SaveGraveFeatureInput,
): Promise<GraveFeature> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-features`,
    jsonRequest("POST", feature),
  );
  return jsonResponse<GraveFeature>(response, "Grave feature API");
}

export async function updateGraveFeature(
  id: string,
  feature: SaveGraveFeatureInput,
): Promise<GraveFeature> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/grave-features/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", feature),
  );
  return jsonResponse<GraveFeature>(response, "Update grave feature API");
}

export async function deleteGraveFeature(
  id: string,
  reason?: string,
): Promise<{ id: string; cemeteryId: string; deletedAt: string; alreadyDeleted: boolean }> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/grave-features/${encodeURIComponent(id)}`,
    jsonRequest("DELETE", { reason }),
  );
  return jsonResponse<{
    id: string;
    cemeteryId: string;
    deletedAt: string;
    alreadyDeleted: boolean;
  }>(response, "Delete grave feature API");
}

export async function createMaintenanceRecord(
  cemeteryId: string,
  record: SaveMaintenanceRecordInput,
): Promise<MaintenanceRecord> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/maintenance-records`,
    jsonRequest("POST", record),
  );
  return jsonResponse<MaintenanceRecord>(response, "Maintenance record API");
}

export async function updateMaintenanceRecord(
  id: string,
  record: SaveMaintenanceRecordInput,
): Promise<MaintenanceRecord> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/maintenance-records/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", record),
  );
  return jsonResponse<MaintenanceRecord>(response, "Update maintenance record API");
}

export async function fetchSearchPage(
  query: string,
  statuses: Set<GraveStatus>,
  signal?: AbortSignal,
  options: { cemeteryId?: string; offset?: number } = {},
): Promise<{ matches: SearchMatch[]; hasMore: boolean }> {
  const params = new URLSearchParams({
    status: [...statuses].join(","),
    limit: "50",
    offset: String(options.offset ?? 0),
  });
  if (query.trim()) params.set("q", query);
  if (options.cemeteryId) params.set("cemeteryId", options.cemeteryId);
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/search?${params.toString()}`,
    { signal },
  );
  const matches = await jsonResponse<SearchMatch[]>(response, "Search API");
  return { matches, hasMore: response.headers.get("X-Search-Has-More") === "true" };
}

export async function fetchSearchMatches(
  query: string,
  statuses: Set<GraveStatus>,
  signal?: AbortSignal,
): Promise<SearchMatch[]> {
  return (await fetchSearchPage(query, statuses, signal)).matches;
}

export async function fetchCurrentUser(signal?: AbortSignal): Promise<CurrentUser> {
  const response = await authorizedFetch(`${normalizeBaseUrl(apiBaseUrl)}/me`, { signal });
  return jsonResponse<CurrentUser>(response, "Current user API");
}

export async function fetchHeadstoneLookups(): Promise<HeadstoneLookups> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstone-lookups?includeEntities=false`,
  );
  const lookups = await jsonResponse<Partial<HeadstoneLookups>>(response, "Headstone lookup API");
  return {
    markerTypes: lookups.markerTypes ?? [],
    markerScopes: lookups.markerScopes ?? [],
    materials: lookups.materials ?? [],
    conditions: lookups.conditions ?? [],
    vaseTypes: lookups.vaseTypes ?? [],
    vaseMaterials: lookups.vaseMaterials ?? [],
    vasePlacements: lookups.vasePlacements ?? [],
    graveFeatureTypes: lookups.graveFeatureTypes ?? [],
    graveFeatureSubtypes: lookups.graveFeatureSubtypes ?? [],
    graveFeaturePlacements: lookups.graveFeaturePlacements ?? [],
    graveFeatureMaterials: lookups.graveFeatureMaterials ?? [],
    intermentTypes: lookups.intermentTypes ?? [],
    burialRecordStatuses: lookups.burialRecordStatuses ?? [],
    militaryBranches: lookups.militaryBranches ?? [],
    militaryRanks: lookups.militaryRanks ?? [],
    militaryWarServices: lookups.militaryWarServices ?? [],
    militaryDecorations: lookups.militaryDecorations ?? [],
    verifiedPlaces: lookups.verifiedPlaces ?? [],
    maintenanceIssueTypes: lookups.maintenanceIssueTypes ?? [],
    maintenanceActionTypes: lookups.maintenanceActionTypes ?? [],
    maintenancePriorities: lookups.maintenancePriorities ?? [],
    headstones: lookups.headstones ?? [],
    gravesites: lookups.gravesites ?? [],
  };
}

export async function fetchHeadstoneOverview(
  id: string,
  signal?: AbortSignal,
): Promise<GraveOverviewSummary[]> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstones/${encodeURIComponent(id)}/overview`,
    { signal },
  );
  return jsonResponse(response, "Marker overview API", parseMarkerOverviewResponse);
}

export async function fetchHeadstone(id: string, signal?: AbortSignal): Promise<Headstone> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstones/${encodeURIComponent(id)}`,
    { signal },
  );
  return jsonResponse<Headstone>(response, "Headstone API");
}

export async function updateHeadstone(
  id: string,
  headstone: SaveHeadstoneInput,
): Promise<Headstone> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstones/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", headstone),
  );
  return jsonResponse<Headstone>(response, "Update headstone API");
}

export async function createGravesiteHeadstone(
  cemeteryId: string,
  graveSpaceId: string,
  headstone: SaveHeadstoneCreateInput,
): Promise<Headstone> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/gravesites/${encodeURIComponent(graveSpaceId)}/headstones`,
    jsonRequest("POST", headstone),
  );
  return jsonResponse<Headstone>(response, "Create marker API");
}

export async function createHeadstoneRelationship(
  headstoneId: string,
  relationship: SaveHeadstoneRelationshipInput,
): Promise<HeadstoneRelationship> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstones/${encodeURIComponent(headstoneId)}/relationships`,
    jsonRequest("POST", relationship),
  );
  return jsonResponse<HeadstoneRelationship>(response, "Marker relationship API");
}

export async function updateHeadstoneRelationship(
  id: string,
  relationship: SaveHeadstoneRelationshipInput,
): Promise<HeadstoneRelationship> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstone-relationships/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", relationship),
  );
  return jsonResponse<HeadstoneRelationship>(response, "Update marker relationship API");
}

export async function deleteHeadstoneRelationship(
  id: string,
  reason?: string,
): Promise<{ id: string; deletedAt: string; alreadyDeleted: boolean }> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstone-relationships/${encodeURIComponent(id)}`,
    jsonRequest("DELETE", { reason }),
  );
  return jsonResponse<{ id: string; deletedAt: string; alreadyDeleted: boolean }>(
    response,
    "Delete marker relationship API",
  );
}

export async function createHeadstoneGravesiteRelationship(
  headstoneId: string,
  relationship: SaveHeadstoneGravesiteRelationshipInput,
): Promise<HeadstoneGravesiteRelationship> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstones/${encodeURIComponent(headstoneId)}/gravesites`,
    jsonRequest("POST", relationship),
  );
  return jsonResponse<HeadstoneGravesiteRelationship>(
    response,
    "Marker gravesite relationship API",
  );
}

export async function updateHeadstoneGravesiteRelationship(
  id: string,
  relationship: SaveHeadstoneGravesiteRelationshipInput,
): Promise<HeadstoneGravesiteRelationship> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstone-gravesite-relationships/${encodeURIComponent(id)}`,
    jsonRequest("PATCH", relationship),
  );
  return jsonResponse<HeadstoneGravesiteRelationship>(
    response,
    "Update marker gravesite relationship API",
  );
}

export async function deleteHeadstoneGravesiteRelationship(
  id: string,
  reason?: string,
): Promise<{ id: string; deletedAt: string; alreadyDeleted: boolean }> {
  const response = await authorizedFetch(
    `${normalizeBaseUrl(apiBaseUrl)}/headstone-gravesite-relationships/${encodeURIComponent(id)}`,
    jsonRequest("DELETE", { reason }),
  );
  return jsonResponse<{ id: string; deletedAt: string; alreadyDeleted: boolean }>(
    response,
    "Delete marker gravesite relationship API",
  );
}

export * from "./adminApi";
export * from "./mediaApi";
export * from "./ownershipApi";
export * from "./reportsApi";

export async function fetchBurial(id: string): Promise<Burial> {
  return jsonResponse(
    await authorizedFetch(`${normalizeBaseUrl(apiBaseUrl)}/burials/${encodeURIComponent(id)}`),
    "Burial API",
    parseBurialResponse,
  );
}

export async function fetchMaintenanceRecord(id: string): Promise<MaintenanceRecord> {
  return jsonResponse<MaintenanceRecord>(
    await authorizedFetch(
      `${normalizeBaseUrl(apiBaseUrl)}/maintenance-records/${encodeURIComponent(id)}`,
    ),
    "Maintenance record API",
  );
}
