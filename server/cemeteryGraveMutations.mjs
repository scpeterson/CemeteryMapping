import {
  beginFieldOperation,
  completeFieldOperation,
  fieldRequestHash,
} from "./fieldOperationReceipts.mjs";
import { headstoneCemeteryIdSql, headstoneCemeteryJoinsSql } from "./headstoneCemeterySql.mjs";
import {
  confirmGravesiteMonument,
  monumentDefaults,
  saveGravesiteMonument,
} from "./gravesiteMonument.mjs";
import { saveGraveStack } from "./graveStacks.mjs";
import { BadRequestError, ConflictError } from "./requestValidation.mjs";
import { withAuditContext } from "./auditContext.mjs";
import { auditEventIdForMutation } from "./cemeteryAudit.mjs";
import { selectGraveUpdateState } from "./cemeteryMutationTargets.mjs";

async function selectGraveMutationState(client, cemeteryId, gravesiteId) {
  const result = await client.query(
    `
      SELECT
        id::text AS uuid,
        cemetery_id::text,
        gravesite_id,
        deleted_at,
        deleted_by::text,
        delete_reason,
        updated_at
      FROM gravesites
      WHERE cemetery_id = $1
        AND gravesite_id = $2
      FOR UPDATE
    `,
    [cemeteryId, gravesiteId],
  );

  return result.rows[0];
}

export async function updateGraveSpaceMutation(
  pool,
  cemeteryId,
  gravesiteId,
  graveSpace,
  { actorUser, reason, allowedCemeteryIds } = {},
  loadDetailedGrave,
) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    const existing = await selectGraveUpdateState(client, cemeteryId, gravesiteId);
    if (!existing) {
      return rollback(undefined);
    }
    if (Array.isArray(allowedCemeteryIds) && !allowedCemeteryIds.includes(existing.cemetery_id)) {
      return rollback(undefined);
    }

    // The row lock serializes writers; the version check also rejects forms
    // loaded before an earlier writer committed.
    if (!graveSpace.expectedVersion || graveSpace.expectedVersion !== existing.version)
      throw new ConflictError();

    await saveGraveStack(client, existing, graveSpace.stack, actorUser);

    const updateResult = await client.query(
      `
        UPDATE gravesites
        SET name = $2,
            status_type_id = (
              SELECT id
              FROM gravesite_status_types
              WHERE code = $3
            ),
            cost = $4::numeric
        WHERE id = $1
        RETURNING
          id::text AS uuid,
          cemetery_id::text,
          name,
          gravesite_id,
          status_type_id::text,
          (
            SELECT code
            FROM gravesite_status_types
            WHERE id = gravesites.status_type_id
          ) AS status,
          cost,
          updated_at
      `,
      [existing.uuid, graveSpace.name || null, graveSpace.status, graveSpace.cost ?? null],
    );
    const updatedState = updateResult.rows[0];
    const auditEventId = await auditEventIdForMutation(client, {
      actorUser,
      action: "update",
      targetTable: "gravesites",
      targetRecordId: existing.uuid,
      previousValues: existing,
      newValues: updatedState,
      reason,
    });

    const detailedGrave = await loadDetailedGrave(client, cemeteryId, gravesiteId);

    return { ...detailedGrave, auditEventId };
  });
}

export async function createGraveSpaceMutation(
  pool,
  cemeteryId,
  graveSpace,
  { actorUser, reason, allowedCemeteryIds } = {},
  loadDetailedGrave,
) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    if (Array.isArray(allowedCemeteryIds) && !allowedCemeteryIds.includes(cemeteryId))
      return undefined;
    const { operationId } = graveSpace;
    if (operationId) {
      const receipt = await beginFieldOperation(
        client,
        actorUser,
        operationId,
        fieldRequestHash({ kind: "create-gravesite", cemeteryId, graveSpace }),
      );
      if (receipt.replayed) {
        const grave = await loadDetailedGrave(client, cemeteryId, receipt.response.id);
        if (grave?.uuid !== receipt.response.uuid)
          throw new ConflictError("The previously created gravesite is no longer available.");
        return confirmGravesiteMonument(client, grave, receipt.response.monumentId);
      }
    }
    const defaults = graveSpace.createMonument ? await monumentDefaults(client) : undefined;
    if (graveSpace.monumentId) {
      const monumentResult = await client.query(
        `SELECT ST_X(headstones.geometry) AS longitude, ST_Y(headstones.geometry) AS latitude,
                NULLIF(headstones.source_properties->'MonumentOrientation'->>'bearingDegrees', '')::double precision AS bearing_degrees
         FROM headstones ${headstoneCemeteryJoinsSql}
         WHERE headstones.id = $1 AND ${headstoneCemeteryIdSql} = $2 AND headstones.deleted_at IS NULL
           AND headstones.geometry IS NOT NULL FOR UPDATE OF headstones`,
        [graveSpace.monumentId, cemeteryId],
      );
      if (!monumentResult.rowCount) return rollback({ invalid: "monument_not_found" });
      graveSpace = {
        ...graveSpace,
        longitude: Number(monumentResult.rows[0].longitude),
        latitude: Number(monumentResult.rows[0].latitude),
        bearingDegrees: monumentResult.rows[0].bearing_degrees,
        anchorMode: "monument",
      };
    }
    const sectionResult = await client.query(
      `SELECT section_id, name FROM sections WHERE cemetery_id = $1 AND deleted_at IS NULL
       AND ST_Covers(geometry, ST_SetSRID(ST_MakePoint($2, $3), 4326))
       ORDER BY ST_Area(geometry::geography) LIMIT 1`,
      [cemeteryId, graveSpace.longitude, graveSpace.latitude],
    );
    if (!sectionResult.rowCount) return rollback({ invalid: "no_section" });
    const section = String(
      sectionResult.rows[0].name ?? sectionResult.rows[0].section_id ?? "",
    ).trim();
    const lotResult = await client.query(
      `SELECT resolve_location_policy(cemetery_id, $4::uuid, block_uuid, 'no_interactive_creation')
         OR resolve_location_policy(cemetery_id, $4::uuid, block_uuid, 'no_gravesites') AS creation_prohibited
       FROM lots WHERE cemetery_id = $1 AND deleted_at IS NULL AND burial_use_status <> 'non_burial'
       AND ST_Covers(geometry, ST_SetSRID(ST_MakePoint($2, $3), 4326)) ORDER BY ST_Area(geometry::geography), id LIMIT 1`,
      [cemeteryId, graveSpace.longitude, graveSpace.latitude, sectionResult.rows[0].section_id],
    );
    if (!lotResult.rowCount) return rollback({ invalid: "no_burial_lot" });
    if (lotResult.rows[0].creation_prohibited)
      return rollback({ invalid: "section_not_allowed", section });
    // IDs are unique across the cemetery, including retained soft-deleted rows.
    // Lock in a separate statement so the allocation below sees commits from a
    // concurrent creator after waiting (the pool uses READ COMMITTED).
    await client.query(
      "SELECT pg_advisory_xact_lock(hashtextextended('gravesite-id:' || $1::text, 0))",
      [cemeteryId],
    );
    const result = await client.query(
      `
        WITH next_number AS (
          SELECT COALESCE(MAX(GREATEST(
            (regexp_match(grave_id, '^([0-9]+)'))[1]::numeric,
            (regexp_match(gravesite_id, '^TLC-GPS-([0-9]+)$'))[1]::numeric
          )), 0) + 1 AS number
          FROM gravesites
          WHERE cemetery_id = $1
        ), next_identifier AS (
          SELECT LPAD(number::text, GREATEST(4, LENGTH(number::text)), '0') AS identifier FROM next_number
        ), selected_section AS (
          SELECT section_id
          FROM sections
          WHERE cemetery_id = $1 AND section_id = $10::uuid AND deleted_at IS NULL
          ORDER BY section_id
          LIMIT 1
        ), selected_lot AS (
          SELECT lots.id, lots.lot_id, lots.block_uuid, lots.block_id
          FROM lots
          WHERE lots.cemetery_id = $1 AND lots.deleted_at IS NULL
            AND lots.burial_use_status <> 'non_burial'
            AND ST_Covers(lots.geometry, ST_SetSRID(ST_MakePoint($6, $7), 4326))
          ORDER BY ST_Area(lots.geometry::geography), lots.id
          LIMIT 1
        )
        INSERT INTO gravesites (
          cemetery_id, section_uuid, section_id, lot_uuid, lot_id, block_uuid, block_id, grave_id, gravesite_id, name,
          status_type_id, cost, width_feet, length_feet, geometry,
          geometry_type, geometry_source, geometry_confidence, geometry_notes
        )
        VALUES (
          $1, (SELECT section_id FROM selected_section), $2, (SELECT id FROM selected_lot), (SELECT lot_id FROM selected_lot), (SELECT block_uuid FROM selected_lot), (SELECT block_id FROM selected_lot),
          (SELECT identifier FROM next_identifier),
          'TLC-GPS-' || (SELECT identifier FROM next_identifier), NULLIF($3, ''),
          (SELECT id FROM gravesite_status_types WHERE code = $4), $5::numeric,
          4, 10,
          CASE WHEN $8 = 'monument' AND $9::double precision IS NOT NULL THEN
            ST_MakePolygon(ST_MakeLine(ARRAY[
              ST_Project(ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, (4 * 0.3048) / 2, radians($9 - 90))::geometry,
              ST_Project(ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, (4 * 0.3048) / 2, radians($9 - 90) + radians(180))::geometry,
              ST_Project(ST_Project(ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, (4 * 0.3048) / 2, radians($9 - 90) + radians(180)), 10 * 0.3048, radians($9))::geometry,
              ST_Project(ST_Project(ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, (4 * 0.3048) / 2, radians($9 - 90)), 10 * 0.3048, radians($9))::geometry,
              ST_Project(ST_SetSRID(ST_MakePoint($6, $7), 4326)::geography, (4 * 0.3048) / 2, radians($9 - 90))::geometry
            ]))
          ELSE ST_SetSRID(ST_MakeEnvelope(
            CASE WHEN $8 = 'monument' THEN $6 ELSE $6 - ((10 * 0.3048) / (2 * 111320 * GREATEST(ABS(COS(RADIANS($7))), 0.01))) END,
            $7 - ((4 * 0.3048) / 2 / 111320),
            CASE WHEN $8 = 'monument' THEN $6 + ((10 * 0.3048) / (111320 * GREATEST(ABS(COS(RADIANS($7))), 0.01))) ELSE $6 + ((10 * 0.3048) / (2 * 111320 * GREATEST(ABS(COS(RADIANS($7))), 0.01))) END,
            $7 + ((4 * 0.3048) / 2 / 111320)
          ), 4326) END,
          'operational', 'manual', 'draft', 'Created from map placement'
        )
        RETURNING id::text AS uuid, cemetery_id::text, gravesite_id, updated_at
      `,
      [
        cemeteryId,
        section,
        null,
        graveSpace.status,
        graveSpace.cost || null,
        graveSpace.longitude,
        graveSpace.latitude,
        graveSpace.anchorMode || "gravesite",
        graveSpace.bearingDegrees ?? null,
        sectionResult.rows[0].section_id,
      ],
    );
    const created = result.rows[0];
    await auditEventIdForMutation(client, {
      actorUser,
      action: "create",
      targetTable: "gravesites",
      targetRecordId: created.uuid,
      previousValues: null,
      newValues: created,
      reason,
    });
    const monumentId =
      defaults || graveSpace.monumentId
        ? await saveGravesiteMonument(client, created, graveSpace, defaults, actorUser, reason)
        : undefined;
    const detailedGrave = await loadDetailedGrave(client, cemeteryId, created.gravesite_id);
    if (!detailedGrave) throw new ConflictError("Could not load the new gravesite.");
    const response = await confirmGravesiteMonument(
      client,
      { ...detailedGrave, uuid: created.uuid },
      monumentId,
    );
    if (operationId)
      await completeFieldOperation(client, actorUser, operationId, {
        id: created.gravesite_id,
        uuid: created.uuid,
        monumentId,
      });
    return response;
  });
}

export async function updateGraveLotAssignment(
  pool,
  cemeteryId,
  gravesiteId,
  lotId,
  { actorUser, reason, allowedCemeteryIds, lotUuid } = {},
) {
  let selectedLotLabel;
  try {
    return await withAuditContext(
      pool,
      { actorUser, reason: reason ?? "Gravesite lot assignment update" },
      async (client, rollback) => {
        if (Array.isArray(allowedCemeteryIds) && !allowedCemeteryIds.includes(cemeteryId))
          return rollback(undefined);
        const lotResult =
          lotUuid || lotId
            ? await client.query(
                `SELECT id, lot_id, section_id, section_uuid, block_id, block_uuid, burial_use_status, area_type FROM lots
            WHERE cemetery_id=$1 AND ${lotUuid ? "id=$2::uuid" : "lot_id=$2"} AND deleted_at IS NULL`,
                [cemeteryId, lotUuid || lotId],
              )
            : {
                rows: [
                  {
                    id: null,
                    lot_id: null,
                    section_id: null,
                    section_uuid: null,
                    block_id: null,
                    block_uuid: null,
                  },
                ],
              };
        if (!lotResult.rows.length) return rollback({ invalid: "lot_not_found" });
        if (lotResult.rows.length > 1)
          throw new BadRequestError(
            "This lot number occurs in more than one section. Reload and select the section-specific lot.",
          );
        const lot = lotResult.rows[0];
        selectedLotLabel = [lot.section_id, lot.lot_id].filter(Boolean).join("-");
        if (lot.burial_use_status === "non_burial")
          throw new ConflictError(
            `Lot ${[lot.section_id, lot.lot_id].filter(Boolean).join("-")} cannot contain gravesites or markers.`,
          );
        const result = await client.query(
          `UPDATE gravesites SET lot_uuid=$3::uuid, lot_id=$4, section_id=COALESCE($5::text, section_id),
           section_uuid=CASE WHEN $3::uuid IS NULL THEN section_uuid ELSE $6::uuid END,
           block_id=CASE WHEN $3::uuid IS NULL THEN block_id ELSE $7::text END,
           block_uuid=CASE WHEN $3::uuid IS NULL THEN block_uuid ELSE $8::uuid END, updated_at=now()
         WHERE cemetery_id=$1 AND gravesite_id=$2 AND deleted_at IS NULL RETURNING gravesite_id, lot_id, section_id`,
          [
            cemeteryId,
            gravesiteId,
            lot.id,
            lot.lot_id,
            lot.section_id,
            lot.section_uuid,
            lot.block_id,
            lot.block_uuid,
          ],
        );
        if (!result.rowCount) return rollback(undefined);
        return {
          id: gravesiteId,
          lotId: result.rows[0].lot_id ?? "",
          areaType: lot.area_type ?? "lot",
          section: result.rows[0].section_id ?? "",
        };
      },
    );
  } catch (error) {
    if (error.code === "23514" && error.where?.includes("enforce_lot_gravesite_limit")) {
      throw new ConflictError(
        `Lot ${selectedLotLabel} already has the maximum of five active gravesites. Review its existing assignments before adding another.`,
      );
    }
    if (error.code === "23514" && error.where?.includes("enforce_lot_burial_use_restrictions"))
      throw new ConflictError(error.message);
    throw error;
  }
}

export async function softDeleteGraveSpace(
  pool,
  cemeteryId,
  gravesiteId,
  { actorUser, reason } = {},
) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    const existing = await selectGraveMutationState(client, cemeteryId, gravesiteId);
    if (!existing) {
      return rollback(undefined);
    }

    if (existing.deleted_at) {
      return {
        graveSpaceId: existing.gravesite_id,
        cemeteryId: existing.cemetery_id,
        deletedAt: existing.deleted_at,
        alreadyDeleted: true,
      };
    }

    const updateResult = await client.query(
      `
        UPDATE gravesites
        SET deleted_at = now(),
            deleted_by = $3::uuid,
            delete_reason = $2
        WHERE id = $1
        RETURNING id::text AS uuid, gravesite_id, deleted_at, deleted_by::text, delete_reason, updated_at
      `,
      [existing.uuid, reason, actorUser?.id ?? null],
    );
    const updated = updateResult.rows[0];
    const auditEventId = await auditEventIdForMutation(client, {
      actorUser,
      action: "soft_delete",
      targetTable: "gravesites",
      targetRecordId: existing.uuid,
      previousValues: existing,
      newValues: updated,
      reason,
    });

    return {
      graveSpaceId: updated.gravesite_id,
      cemeteryId: existing.cemetery_id,
      deletedAt: updated.deleted_at,
      auditEventId,
      alreadyDeleted: false,
    };
  });
}

export async function restoreGraveSpace(pool, cemeteryId, gravesiteId, { actorUser, reason } = {}) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    const existing = await selectGraveMutationState(client, cemeteryId, gravesiteId);
    if (!existing) {
      return rollback(undefined);
    }

    if (!existing.deleted_at) {
      return {
        graveSpaceId: existing.gravesite_id,
        cemeteryId: existing.cemetery_id,
        restored: true,
        alreadyActive: true,
      };
    }

    const updateResult = await client.query(
      `
        UPDATE gravesites
        SET deleted_at = NULL,
            deleted_by = NULL,
            delete_reason = NULL
        WHERE id = $1
        RETURNING id::text AS uuid, gravesite_id, deleted_at, deleted_by::text, delete_reason, updated_at
      `,
      [existing.uuid],
    );
    const updated = updateResult.rows[0];
    const auditEventId = await auditEventIdForMutation(client, {
      actorUser,
      action: "restore",
      targetTable: "gravesites",
      targetRecordId: existing.uuid,
      previousValues: existing,
      newValues: updated,
      reason,
    });

    return {
      graveSpaceId: updated.gravesite_id,
      cemeteryId: existing.cemetery_id,
      restored: true,
      auditEventId,
      alreadyActive: false,
    };
  });
}
