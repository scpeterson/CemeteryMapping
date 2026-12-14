import type { AreaGeometry, GeometryConfidence, GeometryType } from "./common";
import type { Owner, OwnershipEvent } from "./ownership";
import type { Burial } from "./burials";
import type { Headstone, HeadstoneSummary, NorthHillsLinkedEvidence } from "./markers";
import type { GraveFeature, MaintenanceRecord, MediaAsset } from "./evidence";

export type GraveStatus = "available" | "reserved" | "occupied" | "sold" | "needs_review" | "unknown";

export type GraveSpaceSummary = {
  locationPolicies?: Partial<Record<"no_gravesites" | "no_interactive_creation" | "flat_markers_only" | "single_primary_marker" | "casket_or_two_urns", boolean>>;
  stackGroup?: string;
  stackLevel?: number;
  stackTopLevel?: number;
  stackingAuthorizedOn?: string;
  stackingAuthorizationReference?: string;
  displayLabel?: string;
  labelAliases?: string[];
  id: string;
  cemeteryId: string;
  cemeteryName: string;
  section: string;
  lot: string;
  space: string;
  status: GraveStatus;
  hasVeteran?: boolean;
  geometryType?: GeometryType;
  geometrySource?: string;
  geometryConfidence?: GeometryConfidence;
  geometryNotes?: string;
  geometry: AreaGeometry;
};

export type GraveSpace = GraveSpaceSummary & {
  approvedExceptions?: {
    burial: { ashesOnly: number; ashesWithCasket: number } | null;
    markerWidth: number | null;
  };
  canManageExceptions?: boolean;
  canUploadDeeds?: boolean;
  hasDeedDocument?: boolean;
  uuid?: string;
  version: string;
  name: string;
  cost?: number;
  lotAreaType?: "lot" | "passageway";
  lotGeometryType?: GeometryType;
  lotGeometrySource?: string;
  lotGeometryConfidence?: GeometryConfidence;
  lotGeometryNotes?: string;
  owners: Owner[];
  currentOwnerIds: string[];
  burials: Burial[];
  headstones: Headstone[];
  features: GraveFeature[];
  maintenanceRecords: MaintenanceRecord[];
  northHillsEvidence: NorthHillsLinkedEvidence[];
  mediaAssets: MediaAsset[];
  ownershipHistory: OwnershipEvent[];
  notes?: string;
};

export type SaveGraveSpaceInput = {
  stackGroup?: string;
  stackLevel?: number | null;
  stackingAuthorizedOn?: string;
  stackingAuthorizationReference?: string;
  expectedVersion: string;
  name: string;
  status: GraveStatus;
  cost: string;
  reason?: string;
};

export type CreateGraveSpaceInput = {
  status: GraveStatus;
  cost: string;
  latitude: number;
  longitude: number;
  anchorMode?: "gravesite" | "monument";
  monumentId?: string;
  reason?: string;
};

export type CemeterySection = {
  id: string;
  cemeteryId: string;
  name: string;
  alternateNames: string[];
  geometry: AreaGeometry;
};

export type LocationReference = { source: string; worksheet: string; cell: string; interpretationNote?: string; originalText: string };

export type CemeteryLot = {
  areaType?: "lot" | "passageway";
  locationReferences?: LocationReference[];
  id: string;
  uuid?: string;
  cemeteryId: string;
  name: string;
  section: string;
  block?: string;
  burialUseStatus?: "standard" | "non_burial" | "partially_restricted";
  burialUseNotes?: string;
  geometryType?: GeometryType;
  geometrySource?: string;
  geometryConfidence?: GeometryConfidence;
  geometryNotes?: string;
  geometry: AreaGeometry;
};

export type LotRestrictedArea = {
  id: string;
  lotId: string;
  cemeteryId: string;
  lotName: string;
  restrictionType: "non_burial" | "no_gravesites_or_markers";
  name: string;
  notes?: string;
  geometry: AreaGeometry;
};

export type CemeteryData = {
  boundary?: GeoJSON.Feature<AreaGeometry, { id?: string; name: string }>;
  boundaries?: GeoJSON.Feature<AreaGeometry, { id?: string; name: string }>[];
  sections: CemeterySection[];
  lots: CemeteryLot[];
  lotRestrictedAreas?: LotRestrictedArea[];
  graves: GraveSpaceSummary[];
  headstones: HeadstoneSummary[];
};

export type SearchMatch = {
  grave: GraveSpaceSummary;
  reasons: string[];
};

export type LotSearchMatch = {
  lot: CemeteryLot;
  reasons: string[];
};

export type MonumentSearchMatch = {
  headstone: HeadstoneSummary;
  reasons: string[];
};

export type CemeterySearchMatch = SearchMatch | LotSearchMatch | MonumentSearchMatch;

export type GraveOverviewSummary = {
  id: string;
  cemeteryId: string;
  burials: Pick<Burial, "id" | "person" | "recordStatusCode" | "recordStatusLabel">[];
  owners: Pick<Owner, "id" | "displayName" | "firstName" | "lastName">[];
  currentOwnerIds: string[];
};
