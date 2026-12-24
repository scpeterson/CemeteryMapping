import { createHeadstoneForGrave } from "./cemeteryHeadstoneMutations.mjs";
import { createHeadstoneGravesiteRelationship } from "./cemeteryHeadstoneGravesiteMutations.mjs";
import { fieldTransactionPool } from "./fieldOperationReceipts.mjs";
import { ConflictError } from "./requestValidation.mjs";

// Read the new row inside the transaction so defaults use its actual section and block.
async function monumentDefaults(client, graveUuid) {
  const {
    rows: [defaults],
  } = await client.query(
    `
    SELECT t.id AS "markerTypeId", s.id AS "markerScopeId", m.id AS "materialId", c.id AS "conditionId"
    FROM marker_types t, marker_scope_types s, marker_material_types m, headstone_condition_types c
    WHERE t.code = CASE WHEN gravesite_location_policy($1, 'flat_markers_only')
                             OR gravesite_location_policy($1, 'single_primary_marker')
                        THEN 'flat_marker' ELSE 'upright_headstone' END
      AND s.code='unknown' AND m.code='unknown' AND c.code='unknown'
      AND t.is_active AND s.is_active AND m.is_active AND c.is_active
    FOR SHARE OF t,s,m,c`,
    [graveUuid],
  );
  if (!defaults)
    throw new ConflictError(
      "Required monument defaults are unavailable. No gravesite was created.",
    );
  return defaults;
}

export async function saveGravesiteMonument(client, created, placement, actorUser, reason) {
  const pool = fieldTransactionPool(client);
  const options = { actorUser, reason, allowedCemeteryIds: [created.cemetery_id] };
  const saved = placement.createMonument
    ? await createHeadstoneForGrave(
        pool,
        created.cemetery_id,
        created.gravesite_id,
        {
          ...(await monumentDefaults(client, created.uuid)),
          headstoneId: "",
          relationshipType: "primary",
          relationshipNotes: "Created during gravesite creation.",
          latitude: placement.latitude,
          longitude: placement.longitude,
          inscriptionStatus: "not_recorded",
        },
        options,
      )
    : await createHeadstoneGravesiteRelationship(
        pool,
        placement.monumentId,
        {
          gravesiteId: created.uuid,
          relationshipType: "primary",
          notes: "Associated during gravesite creation.",
        },
        options,
      );
  if (!saved?.id)
    throw new ConflictError("Could not save the monument association. No gravesite was created.");
  return placement.monumentId ?? saved.id;
}

// A direct gravesite_uuid can surface the marker even without a relationship row.
// Verify the explicit link and keep the requested marker first on later retries.
export async function confirmGravesiteMonument(client, grave, monumentId) {
  if (!monumentId) return grave;
  const marker = grave.headstones.find((item) => item.id === monumentId);
  const link = await client.query(
    `SELECT id FROM headstone_gravesites
     WHERE headstone_uuid=$1 AND gravesite_uuid=$2
       AND relationship_type='primary' AND deleted_at IS NULL FOR SHARE`,
    [monumentId, grave.uuid],
  );
  if (!marker || !link.rowCount) {
    throw new ConflictError(
      "Could not confirm the primary monument link. Review the gravesite before retrying.",
    );
  }
  return { ...grave, headstones: [marker, ...grave.headstones.filter((item) => item !== marker)] };
}
