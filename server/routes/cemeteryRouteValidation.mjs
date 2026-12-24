import { validateGraveStack } from "../graveStacks.mjs";
import { validateExpectedVersion } from "../recordVersions.mjs";
import { validateNewInspections, validateDeletedInspections } from "../monumentInspections.mjs";
import {
  validateMarkerFaces,
  validateFacesRevision,
  validateInscriptionStatus,
  validateCurrentLegibility,
  validateHistoricalTranscriptions,
} from "../markerFaces.mjs";
import {
  optionalCoordinate,
  optionalText,
  requiredText,
  validateUuid,
} from "../inputValidation.mjs";
import { BadRequestError, validateMutationReason } from "../requestValidation.mjs";
import {
  optionalBoolean,
  optionalDate,
  optionalRecordedDate,
  validateDataConfidence,
  validateReviewStatus,
} from "./routeValidationHelpers.mjs";

export function validateReportId(value) {
  const id = requiredText(value, "Report", 100);
  if (!/^[a-z0-9-]+$/u.test(id)) throw new BadRequestError("Report is invalid.");
  return id;
}

export function validateReportParameters(value) {
  if (value === undefined || value === null) return {};
  if (typeof value !== "object" || Array.isArray(value))
    throw new BadRequestError("Report parameters are invalid.");
  return value;
}

export function validateReportRunPayload(body) {
  return {
    reportId: validateReportId(body?.reportId),
    parameters: validateReportParameters(body?.parameters),
  };
}

export function validateReportQueryPayload(body) {
  return {
    query: requiredText(body?.query, "Question", 500),
  };
}

function validateMarkerDimensions(input) {
  if (input === undefined) return undefined;
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new BadRequestError("Marker dimensions must be an object.");
  }
  const dimensions = {};
  for (const [field, value] of Object.entries(input)) {
    if (!["width", "height", "depth", "rise"].includes(field)) {
      throw new BadRequestError("Unknown marker dimension.");
    }
    if (
      value !== null &&
      (!Number.isFinite(value) || value > 10000 || value < 0 || (field !== "rise" && value === 0))
    ) {
      throw new BadRequestError(
        "Enter marker measurements in inches. Width, height, and depth must be greater than zero.",
      );
    }
    dimensions[field] = value;
  }
  return dimensions;
}

export function validateHeadstonePayload(body) {
  if (body?.backDescription != null && body.backDescription !== "") {
    throw new BadRequestError(
      "Back of stone has been replaced by faces. Enter this reading as a Back face inscription.",
    );
  }
  const lastInspectedAt = optionalDate(body?.lastInspectedAt, "Last inspected date");
  const nhgInclusion = optionalText(body?.nhgInclusion, "NHG inclusion", 30) || "not_checked";
  if (!["listed", "not_listed", "not_checked", "unclear"].includes(nhgInclusion))
    throw new BadRequestError("NHG inclusion is invalid.");
  const provenanceVerificationSource =
    optionalText(body?.provenanceVerificationSource, "Provenance verification source", 50) ||
    "manual_review";
  if (
    !["field_photo", "field_survey", "documentary_record", "manual_review", "import"].includes(
      provenanceVerificationSource,
    )
  ) {
    throw new BadRequestError("Provenance verification source is invalid.");
  }
  const provenanceVerifiedAt = optionalDate(
    body?.provenanceVerifiedAt,
    "Source information verified date",
  );

  return {
    ...(body?.faces === undefined
      ? {}
      : {
          faces: validateMarkerFaces(body.faces),
          facesRevision: validateFacesRevision(body.facesRevision),
        }),
    ...(body?.deletedInspections === undefined
      ? {}
      : { deletedInspections: validateDeletedInspections(body.deletedInspections) }),
    inspectionChangesOnly: optionalBoolean(body?.inspectionChangesOnly, "Inspection changes only"),
    ...(body?.updatedInspections === undefined
      ? {}
      : {
          updatedInspections: validateNewInspections(body.updatedInspections, { updating: true }),
        }),
    ...(body?.newInspections === undefined
      ? {}
      : { newInspections: validateNewInspections(body.newInspections) }),
    ...(body?.dimensions === undefined
      ? {}
      : { dimensions: validateMarkerDimensions(body.dimensions) }),
    markerTypeId: validateUuid(body?.markerTypeId, "Marker type"),
    markerScopeId: validateUuid(body?.markerScopeId, "Marker scope"),
    materialId: validateUuid(body?.materialId, "Marker material"),
    conditionId: validateUuid(body?.conditionId, "Condition"),
    conditionNotes: optionalText(body?.conditionNotes, "Condition notes", 4000),
    ...(body?.faces === undefined && body?.inscriptionStatus !== undefined
      ? { inscriptionStatus: validateInscriptionStatus(body.inscriptionStatus, body.inscription) }
      : {}),
    ...(body?.faces === undefined && body?.currentLegibility !== undefined
      ? { currentLegibility: validateCurrentLegibility(body.currentLegibility, body.inscription) }
      : {}),
    ...(body?.historicalTranscriptions === undefined
      ? {}
      : {
          historicalTranscriptions: validateHistoricalTranscriptions(body.historicalTranscriptions),
        }),
    inscription:
      body?.faces === undefined ? optionalText(body?.inscription, "Inscription", 20_000) : null,
    designNotes: optionalText(body?.designNotes, "Design notes", 20_000),
    photoUrl: optionalText(body?.photoUrl, "Photo URL", 300),
    lastInspectedAt,
    dataConfidence: validateDataConfidence(body?.dataConfidence),
    reviewStatus: validateReviewStatus(body?.reviewStatus),
    reviewNotes: optionalText(body?.reviewNotes, "Review notes", 4000) ?? "",
    sourceConflict: optionalBoolean(body?.sourceConflict, "Source conflict"),
    nhgInclusion,
    provenanceVerificationSource,
    provenanceVerifiedAt,
    applyNhgInclusionToBurials: optionalBoolean(
      body?.applyNhgInclusionToBurials,
      "Apply NHG inclusion to burials",
    ),
    reason: validateMutationReason(body?.reason),
  };
}

export function validateHeadstoneGravesiteRelationshipType(value) {
  const relationshipType = optionalText(value, "Marker gravesite relationship", 50) || "secondary";
  if (
    !["primary", "spans", "nearby", "inferred", "footstone", "secondary"].includes(relationshipType)
  ) {
    throw new BadRequestError("Marker gravesite relationship is invalid.");
  }
  return relationshipType;
}

export function validateHeadstoneGravesiteRelationshipPayload(body) {
  return {
    gravesiteId: validateUuid(body?.gravesiteId, "Gravesite"),
    relationshipType: validateHeadstoneGravesiteRelationshipType(body?.relationshipType),
    notes: optionalText(body?.notes, "Marker gravesite relationship notes", 4000) ?? "",
    reason: validateMutationReason(body?.reason),
  };
}

export function validateCreateHeadstonePayload(body, graveSpaceId) {
  const latitude = optionalCoordinate(body?.latitude, "Latitude", { min: -90, max: 90 });
  const longitude = optionalCoordinate(body?.longitude, "Longitude", { min: -180, max: 180 });
  if ((latitude === null) !== (longitude === null))
    throw new BadRequestError("Latitude and longitude must be provided together.");
  const headstone = validateHeadstonePayload(body);

  return {
    ...headstone,
    operationId: validateUuid(body?.operationId, "Request ID"),
    headstoneId: optionalText(body?.headstoneId, "Marker ID", 50),
    graveSpaceId,
    relationshipType: validateHeadstoneGravesiteRelationshipType(body?.relationshipType),
    relationshipNotes: optionalText(body?.relationshipNotes, "Marker relationship notes", 1000),
    latitude,
    longitude,
  };
}

export function validateCreateGraveSpacePayload(body) {
  const monumentId = optionalText(body?.monumentId, "Monument", 100);
  const latitude = optionalCoordinate(body?.latitude, "Latitude", { min: -90, max: 90 });
  const longitude = optionalCoordinate(body?.longitude, "Longitude", { min: -180, max: 180 });
  if (!monumentId && (latitude === null || longitude === null))
    throw new BadRequestError(
      "Latitude and longitude are required when no existing monument is selected.",
    );
  if (monumentId) validateUuid(monumentId, "Monument");
  const operationId = validateUuid(body?.operationId, "Request ID");
  const { createMonument = false } = body;
  if (typeof createMonument !== "boolean" || (createMonument && monumentId))
    throw new BadRequestError("Choose either a new or existing monument.");
  const anchorMode = optionalText(body?.anchorMode, "Placement anchor", 20) || "gravesite";
  if (anchorMode !== (createMonument || monumentId ? "monument" : "gravesite"))
    throw new BadRequestError("Placement anchor must match the monument selection.");
  const status = optionalText(body?.status, "Status", 30) || "unknown";
  if (!["available", "reserved", "occupied", "sold", "needs_review", "unknown"].includes(status))
    throw new BadRequestError("Status is invalid.");
  return {
    status,
    operationId,
    createMonument,
    cost: optionalText(body?.cost, "Cost", 40),
    latitude,
    longitude,
    anchorMode,
    monumentId: monumentId || undefined,
    reason: validateMutationReason(body?.reason),
  };
}

export function validateHeadstoneRelationshipPayload(body) {
  const relationshipType =
    optionalText(body?.relationshipType, "Relationship type", 50) || "related_marker";
  if (
    ![
      "family_obelisk",
      "references_marker",
      "common_base",
      "foot_marker",
      "related_marker",
    ].includes(relationshipType)
  ) {
    throw new BadRequestError("Relationship type is invalid.");
  }
  const sourceType = optionalText(body?.sourceType, "Relationship source", 50) || "manual";
  if (!["manual", "nhg", "field_observation", "import"].includes(sourceType)) {
    throw new BadRequestError("Relationship source is invalid.");
  }
  const confidence = optionalText(body?.confidence, "Relationship confidence", 50) || "review";
  if (!["high", "medium", "low", "review"].includes(confidence)) {
    throw new BadRequestError("Relationship confidence is invalid.");
  }
  const status = optionalText(body?.status, "Relationship status", 50) || "active";
  if (!["active", "needs_review", "retired"].includes(status)) {
    throw new BadRequestError("Relationship status is invalid.");
  }

  return {
    relatedHeadstoneId: validateUuid(body?.relatedHeadstoneId, "Related marker"),
    relationshipType,
    sourceType,
    sourceText: optionalText(body?.sourceText, "Relationship source text", 4000) ?? "",
    confidence,
    notes: optionalText(body?.notes, "Relationship notes", 4000) ?? "",
    status,
    reason: validateMutationReason(body?.reason),
  };
}

export function validateGraveFeaturePayload(body, { requireTarget = true } = {}) {
  const sourceType = optionalText(body?.sourceType, "Feature source", 50) || "manual";
  if (!["manual", "nhg", "photo", "field_survey", "import"].includes(sourceType)) {
    throw new BadRequestError("Feature source is invalid.");
  }
  const status = optionalText(body?.status, "Feature status", 30) || "active";
  if (!["active", "needs_review", "retired"].includes(status))
    throw new BadRequestError("Feature status is invalid.");

  const graveSpaceId = optionalText(body?.graveSpaceId, "Gravesite", 100) ?? "";
  const headstoneId = body?.headstoneId ? validateUuid(body.headstoneId, "Marker") : "";
  if (requireTarget && !graveSpaceId && !headstoneId)
    throw new BadRequestError("Feature must be linked to a gravesite or marker.");

  return {
    graveSpaceId,
    headstoneId,
    featureTypeId: validateUuid(body?.featureTypeId, "Feature type"),
    featureSubtypeId: body?.featureSubtypeId
      ? validateUuid(body.featureSubtypeId, "Feature subtype")
      : "",
    placementTypeId: body?.placementTypeId
      ? validateUuid(body.placementTypeId, "Feature placement")
      : "",
    materialTypeId: body?.materialTypeId
      ? validateUuid(body.materialTypeId, "Feature material")
      : "",
    symbolText: optionalText(body?.symbolText, "Symbol text", 200) ?? "",
    sourceType,
    sourceText: optionalText(body?.sourceText, "Source text", 4000) ?? "",
    notes: optionalText(body?.notes, "Feature notes", 4000) ?? "",
    status,
    reason: validateMutationReason(body?.reason),
  };
}

export function validateMaintenanceRecordPayload(body, { requireTarget = true } = {}) {
  const targetType = optionalText(body?.targetType, "Maintenance target", 30) || "gravesite";
  if (!["gravesite", "headstone"].includes(targetType))
    throw new BadRequestError("Maintenance target is invalid.");

  const status = optionalText(body?.status, "Maintenance status", 30) || "open";
  if (!["open", "scheduled", "completed", "deferred", "not_needed"].includes(status))
    throw new BadRequestError("Maintenance status is invalid.");

  const sourceType = optionalText(body?.sourceType, "Maintenance source", 50) || "manual";
  if (!["manual", "inspection", "work_order", "photo", "import"].includes(sourceType))
    throw new BadRequestError("Maintenance source is invalid.");

  const observedAt =
    optionalDate(body?.observedAt, "Observed date") || new Date().toISOString().slice(0, 10);
  const completedAt = optionalDate(body?.completedAt, "Completed date") || "";

  const graveSpaceId = optionalText(body?.graveSpaceId, "Gravesite", 100) ?? "";
  const headstoneId = body?.headstoneId ? validateUuid(body.headstoneId, "Marker") : "";
  if (requireTarget && !graveSpaceId && !headstoneId)
    throw new BadRequestError("Maintenance must be linked to a gravesite or marker.");

  const issueTypeId = body?.issueTypeId ? validateUuid(body.issueTypeId, "Maintenance issue") : "";
  const actionTypeId = body?.actionTypeId
    ? validateUuid(body.actionTypeId, "Maintenance action")
    : "";
  if (!issueTypeId && !actionTypeId)
    throw new BadRequestError("Maintenance must include an issue or action.");

  return {
    targetType,
    graveSpaceId,
    headstoneId,
    issueTypeId,
    actionTypeId,
    priorityTypeId: validateUuid(body?.priorityTypeId, "Maintenance priority"),
    status,
    observedAt,
    completedAt,
    performedBy: optionalText(body?.performedBy, "Performed by", 200) ?? "",
    sourceType,
    notes: optionalText(body?.notes, "Maintenance notes", 4000) ?? "",
    reason: validateMutationReason(body?.reason),
  };
}

export function validateGraveSpacePayload(body) {
  const expectedVersion = requiredText(body?.expectedVersion, "Record version", 20);
  if (!/^\d+$/u.test(expectedVersion))
    throw new BadRequestError("Record version is invalid. Reload the gravesite.");
  const status = optionalText(body?.status, "Gravesite status", 30) || "unknown";
  if (!["available", "reserved", "occupied", "sold", "needs_review", "unknown"].includes(status)) {
    throw new BadRequestError("Gravesite status is invalid.");
  }
  const costText = optionalText(body?.cost, "Cost", 30);
  const cost = costText ? Number(costText) : null;
  if (costText && (!Number.isFinite(cost) || cost < 0))
    throw new BadRequestError("Cost must be a non-negative number.");

  return {
    stack: validateGraveStack(body),
    expectedVersion,
    name: optionalText(body?.name, "Name", 255) ?? "",
    status,
    cost,
    reason: validateMutationReason(body?.reason),
  };
}

export function validateGraveLotAssignmentPayload(body) {
  return {
    lotId: optionalText(body?.lotId, "Lot", 100) ?? "",
    lotUuid: body?.lotUuid == null ? undefined : validateUuid(body.lotUuid, "Lot id"),
    reason: validateMutationReason(body?.reason),
  };
}

export function validateBurialPayload(body) {
  const firstName = optionalText(body?.firstName, "First name", 100) ?? "";
  const givenNameStatus = optionalText(body?.givenNameStatus, "Given name status", 30);
  if (givenNameStatus && !["recorded", "unknown", "no_given_name"].includes(givenNameStatus)) {
    throw new BadRequestError("Choose a valid given name status.");
  }
  if (givenNameStatus === "recorded" && !firstName) {
    throw new BadRequestError(
      "Enter a first name or choose Unknown / not recorded or No given name.",
    );
  }
  if (firstName && givenNameStatus && givenNameStatus !== "recorded") {
    throw new BadRequestError("Clear the first name or choose Recorded as the given name status.");
  }
  const intermentType = optionalText(body?.intermentType, "Interment type", 20) || "unknown";
  if (!/^[a-z0-9_]+$/u.test(intermentType)) throw new BadRequestError("Interment type is invalid.");
  const recordStatusCode =
    optionalText(body?.recordStatusCode, "Burial record status", 50) || "interred";
  if (!["interred", "pre_need_inscription", "memorial", "unknown"].includes(recordStatusCode)) {
    throw new BadRequestError("Burial record status is invalid.");
  }
  const birthPlaceIdText = optionalText(body?.birthPlaceId, "Birth place", 36) ?? "";
  const birthPlaceId = birthPlaceIdText ? validateUuid(birthPlaceIdText, "Birth place") : "";
  const deathPlaceIdText = optionalText(body?.deathPlaceId, "Death place", 36) ?? "";
  const deathPlaceId = deathPlaceIdText ? validateUuid(deathPlaceIdText, "Death place") : "";
  const militaryEnlistedDate = optionalDate(body?.militaryEnlistedDate, "Enlisted date") ?? "";
  const militaryDischargedDate =
    optionalDate(body?.militaryDischargedDate, "Discharged date") ?? "";
  if (
    militaryEnlistedDate &&
    militaryDischargedDate &&
    militaryDischargedDate < militaryEnlistedDate
  ) {
    throw new BadRequestError("Discharged date cannot be before enlisted date.");
  }
  const militaryDecorationCodes = Array.isArray(body?.militaryDecorationCodes)
    ? [
        ...new Set(
          body.militaryDecorationCodes
            .map((value) => optionalText(value, "Military decoration", 80))
            .filter(Boolean),
        ),
      ]
    : [];
  if (militaryDecorationCodes.some((code) => !/^[a-z0-9_]+$/u.test(code))) {
    throw new BadRequestError("Military decoration is invalid.");
  }
  const sourceUrl = optionalText(body?.sourceUrl, "Information source URL", 2000) ?? "";
  if (sourceUrl) {
    let parsedSourceUrl;
    try {
      parsedSourceUrl = new URL(sourceUrl);
    } catch {
      throw new BadRequestError("Information source URL must be a valid absolute URL.");
    }
    if (!["http:", "https:"].includes(parsedSourceUrl.protocol)) {
      throw new BadRequestError("Information source URL must use http or https.");
    }
  }

  return {
    firstName,
    givenNameStatus: givenNameStatus || undefined,
    displayName:
      body?.displayName === undefined
        ? undefined
        : (optionalText(body.displayName, "Display name", 255) ?? ""),
    lastName: optionalText(body?.lastName, "Last name", 100) ?? "",
    maidenName: optionalText(body?.maidenName, "Maiden name", 150) ?? "",
    namePrefix: optionalText(body?.namePrefix, "Prefix or title", 100) ?? "",
    nameSuffix: optionalText(body?.nameSuffix, "Suffix or credentials", 100) ?? "",
    birthDate: optionalRecordedDate(body?.birthDate, "Birth date") ?? "",
    deathDate: optionalRecordedDate(body?.deathDate, "Death date") ?? "",
    birthPlaceId,
    deathPlaceId,
    burialDate: optionalDate(body?.burialDate, "Burial date") ?? "",
    intermentType,
    recordStatusCode,
    funeralHome: optionalText(body?.funeralHome, "Funeral home", 255) ?? "",
    sourceUrl,
    veteran: optionalBoolean(body?.veteran, "Veteran"),
    militaryUnit:
      body?.militaryUnit === undefined
        ? undefined
        : optionalText(body.militaryUnit, "Military unit / organization", 500),
    militaryBranchCode: optionalText(body?.militaryBranchCode, "Military branch", 50) ?? "",
    militaryRankCode: optionalText(body?.militaryRankCode, "Military rank", 50) ?? "",
    militaryWarServiceCode: optionalText(body?.militaryWarServiceCode, "War service", 50) ?? "",
    militaryDecorationCodes,
    militaryEnlistedDate,
    militaryDischargedDate,
    notes: optionalText(body?.notes, "Burial notes", 4000) ?? "",
    dataConfidence: validateDataConfidence(body?.dataConfidence),
    reviewStatus: validateReviewStatus(body?.reviewStatus),
    reviewNotes: optionalText(body?.reviewNotes, "Review notes", 4000) ?? "",
    sourceConflict: optionalBoolean(body?.sourceConflict, "Source conflict"),
    reason: validateMutationReason(body?.reason),
  };
}

export function validateCreateBurialPayload(body) {
  const burial = validateBurialPayload(body);
  if (!burial.firstName && !burial.lastName && !burial.displayName)
    throw new BadRequestError("Enter a name or identifying display name for the person.");
  const sourceOwnerId = optionalText(body?.sourceOwnerId, "Deed holder", 80) || "";
  if (sourceOwnerId) validateUuid(sourceOwnerId.replace(/^ownership-party-/u, ""), "Deed holder");
  const sourceOwnerVersion =
    optionalText(body?.sourceOwnerVersion, "Deed holder version", 50) || "";
  if (sourceOwnerVersion && (!sourceOwnerId || !/^\d+(?::\d+)?$/u.test(sourceOwnerVersion)))
    throw new BadRequestError("Reload the selected deed holder.");
  return {
    ...burial,
    expectedVersion: validateExpectedVersion(body?.expectedVersion),
    operationId: validateUuid(body?.operationId, "Request ID"),
    sourceOwnerId,
    sourceOwnerVersion,
  };
}

export function validateOwnershipEventPayload(body) {
  const eventType = requiredText(body?.eventType, "Ownership event type", 50);
  if (
    !["deed", "sale", "gift", "church_council_action", "correction", "release"].includes(eventType)
  ) {
    throw new BadRequestError("Ownership event type is invalid.");
  }

  const targetScope = requiredText(body?.targetScope, "Ownership target", 50);
  if (!["selected_gravesite", "selected_lot", "listed_gravesites"].includes(targetScope)) {
    throw new BadRequestError("Ownership target is invalid.");
  }

  const targetGravesiteIds = Array.isArray(body?.targetGravesiteIds)
    ? [
        ...new Set(
          body.targetGravesiteIds
            .map((value) => optionalText(value, "Target gravesite ID", 80))
            .filter(Boolean),
        ),
      ]
    : [];

  const validateParties = (value, label) => {
    if (!Array.isArray(value) || value.length === 0)
      throw new BadRequestError(`${label} must include at least one person.`);
    if (value.length > 20) throw new BadRequestError(`${label} can include at most 20 people.`);
    return value.map((party, index) => {
      const firstName =
        optionalText(party?.firstName, `${label} ${index + 1} first name`, 120) ?? "";
      const lastName = optionalText(party?.lastName, `${label} ${index + 1} last name`, 120) ?? "";
      if (!firstName && !lastName)
        throw new BadRequestError(`${label} ${index + 1} must have a first or last name.`);
      const shareNumerator =
        party?.shareNumerator === "" || party?.shareNumerator == null
          ? null
          : Number.parseInt(String(party.shareNumerator), 10);
      const shareDenominator =
        party?.shareDenominator === "" || party?.shareDenominator == null
          ? null
          : Number.parseInt(String(party.shareDenominator), 10);
      if (
        (shareNumerator === null) !== (shareDenominator === null) ||
        (shareNumerator !== null &&
          (!Number.isInteger(shareNumerator) ||
            !Number.isInteger(shareDenominator) ||
            shareNumerator <= 0 ||
            shareDenominator <= 0 ||
            shareNumerator > shareDenominator))
      ) {
        throw new BadRequestError(`${label} ${index + 1} share must be a valid fraction.`);
      }
      return {
        ...(party?.ownershipPartyId
          ? { ownershipPartyId: validateUuid(party.ownershipPartyId, "Ownership party") }
          : {}),
        firstName,
        lastName,
        fullAddress: optionalText(party?.fullAddress, `${label} ${index + 1} address`, 250) ?? "",
        municipality: optionalText(party?.municipality, `${label} ${index + 1} city`, 150) ?? "",
        state: optionalText(party?.state, `${label} ${index + 1} state`, 2) ?? "",
        zip: optionalText(party?.zip, `${label} ${index + 1} ZIP`, 10) ?? "",
        shareNumerator,
        shareDenominator,
      };
    });
  };
  const owners = validateParties(body?.owners, "New owner");
  const previousOwners = ["sale", "gift"].includes(eventType)
    ? validateParties(body?.previousOwners, "Previous owner")
    : [];

  return {
    owners,
    previousOwners,
    eventType,
    targetScope,
    targetGravesiteIds,
    effectiveDate: optionalRecordedDate(body?.effectiveDate, "Effective date"),
    deedOnFile: optionalBoolean(body?.deedOnFile, "Deed on file"),
    deedRegisterOnFile: optionalBoolean(body?.deedRegisterOnFile, "Deed register on file"),
    documentReference: optionalText(body?.documentReference, "Document reference", 250),
    notes: optionalText(body?.notes, "Ownership notes", 4000),
    reason: validateMutationReason(body?.reason),
  };
}

export function validateOwnerUpdatePayload(body) {
  const firstName = optionalText(body?.firstName, "Owner first name", 120) ?? "";
  const lastName = optionalText(body?.lastName, "Owner last name", 120) ?? "";
  if (!firstName && !lastName) throw new BadRequestError("Owner must have a first or last name.");
  return {
    firstName,
    lastName,
    fullAddress: optionalText(body?.fullAddress, "Owner address", 250) ?? "",
    municipality: optionalText(body?.municipality, "Owner city", 150) ?? "",
    state: optionalText(body?.state, "Owner state", 2) ?? "",
    zip: optionalText(body?.zip, "Owner ZIP", 10) ?? "",
    effectiveDate: optionalRecordedDate(body?.effectiveDate, "Effective date"),
    deedOnFile: optionalBoolean(body?.deedOnFile, "Deed on file"),
    deedRegisterOnFile: optionalBoolean(body?.deedRegisterOnFile, "Deed register on file"),
    reason: validateMutationReason(body?.reason),
  };
}
