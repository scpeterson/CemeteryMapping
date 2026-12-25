import { canUploadGravesiteDeed, hasGravesiteDeed } from "./gravesiteDeedRoutes.mjs";
import { canManagePolicy } from "../locationPolicyAdministration.mjs";
import { getOwnershipEditor } from "../ownershipEditing.mjs";
import { validateExpectedVersion } from "../recordVersions.mjs";
import { readOwnerEdit } from "../ownerEditVersion.mjs";
import { getBurial } from "../cemeteryBurialMutations.mjs";
import { createBurial } from "../createBurial.mjs";
import { validateCreateBurialPayload } from "./cemeteryRouteValidation.mjs";
export function registerGraveRoutes(app, context) {
  const {
    assignedEditableCemeteryIds,
    canEditCemetery,
    canViewOwnershipForCemetery,
    createGraveFeature,
    createGraveSpace,
    createMaintenanceRecord,
    createOwnershipEvent,
    findDeedRegistrySuggestions,
    getCemeteryData,
    getGraveSpace,
    pool,
    removeGravesiteOwnershipRight,
    config,
    importGeoNamesPlace,
    PlaceSearchUnavailableError,
    searchGeoNames,
    requireCemeteryAdmin,
    requirePowerUser,
    requireReader,
    softDeleteGraveFeature,
    updateBurial,
    updateGraveFeature,
    updateGraveSpace,
    updateGraveLotAssignment,
    updateMaintenanceRecord,
    updateOwnershipParty,
    validateBurialPayload,
    validateCemeteryId,
    validateCreateGraveSpacePayload,
    validateGraveFeaturePayload,
    validateGraveLotAssignmentPayload,
    validateGraveSpaceId,
    validateGraveSpacePayload,
    validateMaintenanceRecordPayload,
    validateMutationReason,
    validateOwnerUpdatePayload,
    validateOwnershipEventPayload,
    validateUuid,
  } = context;
  app.get("/api/places/search", requirePowerUser, async (request, response, next) => {
    try {
      const query = String(request.query.q ?? "").trim();
      if (query.length < 2 || query.length > 120) {
        response.status(400).json({ error: "Place search must be between 2 and 120 characters." });
        return;
      }
      const results = await searchGeoNames(config.placeSearch, query);
      response.json({ available: true, results });
    } catch (error) {
      if (error instanceof PlaceSearchUnavailableError) {
        response.json({ available: false, results: [], message: error.message });
        return;
      }
      next(error);
    }
  });

  app.post("/api/places/import", requirePowerUser, async (request, response, next) => {
    try {
      const providerId = String(request.body?.providerId ?? "").trim();
      if (!/^\d+$/u.test(providerId)) {
        response.status(400).json({ error: "GeoNames place identifier is invalid." });
        return;
      }
      const place = await importGeoNamesPlace(pool, providerId, config.placeSearch, {
        actorUser: request.user,
      });
      response.status(201).json(place);
    } catch (error) {
      if (error instanceof PlaceSearchUnavailableError) {
        response.status(503).json({ error: error.message, code: "place_search_unavailable" });
        return;
      }
      next(error);
    }
  });

  app.get("/api/cemetery-map", requireReader, async (_request, response, next) => {
    try {
      response.json(await getCemeteryData(pool));
    } catch (error) {
      if (error.message?.startsWith("Unsupported interment type:")) {
        response.status(400).json({ error: error.message });
        return;
      }
      next(error);
    }
  });

  app.get(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id",
    requireReader,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        const id = validateGraveSpaceId(request.params.id);
        const includeOwnership = canViewOwnershipForCemetery(request.user, cemeteryId);
        const grave = await getGraveSpace(pool, cemeteryId, id, { includeOwnership });
        if (!grave) {
          response.status(404).json({ error: "Grave space not found" });
          return;
        }

        response.json({
          ...grave,
          hasDeedDocument:
            includeOwnership && grave.uuid
              ? await hasGravesiteDeed(pool, cemeteryId, grave.uuid)
              : undefined,
          canUploadDeeds: canUploadGravesiteDeed(request.user, cemeteryId),
          canManageExceptions: Boolean(
            grave.approvedExceptions &&
            request.user.id &&
            canManagePolicy(request.user, { cemeteryId }),
          ),
        });
      } catch (error) {
        next(error);
      }
    },
  );

  app.post(
    "/api/cemeteries/:cemeteryId/grave-spaces",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!["admin", "cemetery-admin"].includes(request.user.role))
          return response
            .status(403)
            .json({ error: "Only system and cemetery administrators may add gravesites." });
        const graveSpace = validateCreateGraveSpacePayload(request.body);
        const created = await createGraveSpace(pool, cemeteryId, graveSpace, {
          actorUser: request.user,
          reason: graveSpace.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (created?.invalid === "no_section")
          return response
            .status(409)
            .json({ error: "The selected location is not inside a cemetery section." });
        if (created?.invalid === "section_not_allowed")
          return response
            .status(409)
            .json({ error: `New gravesites cannot be added to Section ${created.section}.` });
        if (created?.invalid === "monument_not_found")
          return response
            .status(404)
            .json({ error: "The selected monument was not found in this cemetery." });
        if (created?.invalid === "no_burial_lot")
          return response
            .status(409)
            .json({ error: "The selected location is not inside an eligible burial lot." });
        if (!created) return response.status(403).json({ error: "Forbidden" });
        response.status(201).json(created);
      } catch (error) {
        next(error);
      }
    },
  );

  app.get(
    "/api/cemeteries/:cemeteryId/deed-registry-suggestions",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId))
          return response.status(403).json({ error: "Forbidden" });
        const query = String(request.query.q ?? "").trim();
        if (query.length < 2 || query.length > 300)
          return response
            .status(400)
            .json({ error: "Owner search must be between 2 and 300 characters." });
        response.json(await findDeedRegistrySuggestions(pool, cemeteryId, query));
      } catch (error) {
        next(error);
      }
    },
  );

  app.patch(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        const id = validateGraveSpaceId(request.params.id);
        const graveSpace = validateGraveSpacePayload(request.body);
        const updated = await updateGraveSpace(pool, cemeteryId, id, graveSpace, {
          actorUser: request.user,
          reason: graveSpace.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!updated) {
          response.status(404).json({ error: "Grave space not found" });
          return;
        }
        response.json(updated);
      } catch (error) {
        next(error);
      }
    },
  );

  app.patch(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id/lot",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        const id = validateGraveSpaceId(request.params.id);
        const update = validateGraveLotAssignmentPayload(request.body);
        const result = await updateGraveLotAssignment(pool, cemeteryId, id, update.lotId, {
          actorUser: request.user,
          reason: update.reason,
          lotUuid: update.lotUuid,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (result?.invalid === "lot_not_found")
          return response.status(404).json({ error: "Lot not found." });
        if (!result) return response.status(404).json({ error: "Gravesite not found." });
        response.json(result);
      } catch (error) {
        next(error);
      }
    },
  );

  app.post(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id/burials",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId))
          return response.status(403).json({ error: "Forbidden" });
        const created = await createBurial(
          pool,
          cemeteryId,
          validateGraveSpaceId(request.params.id),
          validateCreateBurialPayload(request.body),
          {
            actorUser: request.user,
            allowedCemeteryIds:
              request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
          },
        );
        if (!created) return response.status(404).json({ error: "Gravesite not found." });
        response.status(201).json(created);
      } catch (error) {
        next(error);
      }
    },
  );
  app.get("/api/burials/:id", requireReader, async (request, response, next) => {
    try {
      const record = await getBurial(pool, validateUuid(request.params.id, "Burial"));
      if (!record) return response.status(404).json({ error: "Burial not found." });
      response.json(record);
    } catch (error) {
      next(error);
    }
  });
  app.get(
    "/api/ownership-parties/:partyId/events/:eventId",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const record = await readOwnerEdit(
          pool,
          validateUuid(request.params.partyId, "Owner"),
          validateUuid(request.params.eventId, "Ownership event"),
          request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        );
        if (!record) return response.status(404).json({ error: "Owner not found." });
        response.json(record);
      } catch (error) {
        next(error);
      }
    },
  );
  app.patch("/api/burials/:id", requirePowerUser, async (request, response, next) => {
    try {
      const id = validateUuid(request.params.id, "Burial id");
      const burial = validateBurialPayload(request.body);
      burial.expectedVersion = validateExpectedVersion(request.body?.expectedVersion);
      const updated = await updateBurial(pool, id, burial, {
        actorUser: request.user,
        reason: burial.reason,
        allowedCemeteryIds:
          request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
      });
      if (!updated) {
        response.status(404).json({ error: "Burial not found" });
        return;
      }
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/cemeteries/:cemeteryId/grave-features",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId)) {
          response.status(403).json({ error: "Forbidden" });
          return;
        }
        const feature = validateGraveFeaturePayload(request.body);
        const created = await createGraveFeature(pool, cemeteryId, feature, {
          actorUser: request.user,
          reason: feature.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!created) {
          response.status(404).json({ error: "Feature target not found" });
          return;
        }
        response.status(201).json(created);
      } catch (error) {
        next(error);
      }
    },
  );

  app.patch("/api/grave-features/:id", requirePowerUser, async (request, response, next) => {
    try {
      const id = validateUuid(request.params.id, "Feature");
      const feature = validateGraveFeaturePayload(request.body, { requireTarget: false });
      const updated = await updateGraveFeature(pool, id, feature, {
        actorUser: request.user,
        reason: feature.reason,
        allowedCemeteryIds:
          request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
      });
      if (!updated) {
        response.status(404).json({ error: "Feature not found" });
        return;
      }
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.delete("/api/grave-features/:id", requireCemeteryAdmin, async (request, response, next) => {
    try {
      const id = validateUuid(request.params.id, "Feature");
      const deleted = await softDeleteGraveFeature(pool, id, {
        actorUser: request.user,
        reason: validateMutationReason(request.body?.reason),
        allowedCemeteryIds:
          request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
      });
      if (!deleted) {
        response.status(404).json({ error: "Feature not found" });
        return;
      }
      if (deleted.forbidden) {
        response.status(403).json({ error: "Forbidden" });
        return;
      }
      response.json(deleted);
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/cemeteries/:cemeteryId/maintenance-records",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId)) {
          response.status(403).json({ error: "Forbidden" });
          return;
        }
        const record = validateMaintenanceRecordPayload(request.body);
        const created = await createMaintenanceRecord(pool, cemeteryId, record, {
          actorUser: request.user,
          reason: record.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!created) {
          response.status(404).json({ error: "Maintenance target not found" });
          return;
        }
        response.status(201).json(created);
      } catch (error) {
        next(error);
      }
    },
  );

  app.patch("/api/maintenance-records/:id", requirePowerUser, async (request, response, next) => {
    try {
      const id = validateUuid(request.params.id, "Maintenance record");
      const expectedVersion = validateExpectedVersion(request.body?.expectedVersion);
      const record = validateMaintenanceRecordPayload(request.body, { requireTarget: false });
      record.expectedVersion = expectedVersion;
      const updated = await updateMaintenanceRecord(pool, id, record, {
        actorUser: request.user,
        reason: record.reason,
        allowedCemeteryIds:
          request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
      });
      if (!updated) {
        response.status(404).json({ error: "Maintenance record not found" });
        return;
      }
      response.json(updated);
    } catch (error) {
      next(error);
    }
  });

  app.post(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id/ownership-events",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId)) {
          response.status(403).json({ error: "Forbidden" });
          return;
        }
        const id = validateGraveSpaceId(request.params.id);
        const event = validateOwnershipEventPayload(request.body);
        const created = await createOwnershipEvent(pool, cemeteryId, id, event, {
          operationId: validateUuid(request.body?.operationId, "Request ID"),
          actorUser: request.user,
          reason: event.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!created) {
          response.status(404).json({ error: "Grave space not found" });
          return;
        }
        response.status(201).json(created);
      } catch (error) {
        if (
          error.message?.startsWith("Selected gravesite is not linked to a lot.") ||
          error.message?.startsWith("Unknown gravesite ID:") ||
          error.message?.startsWith("Whole-lot ownership conflicts")
        ) {
          response.status(400).json({ error: error.message });
          return;
        }
        next(error);
      }
    },
  );

  app.get(
    "/api/ownership-events/:eventId",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const data = await getOwnershipEditor(
          pool,
          validateUuid(request.params.eventId, "Ownership event"),
          {
            allowedCemeteryIds:
              request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
          },
        );
        if (!data) return response.status(404).json({ error: "Ownership not found" });
        response.json(data);
      } catch (error) {
        next(error);
      }
    },
  );
  app.patch(
    "/api/cemeteries/:cemeteryId/grave-spaces/:id/ownership-events/:eventId",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const cemeteryId = validateCemeteryId(request.params.cemeteryId);
        if (!canEditCemetery(request.user, cemeteryId))
          return response.status(403).json({ error: "Forbidden" });
        const event = validateOwnershipEventPayload(request.body);
        const saved = await createOwnershipEvent(
          pool,
          cemeteryId,
          validateGraveSpaceId(request.params.id),
          event,
          {
            actorUser: request.user,
            reason: event.reason,
            allowedCemeteryIds:
              request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
            editingEventId: validateUuid(request.params.eventId, "Ownership event"),
            expectedRevision: request.body?.expectedRevision,
          },
        );
        if (!saved) return response.status(404).json({ error: "Ownership or gravesite not found" });
        response.json(saved);
      } catch (error) {
        if (
          /^(Selected gravesite is not linked|Unknown gravesite ID:|Whole-lot ownership conflicts)/.test(
            error.message,
          )
        )
          return response.status(400).json({ error: error.message });
        next(error);
      }
    },
  );

  app.patch(
    "/api/ownership-parties/:partyId/events/:eventId",
    requirePowerUser,
    async (request, response, next) => {
      try {
        const partyId = validateUuid(request.params.partyId, "Owner id");
        const eventId = validateUuid(request.params.eventId, "Ownership event id");
        const update = validateOwnerUpdatePayload(request.body);
        update.expectedVersion = validateExpectedVersion(request.body?.expectedVersion);
        const updated = await updateOwnershipParty(pool, partyId, eventId, update, {
          actorUser: request.user,
          reason: update.reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!updated) return response.status(404).json({ error: "Owner not found" });
        response.json(updated);
      } catch (error) {
        next(error);
      }
    },
  );

  app.delete(
    "/api/ownership-event-rights/:rightId",
    requireCemeteryAdmin,
    async (request, response, next) => {
      try {
        const rightId = validateUuid(request.params.rightId, "Ownership connection id");
        const reason =
          validateMutationReason(request.body?.reason) ??
          "Remove incorrect gravesite ownership connection";
        const removed = await removeGravesiteOwnershipRight(pool, rightId, {
          actorUser: request.user,
          reason,
          allowedCemeteryIds:
            request.user.role === "admin" ? undefined : assignedEditableCemeteryIds(request.user),
        });
        if (!removed)
          return response
            .status(404)
            .json({ error: "Direct gravesite ownership connection not found" });
        response.json(removed);
      } catch (error) {
        next(error);
      }
    },
  );
}
