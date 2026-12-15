// @ts-check

/** A shape error without record values, names, dates or other response data. */
export class ResponseContractError extends Error {
  /** @param {string} path */
  constructor(path) {
    super(
      "The server returned an unexpected response. Reload the page or contact an administrator.",
    );
    this.name = "ResponseContractError";
    this.path = path;
  }
}

/** @param {unknown} value @param {string} path @returns {Record<string, unknown>} */
function object(value, path) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ResponseContractError(path);
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @param {string} path @param {boolean} [nonempty] */
function string(value, path, nonempty = false) {
  if (typeof value !== "string" || (nonempty && !value.trim()))
    throw new ResponseContractError(path);
  return value;
}

/** @param {unknown} value @param {string} path */
function optionalString(value, path) {
  return value === undefined || value === null ? undefined : string(value, path);
}

/** @param {unknown} value @param {string} path */
function boolean(value, path) {
  if (typeof value !== "boolean") throw new ResponseContractError(path);
  return value;
}

/** @param {unknown} value @param {string} path @returns {unknown[]} */
function array(value, path) {
  if (!Array.isArray(value)) throw new ResponseContractError(path);
  return value;
}

/** @template {string} T @param {unknown} value @param {readonly T[]} allowed @param {string} path @returns {T | undefined} */
function optionalEnum(value, allowed, path) {
  if (value === undefined || value === null) return undefined;
  const found = allowed.find((option) => option === value);
  if (found === undefined) throw new ResponseContractError(path);
  return found;
}

/** @param {unknown} value @param {string} [path] @returns {import('./recordResponseTypes.mjs').Person} */
export function parsePerson(value, path = "person") {
  const person = object(value, path);
  return {
    id: string(person.id, `${path}.id`, true),
    firstName: string(person.firstName, `${path}.firstName`),
    lastName: string(person.lastName, `${path}.lastName`),
    givenNameStatus: optionalEnum(
      person.givenNameStatus,
      /** @type {const} */ (["recorded", "unknown", "no_given_name"]),
      `${path}.givenNameStatus`,
    ),
    ...Object.fromEntries(
      [
        "displayName",
        "middleName",
        "maidenName",
        "namePrefix",
        "nameSuffix",
        "birthDate",
        "deathDate",
      ].map((key) => [key, optionalString(person[key], `${path}.${key}`)]),
    ),
  };
}

/** @param {unknown} value @param {string} [path] @returns {import('./recordResponseTypes.mjs').BurialOverviewSummary} */
export function parseBurialOverview(value, path = "burial") {
  const burial = object(value, path);
  return {
    id: string(burial.id, `${path}.id`, true),
    person: parsePerson(burial.person, `${path}.person`),
    // These are lookup values, not a closed enum. Never infer them from dates.
    recordStatusCode: optionalString(burial.recordStatusCode, `${path}.recordStatusCode`),
    recordStatusLabel: optionalString(burial.recordStatusLabel, `${path}.recordStatusLabel`),
  };
}

/** @param {unknown} value @param {string} path @returns {import('./recordResponseTypes.mjs').VerifiedPlace | undefined} */
function optionalPlace(value, path) {
  if (value === undefined || value === null) return undefined;
  const place = object(value, path);
  return {
    id: string(place.id, `${path}.id`, true),
    displayName: string(place.displayName, `${path}.displayName`),
    locality: string(place.locality, `${path}.locality`),
    administrativeArea: string(place.administrativeArea, `${path}.administrativeArea`),
    countryName: string(place.countryName, `${path}.countryName`),
    countryCode: string(place.countryCode, `${path}.countryCode`),
    authorityName: string(place.authorityName, `${path}.authorityName`),
    authorityIdentifier: string(place.authorityIdentifier, `${path}.authorityIdentifier`),
    authorityUrl: string(place.authorityUrl, `${path}.authorityUrl`),
    verificationStatus:
      optionalEnum(
        place.verificationStatus,
        /** @type {const} */ (["verified", "pending", "rejected"]),
        `${path}.verificationStatus`,
      ) ??
      (() => {
        throw new ResponseContractError(`${path}.verificationStatus`);
      })(),
  };
}

/** @param {unknown} value @param {string} [path] @returns {import('./recordResponseTypes.mjs').Burial} */
export function parseBurialResponse(value, path = "burial") {
  const burial = object(value, path);
  return {
    ...parseBurialOverview(burial, path),
    veteran: boolean(burial.veteran, `${path}.veteran`),
    ...Object.fromEntries(
      [
        "version",
        "burialDate",
        "intermentType",
        "intermentTypeLabel",
        "funeralHome",
        "sourceUrl",
        "militaryUnit",
        "militaryBranchCode",
        "militaryBranch",
        "militaryRankCode",
        "militaryRank",
        "militaryRankAbbreviation",
        "militaryRankPayGrade",
        "militaryWarServiceCode",
        "militaryWars",
        "militaryEnlistedDate",
        "militaryDischargedDate",
        "recordNotes",
        "reviewNotes",
        "reviewedBy",
        "reviewedAt",
        "notes",
        "auditEventId",
      ].map((key) => [key, optionalString(burial[key], `${path}.${key}`)]),
    ),
    birthPlace: optionalPlace(burial.birthPlace, `${path}.birthPlace`),
    deathPlace: optionalPlace(burial.deathPlace, `${path}.deathPlace`),
    militaryDecorations:
      burial.militaryDecorations == null
        ? undefined
        : array(burial.militaryDecorations, `${path}.militaryDecorations`).map((item, index) => {
            const at = `${path}.militaryDecorations[${index}]`;
            const decoration = object(item, at);
            return {
              id: string(decoration.id, `${at}.id`, true),
              code: string(decoration.code, `${at}.code`),
              label: string(decoration.label, `${at}.label`),
            };
          }),
    dataConfidence: optionalEnum(
      burial.dataConfidence,
      /** @type {const} */ (["unknown", "low", "medium", "high"]),
      `${path}.dataConfidence`,
    ),
    reviewStatus: optionalEnum(
      burial.reviewStatus,
      /** @type {const} */ (["unreviewed", "needs_review", "reviewed", "conflict"]),
      `${path}.reviewStatus`,
    ),
    sourceConflict:
      burial.sourceConflict == null
        ? undefined
        : boolean(burial.sourceConflict, `${path}.sourceConflict`),
    nhgInclusion: optionalEnum(
      burial.nhgInclusion,
      /** @type {const} */ (["listed", "not_listed", "not_checked", "unclear"]),
      `${path}.nhgInclusion`,
    ),
  };
}

/** @param {unknown} value @returns {import('./recordResponseTypes.mjs').GraveOverviewSummary[]} */
export function parseMarkerOverviewResponse(value) {
  return array(value, "overview").map((item, index) => {
    const path = `overview[${index}]`;
    const grave = object(item, path);
    const owners = array(grave.owners, `${path}.owners`).map((item, index) => {
      const pathAt = `${path}.owners[${index}]`;
      const owner = object(item, pathAt);
      return {
        id: string(owner.id, `${pathAt}.id`, true),
        displayName: string(owner.displayName, `${pathAt}.displayName`),
        firstName: string(owner.firstName, `${pathAt}.firstName`),
        lastName: string(owner.lastName, `${pathAt}.lastName`),
      };
    });
    const currentOwnerIds = array(grave.currentOwnerIds, `${path}.currentOwnerIds`).map(
      (id, index) => string(id, `${path}.currentOwnerIds[${index}]`, true),
    );
    const ownerIds = new Set(owners.map((owner) => owner.id));
    if (currentOwnerIds.some((id) => !ownerIds.has(id)))
      throw new ResponseContractError(`${path}.currentOwnerIds`);
    return {
      id: string(grave.id, `${path}.id`, true),
      cemeteryId: string(grave.cemeteryId, `${path}.cemeteryId`, true),
      burials: array(grave.burials, `${path}.burials`).map((burial, index) =>
        parseBurialOverview(burial, `${path}.burials[${index}]`),
      ),
      owners,
      currentOwnerIds,
    };
  });
}
