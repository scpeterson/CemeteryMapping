import { apiBaseUrl } from "../config/environment";
import {
  downloadFile,
  authorizedFetch,
  jsonRequest,
  jsonResponse,
  normalizeBaseUrl,
} from "./apiClient";
export const recoveryNames = {
  ownership_events: "Ownership events",
  owners: "Legacy owners",
  headstone_relationships: "Marker relationships",
  sections: "Sections",
  lots: "Lots and passageways",
  ownership_event_rights: "Ownership rights",
  monument_photo_contexts: "Observation photo links",
  source_person_record_links: "Person source links",
  gravesites: "Gravesites",
  headstones: "Markers",
  burials: "People",
  grave_features: "Features",
  maintenance_records: "Maintenance actions",
  monument_inspections: "Inspections",
  media_assets: "Photo records",
  headstone_media_assets: "Marker photo links",
  gravesite_media_assets: "Gravesite photo links",
  headstone_gravesites: "Marker gravesite links",
  source_person_records: "Person source records",
};
export type RecoveryKind = keyof typeof recoveryNames;
export type DeletedRecord = {
  id: string;
  label: string;
  deletedAt: string;
  deleteReason?: string;
  version: string;
  mergedInto?: string;
};
export type MergePerson = { id: string; label: string };
export type MergePreview = {
  sourceId: string;
  targetId: string;
  sourceName: string;
  targetName: string;
  gravesiteId: string;
  details: { label: string; source: string; target: string }[];
  referenceCounts: Record<string, number>;
  previewHash: string;
  blockers: string[];
};
const base = (cemeteryId: string) =>
  `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}`;
export async function fetchDeleted(
  cemeteryId: string,
  kind: RecoveryKind,
  q: string,
  offset: number,
) {
  return jsonResponse<DeletedRecord[]>(
    await authorizedFetch(
      `${base(cemeteryId)}/deleted-records?${new URLSearchParams({ kind, q, offset: String(offset), limit: "51" })}`,
    ),
    "Recovery API",
  );
}
export async function restoreRecord(
  cemeteryId: string,
  kind: RecoveryKind,
  record: DeletedRecord,
  reason: string,
) {
  return jsonResponse(
    await authorizedFetch(
      `${base(cemeteryId)}/deleted-records/${kind}/${record.id}/restore`,
      jsonRequest("POST", { expectedVersion: record.version, reason }),
    ),
    "Restore record API",
  );
}
export async function findMergePeople(cemeteryId: string, q: string) {
  return jsonResponse<MergePerson[]>(
    await authorizedFetch(`${base(cemeteryId)}/merge-people?${new URLSearchParams({ q })}`),
    "Merge people API",
  );
}
export async function previewMerge(cemeteryId: string, sourceId: string, targetId: string) {
  return jsonResponse<MergePreview>(
    await authorizedFetch(
      `${base(cemeteryId)}/person-merge-preview`,
      jsonRequest("POST", { sourceId, targetId }),
    ),
    "Merge preview API",
  );
}
export async function mergePeople(cemeteryId: string, preview: MergePreview, reason: string) {
  return jsonResponse<{ targetId: string }>(
    await authorizedFetch(
      `${base(cemeteryId)}/person-merges`,
      jsonRequest("POST", {
        sourceId: preview.sourceId,
        targetId: preview.targetId,
        previewHash: preview.previewHash,
        reason,
        acknowledge: true,
      }),
    ),
    "Merge people API",
  );
}
export async function downloadMergeEvidence(cemeteryId: string, id: string) {
  const { blob } = await downloadFile(
    `${base(cemeteryId)}/person-merges/${id}/evidence`,
    "Merge evidence API",
  );
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = "person-merge-evidence.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
