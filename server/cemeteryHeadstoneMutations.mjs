import {
  beginFieldOperation,
  completeFieldOperation,
  fieldRequestHash,
} from "./fieldOperationReceipts.mjs";
import { assertRecordVersion } from "./recordVersions.mjs";
import {
  deleteMonumentInspections,
  insertMonumentInspections,
  updateMonumentInspections,
  assertInspectionEditor,
  inspectionFieldsChanged,
} from "./monumentInspections.mjs";
import { BadRequestError, ConflictError } from "./requestValidation.mjs";
import {
  validateFaceReferences,
  validateMarkerFaces,
  validateFacesRevision,
} from "./markerFaces.mjs";
import { withAuditContext } from "./auditContext.mjs";
import { auditEventIdForMutation } from "./cemeteryAudit.mjs";
import { selectHeadstoneById } from "./cemeteryHeadstoneQueries.mjs";
import { toHeadstone } from "./cemeteryMappers.mjs";
import {
  selectGraveUpdateState,
  selectHeadstoneMutationState,
} from "./cemeteryMutationTargets.mjs";
import { recordReviewColumnsSql } from "./cemeterySchema.mjs";

export async function updateHeadstone(
  pool,
  id,
  headstone,
  { actorUser, reason, allowedCemeteryIds } = {},
) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    const existing = await selectHeadstoneMutationState(client, id);
    if (!existing) {
      return rollback(undefined);
    }
    if (Array.isArray(allowedCemeteryIds) && !allowedCemeteryIds.includes(existing.cemetery_id)) {
      return rollback(undefined);
    }

    if (
      headstone.deletedInspections?.length ||
      headstone.inspectionChangesOnly ||
      headstone.newInspections?.length ||
      headstone.updatedInspections?.length
    )
      assertInspectionEditor(actorUser, existing.cemetery_id);
    if (headstone.deletedInspections?.length && !headstone.inspectionChangesOnly)
      throw new BadRequestError("Delete inspections separately from marker changes.");
    if (headstone.inspectionChangesOnly) {
      await deleteMonumentInspections(client, id, headstone.deletedInspections);
      await insertMonumentInspections(client, id, headstone.newInspections);
      await updateMonumentInspections(client, id, headstone.updatedInspections);
      return toHeadstone(await selectHeadstoneById(client, id));
    }

    assertRecordVersion(existing.version, headstone.expectedVersion);
    if (actorUser && inspectionFieldsChanged(existing, headstone))
      assertInspectionEditor(actorUser, existing.cemetery_id);

    if (
      headstone.faces === undefined &&
      existing.faces?.length > 1 &&
      (headstone.inscription || null) !== existing.inscription
    ) {
      throw new BadRequestError(
        "Edit individual marker faces instead of the combined inscription.",
      );
    }
    if (headstone.faces !== undefined) {
      headstone.faces = validateMarkerFaces(headstone.faces);
      const revision = validateFacesRevision(headstone.facesRevision);
      if (existing.faces_revision !== revision) {
        throw new ConflictError(
          "Marker faces changed since you opened the editor. Reload the marker before saving.",
        );
      }
      await validateFaceReferences(client, id, headstone.faces);
    }

    const reviewedBy = actorUser?.email ?? actorUser?.displayName ?? actorUser?.subject ?? "";

    const reviewReturnSql = recordReviewColumnsSql("headstones");
    const reviewAssignments = `,
            data_confidence = $16,
            review_status = $17,
            review_notes = NULLIF($18, ''),
            source_conflict = $19::boolean,
            reviewed_by = CASE WHEN $17 = 'reviewed' THEN NULLIF($20, '') ELSE reviewed_by END,
            reviewed_at = CASE
              WHEN $17 = 'reviewed' AND headstones.review_status <> 'reviewed' THEN now()
              WHEN $17 = 'reviewed' THEN COALESCE(reviewed_at, now())
              ELSE reviewed_at
            END`;
    const updateValues = [
      id,
      headstone.markerTypeId,
      headstone.materialId,
      headstone.conditionId,
      headstone.vaseTypeId || "",
      headstone.vaseMaterialId || "",
      headstone.vasePlacementId || "",
      headstone.vaseNotes || null,
      headstone.conditionNotes || null,
      headstone.inscription || null,
      headstone.designNotes || null,
      headstone.photoUrl || null,
      headstone.lastInspectedAt || null,
      JSON.stringify({
        nhgInclusion: headstone.nhgInclusion || "not_checked",
        verificationSourceType: headstone.provenanceVerificationSource || "manual_review",
        verifiedAt: headstone.provenanceVerifiedAt || null,
      }),
      headstone.markerScopeId,
    ];

    updateValues.push(
      headstone.dataConfidence || "unknown",
      headstone.reviewStatus || "unreviewed",
      headstone.reviewNotes || "",
      Boolean(headstone.sourceConflict),
      reviewedBy,
      headstone.faces === undefined ? null : JSON.stringify(headstone.faces),
      headstone.inscriptionStatus ?? null,
      headstone.currentLegibility ?? null,
      headstone.historicalTranscriptions === undefined
        ? null
        : JSON.stringify(headstone.historicalTranscriptions),
      headstone.orientationBearingDegrees === undefined ||
        headstone.orientationBearingDegrees === ""
        ? null
        : Number(headstone.orientationBearingDegrees),
      JSON.stringify(headstone.dimensions ?? {}),
    );

    const updateResult = await client.query(
      `
        UPDATE headstones
        SET marker_type_id = $2::uuid,
            width_inches = CASE WHEN $26::jsonb ? 'width' THEN ($26::jsonb->>'width')::numeric ELSE width_inches END,
            height_inches = CASE WHEN $26::jsonb ? 'height' THEN ($26::jsonb->>'height')::numeric ELSE height_inches END,
            depth_inches = CASE WHEN $26::jsonb ? 'depth' THEN ($26::jsonb->>'depth')::numeric ELSE depth_inches END,
            rise_inches = CASE WHEN $26::jsonb ? 'rise' THEN ($26::jsonb->>'rise')::numeric ELSE rise_inches END,
            marker_scope_type_id = $15::uuid,
            material_type_id = $3::uuid,
            condition_type_id = $4::uuid,
            vase_type_id = NULLIF($5, '')::uuid,
            vase_material_type_id = NULLIF($6, '')::uuid,
            vase_placement_type_id = NULLIF($7, '')::uuid,
            vase_notes = $8,
            condition_notes = $9,
            faces = COALESCE($21::jsonb, faces),
            inscription = CASE WHEN $21::jsonb IS NULL THEN $10 ELSE inscription END,
            inscription_status = CASE WHEN $21::jsonb IS NULL THEN COALESCE($22, inscription_status) ELSE inscription_status END,
            current_legibility = CASE WHEN $21::jsonb IS NULL THEN COALESCE($23, current_legibility) ELSE current_legibility END,
            historical_transcriptions = COALESCE($24::jsonb, historical_transcriptions),
            design_notes = $11,
            photo_url = $12,
            last_inspected_at = $13::date,
            source_properties = COALESCE(source_properties, '{}'::jsonb)
              || jsonb_build_object(
                'NormalizedProvenance',
                COALESCE(source_properties->'NormalizedProvenance', '{}'::jsonb) || $14::jsonb
              )
              || jsonb_build_object(
                'MonumentOrientation',
                jsonb_build_object('bearingDegrees', $25::numeric, 'source', 'manual review')
              )${reviewAssignments}
        WHERE id = $1
        RETURNING
          id::text,
          headstone_id,
          width_inches, height_inches, depth_inches, rise_inches,
          xmin::text AS version,
          marker_type_id::text,
          (SELECT code FROM marker_types WHERE marker_types.id = headstones.marker_type_id) AS marker_type_code,
          marker_scope_type_id::text,
          (SELECT code FROM marker_scope_types WHERE marker_scope_types.id = headstones.marker_scope_type_id) AS marker_scope_code,
          material_type_id::text,
          (SELECT code FROM marker_material_types WHERE marker_material_types.id = headstones.material_type_id) AS material_type_code,
          condition_type_id::text,
          (SELECT code FROM headstone_condition_types WHERE headstone_condition_types.id = headstones.condition_type_id) AS condition,
          vase_type_id::text,
          (SELECT code FROM headstone_vase_types WHERE headstone_vase_types.id = headstones.vase_type_id) AS vase_type_code,
          vase_material_type_id::text,
          (SELECT code FROM headstone_vase_material_types WHERE headstone_vase_material_types.id = headstones.vase_material_type_id) AS vase_material_type_code,
          vase_placement_type_id::text,
          (SELECT code FROM headstone_vase_placement_types WHERE headstone_vase_placement_types.id = headstones.vase_placement_type_id) AS vase_placement_type_code,
          vase_notes,
          condition_notes,
          inscription,
          inscription_status,
          current_legibility,
          historical_transcriptions,
          faces,
          faces_revision,
          design_notes,
          photo_url,
          last_inspected_at,
          source_properties,
          ${reviewReturnSql},
          updated_at
      `,
      updateValues,
    );
    const updatedState = updateResult.rows[0];
    let burialNhgPropagation;
    if (headstone.applyNhgInclusionToBurials) {
      const associatedResult = await client.query(
        `
          SELECT COUNT(DISTINCT burials.id)::int AS count
          FROM burials
          JOIN headstone_burials
            ON headstone_burials.burial_uuid = burials.id
           AND headstone_burials.deleted_at IS NULL
          WHERE headstone_burials.headstone_uuid = $1
            AND burials.deleted_at IS NULL
        `,
        [id],
      );
      const propagatedResult = await client.query(
        `
          UPDATE burials
          SET
            source_properties = COALESCE(burials.source_properties, '{}'::jsonb)
              || jsonb_build_object(
                'NormalizedProvenance',
                COALESCE(burials.source_properties->'NormalizedProvenance', '{}'::jsonb)
                  || jsonb_build_object(
                    'nhgInclusion', $2::text,
                    'verificationSourceType', $3::text,
                    'verifiedAt', NULLIF($4::text, '')
                  )
              ),
            notes = CASE
              WHEN $2::text = 'not_listed' THEN concat_ws(
                ' ',
                NULLIF(
                  regexp_replace(
                    COALESCE(burials.notes, ''),
                    'North Hills Genealogists section: [^.]+[.] North Hills Genealogists row: 0[.]',
                    '',
                    'g'
                  ),
                  ''
                ),
                CASE
                  WHEN COALESCE(burials.notes, '') ILIKE '%Not listed in the North Hills Genealogists book.%' THEN NULL
                  ELSE 'Not listed in the North Hills Genealogists book. Status propagated from the associated marker.'
                END
              )
              ELSE burials.notes
            END,
            review_status = 'reviewed',
            review_notes = concat_ws(
              ' ',
              NULLIF(burials.review_notes, ''),
              CASE
                WHEN COALESCE(burials.review_notes, '') ILIKE '%NHG inclusion status propagated from marker%' THEN NULL
                ELSE 'NHG inclusion status propagated from marker.'
              END
            ),
            reviewed_by = NULLIF($5::text, ''),
            reviewed_at = now(),
            updated_at = now()
          FROM headstone_burials
          WHERE headstone_burials.headstone_uuid = $1
            AND headstone_burials.burial_uuid = burials.id
            AND headstone_burials.deleted_at IS NULL
            AND burials.deleted_at IS NULL
            AND NOT EXISTS (
              SELECT 1
              FROM north_hills_ocr_entry_headstone_links evidence
              WHERE evidence.headstone_uuid = $1
                AND evidence.status = 'linked'
            )
            AND NOT EXISTS (
              SELECT 1
              FROM source_person_record_links source_link
              JOIN source_person_records source_record
                ON source_record.id = source_link.source_person_record_id
              WHERE source_link.burial_uuid = burials.id
                AND source_link.link_type = 'matched'
                AND (
                  source_record.north_hills_ocr_entry_id IS NOT NULL
                  OR source_record.north_hills_ocr_source_fact_id IS NOT NULL
                )
            )
          RETURNING burials.id
        `,
        [
          id,
          headstone.nhgInclusion,
          headstone.provenanceVerificationSource,
          headstone.provenanceVerifiedAt || "",
          reviewedBy,
        ],
      );
      const associatedCount = Number(associatedResult.rows[0]?.count ?? 0);
      burialNhgPropagation = {
        updated: propagatedResult.rows.length,
        skipped: Math.max(0, associatedCount - propagatedResult.rows.length),
      };
    }
    const auditEventId = await auditEventIdForMutation(client, {
      actorUser,
      action: "update",
      targetTable: "headstones",
      targetRecordId: id,
      previousValues: existing,
      newValues: updatedState,
      reason,
    });
    await insertMonumentInspections(client, id, headstone.newInspections);
    await updateMonumentInspections(client, id, headstone.updatedInspections);
    const updated = await selectHeadstoneById(client, id);

    return { ...toHeadstone(updated), auditEventId, burialNhgPropagation };
  });
}

export async function createHeadstoneForGrave(
  pool,
  cemeteryId,
  gravesiteId,
  headstone,
  { actorUser, reason, allowedCemeteryIds } = {},
) {
  return withAuditContext(pool, { actorUser, reason }, async (client, rollback) => {
    const grave = await selectGraveUpdateState(client, cemeteryId, gravesiteId);
    if (!grave) {
      return rollback(undefined);
    }
    if (Array.isArray(allowedCemeteryIds) && !allowedCemeteryIds.includes(grave.cemetery_id)) {
      return rollback({ forbidden: true });
    }

    // Combined gravesite creation already has an outer receipt. Standalone
    // requests have their own ID and must recheck access before every replay.
    const { operationId } = headstone;
    if (operationId) {
      const hash = fieldRequestHash({
        kind: "create-marker",
        cemeteryId,
        gravesiteId,
        graveUuid: grave.uuid,
        headstone,
      });
      const receipt = await beginFieldOperation(client, actorUser, operationId, hash);
      if (receipt.replayed) {
        const { markerId } = receipt.response;
        const state = await selectHeadstoneMutationState(client, markerId);
        if (state?.cemetery_id !== grave.cemetery_id)
          throw new ConflictError(
            "The previously created marker is no longer available at this cemetery.",
          );
        const marker = await selectHeadstoneById(client, markerId);
        if (!marker?.gravesite_relationships?.some((link) => link.gravesiteUuid === grave.uuid))
          throw new ConflictError(
            "The previously created marker is no longer linked to this gravesite. Review the record before continuing.",
          );
        return toHeadstone(marker);
      }
    }

    const insertResult = await client.query(
      `
        INSERT INTO headstones (
          gravesite_uuid,
          headstone_id,
          marker_type,
          marker_type_id,
          material_type_id,
          condition_type_id,
          latitude,
          longitude,
          geometry,
          condition_notes,
          inscription,
          inscription_status,
          current_legibility,
          historical_transcriptions,
          design_notes,
          photo_url,
          last_inspected_at,
          data_confidence,
          review_status,
          review_notes,
          source_conflict,
          source_properties,
          marker_scope_type_id,
          width_inches, height_inches, depth_inches, rise_inches,
          updated_at
        )
        VALUES (
          $1,
          $2,
          'headstone',
          $3::uuid,
          $4::uuid,
          $5::uuid,
          $6::numeric,
          $7::numeric,
          CASE
            WHEN $6::numeric IS NULL OR $7::numeric IS NULL THEN NULL
            ELSE ST_SetSRID(ST_MakePoint($7::double precision, $6::double precision), 4326)::geometry(Point, 4326)
          END,
          NULLIF($8, ''),
          NULLIF($9, ''),
          $21,
          COALESCE($22, 'unknown'),
          COALESCE($23::jsonb, '[]'::jsonb),
          NULLIF($10, ''),
          NULLIF($11, ''),
          NULLIF($12, '')::date,
          $13,
          $14,
          NULLIF($15, ''),
          $16::boolean,
          jsonb_build_object(
            'NormalizedProvenance',
            jsonb_build_object(
              'nhgInclusion', $17::text,
              'verificationSourceType', $18::text,
              'verifiedAt', NULLIF($19, '')
            )
          ),
          $20::uuid,
          ($24::jsonb->>'width')::numeric, ($24::jsonb->>'height')::numeric,
          ($24::jsonb->>'depth')::numeric, ($24::jsonb->>'rise')::numeric,
          now()
        )
        RETURNING id::text
      `,
      [
        grave.uuid,
        headstone.headstoneId,
        headstone.markerTypeId,
        headstone.materialId,
        headstone.conditionId,
        headstone.latitude ?? null,
        headstone.longitude ?? null,
        headstone.conditionNotes || "",
        headstone.inscription || "",
        headstone.designNotes || "",
        headstone.photoUrl || "",
        headstone.lastInspectedAt || "",
        headstone.dataConfidence || "unknown",
        headstone.reviewStatus || "needs_review",
        headstone.reviewNotes || "",
        Boolean(headstone.sourceConflict),
        headstone.nhgInclusion || "not_checked",
        headstone.provenanceVerificationSource || "manual_review",
        headstone.provenanceVerifiedAt || "",
        headstone.markerScopeId,
        headstone.inscriptionStatus ?? null,
        headstone.currentLegibility ?? null,
        headstone.historicalTranscriptions === undefined
          ? null
          : JSON.stringify(headstone.historicalTranscriptions),
        JSON.stringify(headstone.dimensions ?? {}),
      ],
    );
    const headstoneUuid = insertResult.rows[0].id;
    if (headstone.faces !== undefined) {
      const faces = validateMarkerFaces(headstone.faces);
      await validateFaceReferences(client, headstoneUuid, faces);
      await client.query("UPDATE headstones SET faces=$2::jsonb WHERE id=$1", [
        headstoneUuid,
        JSON.stringify(faces),
      ]);
    }

    await client.query(
      `
        INSERT INTO headstone_gravesites (
          headstone_uuid,
          gravesite_uuid,
          relationship_type,
          notes,
          updated_at
        )
        VALUES ($1, $2, $3, NULLIF($4, ''), now())
        ON CONFLICT (headstone_uuid, gravesite_uuid) DO UPDATE SET
          relationship_type = EXCLUDED.relationship_type,
          notes = EXCLUDED.notes,
          updated_at = now(),
          deleted_at = NULL,
          deleted_by = NULL,
          delete_reason = NULL
      `,
      [
        headstoneUuid,
        grave.uuid,
        headstone.relationshipType || "secondary",
        headstone.relationshipNotes || "",
      ],
    );

    if (headstone.newInspections?.length || headstone.updatedInspections?.length)
      assertInspectionEditor(actorUser, cemeteryId);
    await insertMonumentInspections(client, headstoneUuid, headstone.newInspections);
    const created = await selectHeadstoneById(client, headstoneUuid);
    if (operationId) {
      if (!created?.gravesite_relationships?.some((link) => link.gravesiteUuid === grave.uuid))
        throw new ConflictError("Could not confirm the new marker link. No marker was created.");
      await completeFieldOperation(client, actorUser, operationId, { markerId: headstoneUuid });
    }

    return toHeadstone(created);
  }).catch((error) => {
    if (error?.code === "23505" && error.constraint === "headstones_identifier_unique")
      return { invalid: "duplicate_headstone_id" };
    throw error;
  });
}
