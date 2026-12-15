import assert from "node:assert/strict";
import test from "node:test";
import {
  parseBurialResponse,
  parseBurialOverview,
  parseMarkerOverviewResponse,
  ResponseContractError,
} from "../shared/recordResponseContracts.mjs";

const person = {
  id: "person-1",
  firstName: "",
  lastName: "Example",
  givenNameStatus: "no_given_name",
  displayName: "Unnamed child",
  birthDate: "about 1840",
  deathDate: "1901",
};
const burial = { id: "burial-1", person, veteran: false };
const grave = {
  id: "G-15",
  cemeteryId: "cemetery-1",
  burials: [burial],
  owners: [],
  currentOwnerIds: [],
};

test("legacy classification, nullable optional dates and historical text remain supported without inference", () => {
  const parsed = parseBurialResponse({
    ...burial,
    reviewedAt: null,
    sourceConflict: null,
    militaryDecorations: null,
  });
  assert.equal(parsed.recordStatusCode, undefined);
  assert.equal(parsed.reviewedAt, undefined);
  assert.equal(parsed.person.birthDate, "about 1840");
  assert.equal(parsed.person.givenNameStatus, "no_given_name");
  const custom = parseBurialOverview({
    ...burial,
    recordStatusCode: "custom_local_inscription",
    recordStatusLabel: "Local inscription",
  });
  assert.equal(custom.recordStatusCode, "custom_local_inscription");
  assert.equal(
    parseBurialOverview({ ...burial, recordStatusCode: "pre_need_inscription" }).recordStatusCode,
    "pre_need_inscription",
  );
});

test("complete burial responses preserve optional details and project only declared fields", () => {
  const place = {
    id: "place-1",
    displayName: "Example",
    locality: "",
    administrativeArea: "",
    countryName: "",
    countryCode: "",
    authorityName: "",
    authorityIdentifier: "",
    authorityUrl: "",
    verificationStatus: "verified",
  };
  const value = {
    ...burial,
    version: "v1",
    recordStatusCode: "interred",
    recordStatusLabel: "Interred",
    burialDate: "1901-01-01",
    birthPlace: place,
    deathPlace: place,
    militaryDecorations: [{ id: "medal-1", code: "local", label: "Local medal" }],
    dataConfidence: "high",
    reviewStatus: "reviewed",
    nhgInclusion: "listed",
    sourceConflict: false,
    reviewedAt: "2026-12-15T12:00:00Z",
    sourceUrl: "https://example.test",
    notes: "Recorded notes",
    auditEventId: "audit-1",
    privateDebug: "do not expose",
  };
  const parsed = parseBurialResponse(value);
  for (const [key, expected] of Object.entries(value))
    if (key !== "privateDebug") assert.deepEqual(JSON.parse(JSON.stringify(parsed[key])), expected);
  assert.equal(Object.hasOwn(parsed, "privateDebug"), false);
});

test("malformed response shapes fail with a path but never include private values in the message", () => {
  const malformed = [
    null,
    [],
    { ...burial, id: "" },
    { ...burial, veteran: "yes" },
    { ...burial, person: { ...person, birthDate: 1840 } },
    { ...burial, recordStatusCode: [] },
    { ...burial, reviewStatus: "unexpected" },
    { ...burial, militaryDecorations: [{}] },
    { ...burial, birthPlace: { id: "private birthplace" } },
  ];
  for (const value of malformed)
    assert.throws(
      () => parseBurialResponse(value),
      (error) =>
        error instanceof ResponseContractError &&
        Boolean(error.path) &&
        !error.message.includes("private birthplace"),
    );
});

test("marker envelope rejects missing identity/collections and inconsistent ownership references", () => {
  for (const value of [
    {},
    [null],
    [{ ...grave, cemeteryId: undefined }],
    [{ ...grave, burials: undefined }],
    [{ ...grave, owners: null }],
    [{ ...grave, currentOwnerIds: ["missing"] }],
    [{ ...grave, burials: [{ id: "b", person: null }] }],
  ]) {
    assert.throws(() => parseMarkerOverviewResponse(value), ResponseContractError);
  }
  const owner = {
    id: "owner-1",
    displayName: "Owner",
    firstName: "",
    lastName: "",
    fullAddress: "private address",
  };
  const parsed = parseMarkerOverviewResponse([
    { ...grave, owners: [owner], currentOwnerIds: [owner.id], notes: "private notes" },
  ]);
  assert.equal(parsed[0].burials[0].recordStatusCode, undefined);
  assert.equal(Object.hasOwn(parsed[0].owners[0], "fullAddress"), false);
  assert.equal(Object.hasOwn(parsed[0], "notes"), false);
});
