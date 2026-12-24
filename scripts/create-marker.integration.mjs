import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { withDatabaseFixture, createMarkerFixture } from "./lib/database-fixtures.mjs";
import { createHeadstoneForGrave } from "../server/cemeteryHeadstoneMutations.mjs";
import { validateCreateHeadstonePayload } from "../server/routes/cemeteryRouteValidation.mjs";

test("new marker creation persists provenance and creates its own Front face and inspection", async () => {
  return withDatabaseFixture(async ({ client: c, pool: nested }) => {
    const target = await createMarkerFixture(c);
    const actorUser = { role: "admin", subject: randomUUID() };
    for (const supplied of [false, true]) {
      const payload = validateCreateHeadstonePayload(
        {
          operationId: randomUUID(),
          headstoneId: `REGRESSION-${randomUUID()}`,
          markerTypeId: target.marker_type_id,
          markerScopeId: target.marker_scope_type_id,
          materialId: target.material_type_id,
          conditionId: target.condition_type_id,
          inscription: "New marker reading",
          lastInspectedAt: "2026-10-23",
          relationshipType: "secondary",
          reason: "Regression test marker creation",
          ...(supplied
            ? {
                nhgInclusion: "not_listed",
                provenanceVerificationSource: "field_survey",
                provenanceVerifiedAt: "2026-10-23",
              }
            : {}),
        },
        target.gravesite_id,
      );
      const created = await createHeadstoneForGrave(
        nested,
        target.cemetery_id,
        target.gravesite_id,
        payload,
        { actorUser },
      );
      assert.ok(created?.id);
      const saved = (await c.query("SELECT * FROM headstones WHERE id=$1", [created.id])).rows[0];
      assert.deepEqual(saved.source_properties.NormalizedProvenance, {
        nhgInclusion: supplied ? "not_listed" : "not_checked",
        verificationSourceType: supplied ? "field_survey" : "manual_review",
        verifiedAt: supplied ? "2026-10-23" : null,
      });
      assert.equal(saved.faces.length, 1);
      assert.equal(saved.faces[0].label, "Front");
      assert.equal(saved.faces[0].inscription, "New marker reading");
      const visits = (
        await c.query("SELECT * FROM monument_inspections WHERE headstone_uuid=$1", [created.id])
      ).rows;
      assert.equal(visits.length, 1);
      assert.equal(visits[0].source_type, "field_survey");
      assert.equal(visits[0].faces[0].id, saved.faces[0].id);
    }
  });
});
