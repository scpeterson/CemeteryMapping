import assert from "node:assert/strict";
import test from "node:test";
import {
  createOwnershipEvent,
  getCemeteryData,
  getDetailedCemeteryData,
  getGraveSpace,
  getHeadstone,
  listHeadstoneLookupOptions,
  removeGravesiteOwnershipRight,
  updateBurial,
  updateGraveSpace,
  updateHeadstone,
} from "./cemeteryRepository.mjs";

function isGraveFeatureTableCheck(sql) {
  return sql.includes("information_schema.tables") && (sql.includes("grave_features") || sql.includes("maintenance_records") || sql.includes("headstone_relationships"));
}

function isOptionalDetailQuery(sql) {
  return sql.includes("FROM grave_features") || sql.includes("FROM maintenance_records") || sql.includes("FROM headstone_relationships");
}

function queryRows(sql) {
  if (isGraveFeatureTableCheck(sql)) return [{ exists: false }];
  if (sql.includes("information_schema.columns")) return [{ exists: true }];
  if (sql.includes("FROM grave_features")) return [];
  if (sql.includes("FROM maintenance_records")) return [];
  if (sql.includes("FROM headstone_relationships")) return [];
  if (sql.includes("ST_AsGeoJSON(headstones.geometry)::json")) {
    return [
      {
        id: "33333333-3333-4333-8333-333333333333",
        headstone_id: "HS-1",
        cemetery_id: "11111111-1111-4111-8111-111111111111",
        cemetery_name: "Sequential Cemetery",
        gravesite_id: "A-01-01",
        marker_type_code: "upright_headstone",
        marker_type_label: "Upright headstone",
        marker_scope_code: "single",
        marker_scope_label: "Single",
        condition_code: "good",
        geometry: '{"type":"Point","coordinates":[-80,40]}',
      },
      {
        id: "44444444-4444-4444-8444-444444444444",
        headstone_id: "TLC-HS-0173",
        cemetery_id: "11111111-1111-4111-8111-111111111111",
        cemetery_name: "Sequential Cemetery",
        gravesite_id: null,
        marker_type_code: "other",
        marker_type_label: "Other marker",
        marker_scope_code: "monolith",
        marker_scope_label: "Monolith",
        condition_code: "unknown",
        geometry: '{"type":"Point","coordinates":[-80.1,40.1]}',
      },
    ];
  }
  if (sql.includes("FROM cemeteries")) {
    return [{ id: "11111111-1111-4111-8111-111111111111", name: "Sequential Cemetery", geometry: "{}" }];
  }
  if (sql.includes("FROM sections")) return [];
  if (sql.includes("FROM lot_restricted_areas")) return [];
  if (sql.includes("FROM lots")) return [];
  if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) {
    return [
      {
        uuid: "22222222-2222-4222-8222-222222222222",
        cemetery_id: "11111111-1111-4111-8111-111111111111",
        cemetery_name: "Sequential Cemetery",
        section_id: "A",
        lot_id: "1",
        grave_id: "1",
        gravesite_id: "A-01-01",
        status: "occupied",
        geometry: "{}",
      },
    ];
  }
  if (sql.includes("FROM gravesites")) return [];
  if (sql.includes("FROM owners")) return [];
  if (sql.includes("FROM burials")) return [];
  if (sql.includes("FROM north_hills_ocr_entry_gravesite_links")) return [];
  if (sql.includes("FROM gravesite_media_assets")) return [];
  if (sql.includes("FROM headstones")) {
    return [
      {
        id: "33333333-3333-4333-8333-333333333333",
        headstone_id: "HS-1",
        marker_type_id: "44444444-4444-4444-8444-444444444444",
        marker_type_code: "upright_headstone",
        marker_type_label: "Upright headstone",
        material_id: "55555555-5555-4555-8555-555555555555",
        material_code: "granite",
        material_label: "Granite",
        condition_id: "66666666-6666-4666-8666-666666666666",
        condition_code: "good",
        condition_label: "Good",
        condition_notes: "Stable and legible",
        inscription: "In memory",
        design_notes: "Carved laurel flourish above surname",
        photo_url: "",
        last_inspected_at: "2026-05-28",
        relationship_type: "primary",
        relationship_notes: "",
        burial_ids: [],
        media_assets: [],
      },
    ];
  }
  throw new Error(`Unexpected query: ${sql}`);
}

function strictSequentialPool() {
  return {
    async connect() {
      let activeQueries = 0;
      return {
        async query(sql) {
          activeQueries += 1;
          assert.equal(activeQueries, 1, "queries on a checked-out pg client must not overlap");
          await Promise.resolve();
          activeQueries -= 1;
          return { rows: queryRows(sql) };
        },
        release() {},
      };
    },
  };
}

test("repository read queries do not overlap on the same pg client", async () => {
  const pool = strictSequentialPool();

  await getCemeteryData(pool);
  await getDetailedCemeteryData(pool);
  await getGraveSpace(pool, "11111111-1111-4111-8111-111111111111", "A-01-01");
});

test("cemetery map derives gravesite status from review flags, burials, and ownership rights", async () => {
  const queries = [];
  const pool = {
    async connect() {
      return {
        async query(sql) {
          queries.push(sql);
          return { rows: queryRows(sql) };
        },
        release() {},
      };
    },
  };

  await getCemeteryData(pool);

  const gravesQuery = queries.find((sql) => sql.includes("ST_AsGeoJSON(gravesites.geometry)::json"));
  assert.match(gravesQuery, /status_type\.code = 'needs_review'/u);
  assert.match(gravesQuery, /FROM burials status_burials/u);
  assert.match(gravesQuery, /WITH veteran_burials AS MATERIALIZED/u);
  assert.match(gravesQuery, /veteran_gravesite_uuids\.gravesite_uuid = gravesites\.id/u);
  assert.match(gravesQuery, /veteran_legacy_ids\.gravesite_id = gravesites\.gravesite_id/u);
  assert.match(gravesQuery, /lower\(btrim\(coalesce\(veteran, ''\)\)\)/u);
  assert.match(gravesQuery, /AS has_veteran/u);
  assert.match(gravesQuery, /THEN 'occupied'/u);
  assert.match(gravesQuery, /status_type\.code = 'sold'/u);
  assert.match(gravesQuery, /status_type\.code = 'reserved'/u);
  assert.match(gravesQuery, /FROM owners status_legacy_owners/u);
  assert.match(gravesQuery, /map_current_ownership AS MATERIALIZED/u);
  assert.equal([...gravesQuery.matchAll(/FROM current_ownership_right_owners\b/gu)].length, 1);
  assert.match(gravesQuery, /FROM map_current_ownership status_rights/u);
  assert.match(gravesQuery, /status_rights\.target_type = 'lot'/u);
  assert.match(gravesQuery, /THEN 'sold'/u);
  assert.match(gravesQuery, /status_burial_record_status\.code = 'pre_need_inscription'/u);
  assert.match(gravesQuery, /THEN 'reserved'/u);
  assert.match(gravesQuery, /THEN 'available'/u);
  assert.match(gravesQuery, /ELSE 'unknown'/u);
});

test("cemetery map data includes lightweight headstone point summaries", async () => {
  const data = await getCemeteryData(strictSequentialPool());

  assert.deepEqual(data.headstones, [
    {
      id: "33333333-3333-4333-8333-333333333333",
      headstoneId: "HS-1",
      cemeteryId: "11111111-1111-4111-8111-111111111111",
      cemeteryName: "Sequential Cemetery",
      gravesiteId: "A-01-01",
      graveKey: "11111111-1111-4111-8111-111111111111:A-01-01",
      label: "HS-1",
      markerTypeCode: "upright_headstone",
      markerType: "Upright headstone",
      markerScopeCode: "single",
      markerScope: "Single",
      condition: "good",
      geometry: { type: "Point", coordinates: [-80, 40] },
    },
    {
      id: "44444444-4444-4444-8444-444444444444",
      headstoneId: "TLC-HS-0173",
      cemeteryId: "11111111-1111-4111-8111-111111111111",
      cemeteryName: "Sequential Cemetery",
      gravesiteId: null,
      graveKey: "11111111-1111-4111-8111-111111111111:headstone:TLC-HS-0173",
      label: "TLC-HS-0173",
      markerTypeCode: "other",
      markerType: "Other marker",
      markerScopeCode: "monolith",
      markerScope: "Monolith",
      condition: "unknown",
      geometry: { type: "Point", coordinates: [-80.1, 40.1] },
    },
  ]);
});

test("cemetery map data includes lot burial use restrictions", async () => {
  const polygon = '{"type":"MultiPolygon","coordinates":[[[[-80,40],[-80,40.1],[-79.9,40.1],[-79.9,40],[-80,40]]]]}';
  const restrictedPolygon = '{"type":"MultiPolygon","coordinates":[[[[-80,40],[-80,40.04],[-79.9,40.04],[-79.9,40],[-80,40]]]]}';
  const pool = {
    async connect() {
      return {
        async query(sql) {
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM cemeteries")) {
            return { rows: [{ id: "11111111-1111-4111-8111-111111111111", name: "Sequential Cemetery", geometry: polygon }] };
          }
          if (sql.includes("FROM sections")) return { rows: [] };
          if (sql.includes("FROM lot_restricted_areas")) {
            return {
              rows: [
                {
                  id: "55555555-5555-4555-8555-555555555555",
                  lot_id: "62",
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  lot_name: "A-62",
                  restriction_type: "no_gravesites_or_markers",
                  name: "A-62 southern 2/5",
                  notes: "Southern two possible gravesite positions cannot contain gravesites or markers.",
                  geometry: restrictedPolygon,
                },
              ],
            };
          }
          if (sql.includes("FROM lots")) {
            return {
              rows: [
                {
                  id: "44444444-4444-4444-8444-444444444444",
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  lot_id: "61",
                  section_id: "A",
                  block_id: null,
                  name: "A-61",
                  burial_use_status: "non_burial",
                  burial_use_notes: "Lot exists in the cemetery lot grid, but it cannot contain gravesites or markers.",
                  geometry_type: "schematic",
                  geometry_confidence: "reviewed",
                  geometry: polygon,
                },
              ],
            };
          }
          if (sql.includes("FROM gravesites")) return { rows: [] };
          if (sql.includes("ST_AsGeoJSON(headstones.geometry)::json")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {},
      };
    },
  };

  const data = await getCemeteryData(pool);

  assert.equal(data.lots[0].burialUseStatus, "non_burial");
  assert.equal(data.lots[0].burialUseNotes, "Lot exists in the cemetery lot grid, but it cannot contain gravesites or markers.");
  assert.deepEqual(data.lotRestrictedAreas, [
    {
      id: "55555555-5555-4555-8555-555555555555",
      lotId: "62",
      cemeteryId: "11111111-1111-4111-8111-111111111111",
      lotName: "A-62",
      restrictionType: "no_gravesites_or_markers",
      name: "A-62 southern 2/5",
      notes: "Southern two possible gravesite positions cannot contain gravesites or markers.",
      geometry: JSON.parse(restrictedPolygon),
    },
  ]);
});

test("cemetery map data can include standalone markers without active gravesites", async () => {
  const queries = [];
  const pool = {
    async connect() {
      return {
        async query(sql) {
          queries.push(sql);
          return { rows: queryRows(sql) };
        },
        release() {},
      };
    },
  };

  await getCemeteryData(pool);

  const headstonesQuery = queries.find((sql) => sql.includes("ST_AsGeoJSON(headstones.geometry)::json"));
  assert.match(headstonesQuery, /LEFT JOIN gravesites/u);
  assert.match(headstonesQuery, /JOIN LATERAL/u);
  assert.match(headstonesQuery, /ST_Covers\(cemeteries\.geometry, headstones\.geometry\)/u);
});

test("repository can redact ownership data from grave detail reads", async () => {
  let ownerQueryCount = 0;
  const pool = {
    async connect() {
      return {
        async query(sql) {
          if (sql.includes("UNION ALL") && sql.includes("FROM owners") && sql.includes("current_ownership_right_owners")) ownerQueryCount += 1;
          return { rows: queryRows(sql) };
        },
        release() {},
      };
    },
  };

  const grave = await getGraveSpace(pool, "11111111-1111-4111-8111-111111111111", "A-01-01", { includeOwnership: false });

  assert.equal(ownerQueryCount, 0);
  assert.deepEqual(grave.owners, []);
  assert.deepEqual(grave.currentOwnerIds, []);
  assert.deepEqual(grave.ownershipHistory, []);
  assert.equal(grave.headstones[0].condition.label, "Good");
  assert.deepEqual(grave.mediaAssets, []);
});

test("lookup options include active military service lookups", async () => {
  const pool = {
    async connect() {
      return {
        async query(sql) {
          if (sql.includes(" AS reference_lists")) {
            const reference_lists = {};
            for (const match of sql.matchAll(/q(\d+) AS MATERIALIZED \(([\s\S]*?)\)(?=,\nq\d+ AS MATERIALIZED| SELECT jsonb_build_object)/gu)) reference_lists[`q${match[1]}`] = (await this.query(match[2])).rows;
            return { rows: [{ reference_lists }] };
          }

          if (sql.includes("FROM marker_types")) return { rows: [] };
          if (sql.includes("FROM marker_scope_types")) {
            return { rows: [{ id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", code: "monolith", label: "Monolith" }] };
          }
          if (sql.includes("FROM marker_material_types")) return { rows: [] };
          if (sql.includes("FROM headstone_condition_types")) return { rows: [] };
          if (sql.includes("FROM headstone_vase_types")) {
            return {
              rows: [
                { id: "88888888-8888-4888-8888-888888888888", code: "in_ground", label: "In-ground vase" },
                { id: "99999999-9999-4999-8999-999999999999", code: "missing_or_removed", label: "Missing or removed" },
              ],
            };
          }
          if (sql.includes("FROM headstone_vase_material_types")) {
            return {
              rows: [
                { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", code: "bronze", label: "Bronze" },
                { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", code: "plastic", label: "Plastic" },
              ],
            };
          }
          if (sql.includes("FROM headstone_vase_placement_types")) {
            return {
              rows: [
                { id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc", code: "in_ground", label: "In ground" },
                { id: "dddddddd-dddd-4ddd-8ddd-dddddddddddd", code: "attached_to_marker", label: "Attached to marker" },
              ],
            };
          }
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("information_schema.tables")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM grave_feature_types")) {
            return {
              rows: [
                { id: "12121212-1212-4121-8121-121212121212", code: "flag_holder", label: "Flag holder" },
                { id: "34343434-3434-4343-8343-343434343434", code: "veteran_star", label: "Veteran star" },
              ],
            };
          }
          if (sql.includes("FROM grave_feature_subtypes")) {
            return {
              rows: [
                {
                  id: "56565656-5656-4565-8565-565656565656",
                  code: "us_veteran_star",
                  label: "U.S. Veteran star",
                  featureTypeCode: "flag_holder",
                },
              ],
            };
          }
          if (sql.includes("FROM grave_feature_placement_types")) {
            return {
              rows: [{ id: "78787878-7878-4787-8787-787878787878", code: "separate", label: "Separate from marker" }],
            };
          }
          if (sql.includes("FROM grave_feature_material_types")) {
            return {
              rows: [{ id: "90909090-9090-4909-8909-909090909090", code: "bronze", label: "Bronze" }],
            };
          }
          if (sql.includes("FROM burial_interment_types")) {
            return {
              rows: [
                { id: "66666666-6666-4666-8666-666666666666", code: "casket", label: "Casket" },
                { id: "77777777-7777-4777-8777-777777777777", code: "urn", label: "Funeral urn" },
              ],
            };
          }
          if (sql.includes("FROM burial_record_status_types")) {
            return {
              rows: [
                { id: "19191919-1919-4191-8191-191919191919", code: "interred", label: "Interred" },
                { id: "20202020-2020-4202-8202-202020202020", code: "pre_need_inscription", label: "Pre-need inscription" },
              ],
            };
          }
          if (sql.includes("FROM military_branch_types")) {
            return {
              rows: [
                { id: "11111111-1111-4111-8111-111111111111", code: "army", label: "U.S. Army" },
                { id: "22222222-2222-4222-8222-222222222222", code: "marine_corps", label: "U.S. Marine Corps" },
                { id: "33333333-3333-4333-8333-333333333333", code: "navy", label: "U.S. Navy" },
              ],
            };
          }
          if (sql.includes("FROM military_rank_types")) {
            return {
              rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", code: "pfc", label: "Private First Class", abbreviation: "PFC", payGrade: "E-3", militaryBranchCode: "army" }],
            };
          }
          if (sql.includes("FROM military_war_service_types")) {
            return {
              rows: [
                { id: "44444444-4444-4444-8444-444444444444", code: "world_war_i", label: "World War I" },
                { id: "55555555-5555-4555-8555-555555555555", code: "world_war_ii", label: "World War II" },
              ],
            };
          }
          if (sql.includes("FROM military_decoration_types")) {
            return {
              rows: [
                { id: "66666666-6666-4666-8666-666666666666", code: "purple_heart", label: "Purple Heart" },
                { id: "77777777-7777-4777-8777-777777777777", code: "bronze_star_medal", label: "Bronze Star Medal" },
              ],
            };
          }
          if (sql.includes("FROM places")) {
            return {
              rows: [
                {
                  id: "12121212-1212-4121-8121-121212121212",
                  code: "GEOID 0535710",
                  label: "Jonesboro, Arkansas, United States",
                  locality: "Jonesboro",
                  administrativeArea: "Arkansas",
                  countryName: "United States",
                  countryCode: "US",
                  authorityName: "U.S. Census Bureau TIGERweb",
                  authorityIdentifier: "GEOID 0535710",
                  authorityUrl: "https://tigerweb.geo.census.gov/",
                  verificationStatus: "verified",
                },
              ],
            };
          }
          if (sql.includes("FROM maintenance_issue_types")) {
            return {
              rows: [{ id: "abababab-abab-4aba-8bab-abababababab", code: "illegible", label: "Illegible" }],
            };
          }
          if (sql.includes("FROM maintenance_action_types")) {
            return {
              rows: [{ id: "cdcdcdcd-cdcd-4cdc-8dcd-cdcdcdcdcdcd", code: "cleaned", label: "Cleaned" }],
            };
          }
          if (sql.includes("FROM maintenance_priority_types")) {
            return {
              rows: [{ id: "efefefef-efef-4efe-8fef-efefefefefef", code: "normal", label: "Normal" }],
            };
          }
          if (sql.includes("FROM headstones")) {
            return {
              rows: [{ id: "33333333-3333-4333-8333-333333333333", code: "TLC-HS-0001", label: "TLC-HS-0001" }],
            };
          }
          if (sql.includes("FROM gravesites")) {
            return {
              rows: [{ id: "66666666-6666-4666-8666-666666666666", code: "C-0001", label: "C-0001" }],
            };
          }
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {},
      };
    },
  };

  const lookups = await listHeadstoneLookupOptions(pool);

  assert.deepEqual(
    lookups.markerScopes.map((scope) => scope.code),
    ["monolith"],
  );
  assert.deepEqual(
    lookups.vaseTypes.map((type) => type.code),
    ["in_ground", "missing_or_removed"],
  );
  assert.deepEqual(
    lookups.vaseMaterials.map((material) => material.code),
    ["bronze", "plastic"],
  );
  assert.deepEqual(
    lookups.vasePlacements.map((placement) => placement.code),
    ["in_ground", "attached_to_marker"],
  );
  assert.deepEqual(
    lookups.graveFeatureTypes.map((featureType) => featureType.code),
    ["flag_holder", "veteran_star"],
  );
  assert.deepEqual(
    lookups.graveFeatureSubtypes.map((featureSubtype) => featureSubtype.code),
    ["us_veteran_star"],
  );
  assert.deepEqual(
    lookups.graveFeaturePlacements.map((placement) => placement.code),
    ["separate"],
  );
  assert.deepEqual(
    lookups.graveFeatureMaterials.map((material) => material.code),
    ["bronze"],
  );
  assert.deepEqual(
    lookups.intermentTypes.map((type) => type.code),
    ["casket", "urn"],
  );
  assert.deepEqual(
    lookups.burialRecordStatuses.map((status) => status.code),
    ["interred", "pre_need_inscription"],
  );
  assert.deepEqual(
    lookups.militaryBranches.map((branch) => branch.code),
    ["army", "marine_corps", "navy"],
  );
  assert.deepEqual(lookups.militaryRanks, [
    { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", code: "pfc", label: "Private First Class", abbreviation: "PFC", payGrade: "E-3", militaryBranchCode: "army" },
  ]);
  assert.deepEqual(
    lookups.militaryWarServices.map((service) => service.code),
    ["world_war_i", "world_war_ii"],
  );
  assert.deepEqual(
    lookups.militaryDecorations.map((decoration) => decoration.code),
    ["purple_heart", "bronze_star_medal"],
  );
  assert.deepEqual(
    lookups.verifiedPlaces.map((place) => place.code),
    ["GEOID 0535710"],
  );
  assert.deepEqual(
    lookups.maintenanceIssueTypes.map((issue) => issue.code),
    ["illegible"],
  );
  assert.deepEqual(
    lookups.maintenanceActionTypes.map((action) => action.code),
    ["cleaned"],
  );
  assert.deepEqual(
    lookups.maintenancePriorities.map((priority) => priority.code),
    ["normal"],
  );
});

test("grave detail reads use the current military service schema", async () => {
  const pool = {
    async connect() {
      return {
        async query(sql) {
          if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) {
            return {
              rows: [
                {
                  uuid: "22222222-2222-4222-8222-222222222222",
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  cemetery_name: "Sequential Cemetery",
                  section_id: "A",
                  lot_id: "1",
                  grave_id: "1",
                  gravesite_id: "A-01-01",
                  status: "occupied",
                  geometry: "{}",
                },
              ],
            };
          }
          if (sql.includes("FROM current_ownership_right_owners current_owner")) return { rows: [] };
          if (sql.includes("FROM burials")) {
            assert.match(sql, /military_branch_types\.label AS military_branch/u);
            assert.match(sql, /military_war_service_types\.code AS military_war_service_code/u);
            assert.match(sql, /military_war_service_types\.label AS military_wars/u);
            return {
              rows: [
                {
                  id: "88888888-8888-4888-8888-888888888888",
                  gravesite_uuid: "22222222-2222-4222-8222-222222222222",
                  first_name: "Mabel",
                  last_name: "Stone",
                  full_name: "Mabel Stone",
                  birth_date: null,
                  death_date: null,
                  burial_date: null,
                  interment_type: "casket",
                  funeral_home: null,
                  veteran: "Yes",
                  military_branch: null,
                  military_wars: null,
                  notes: null,
                },
              ],
            };
          }
          if (sql.includes("FROM headstones")) return { rows: [] };
          if (sql.includes("FROM north_hills_ocr_entry_gravesite_links")) return { rows: [] };
          if (sql.includes("FROM gravesite_media_assets")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {},
      };
    },
  };

  const grave = await getGraveSpace(pool, "11111111-1111-4111-8111-111111111111", "A-01-01", { includeOwnership: false });

  assert.equal(grave.burials[0].veteran, true);
  assert.equal(grave.burials[0].militaryBranch, "");
  assert.equal(grave.burials[0].militaryWars, "");
});

test("createOwnershipEvent rejects a whole-lot owner that conflicts with a direct gravesite owner", async () => {
  const queries = [];
  const client = {
    async query(sql, values = []) {
      queries.push({ sql, values });
      if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) return { rows: [{
        id: "22222222-2222-4222-8222-222222222222", cemetery_id: "11111111-1111-4111-8111-111111111111",
        gravesite_id: "TLC-GPS-0176", lot_uuid: "99999999-9999-4999-8999-999999999999",
      }] };
      if (sql.includes("FROM current_ownership_right_owners current_owner")) return { rows: [{ display_name: "Henry T. McWilliams" }] };
      return { rows: [] };
    },
    release() {},
  };
  await assert.rejects(
    createOwnershipEvent(
      { async connect() { return client; } },
      "11111111-1111-4111-8111-111111111111",
      "TLC-GPS-0176",
      {
        owners: [{ firstName: "Herman L.", lastName: "Wolf" }], previousOwners: [], eventType: "deed",
        targetScope: "selected_lot", targetGravesiteIds: [], effectiveDate: "1965-11-14",
        deedOnFile: false, deedRegisterOnFile: true, documentReference: "Registry", notes: "",
      },
    ),
    /Whole-lot ownership conflicts with direct gravesite ownership by Henry T\. McWilliams/u,
  );
  assert.equal(queries.at(-1).sql, "ROLLBACK");
  assert.equal(queries.some(({ sql }) => sql.includes("INSERT INTO ownership_events")), false);
});

test("createOwnershipEvent permits whole-lot ownership for the same direct owner", async () => {
  const queries = [];
  const client = {
    async query(sql) {
      queries.push(sql);
      if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) return { rows: [{
        id: "22222222-2222-4222-8222-222222222222", cemetery_id: "11111111-1111-4111-8111-111111111111",
        gravesite_id: "TLC-GPS-0174", lot_uuid: "99999999-9999-4999-8999-999999999999",
      }] };
      if (sql.includes("FROM current_ownership_right_owners current_owner")) return { rows: [{ display_name: "Henry T. McWilliams" }] };
      if (sql.includes("INSERT INTO ownership_events")) return { rows: [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }] };
      if (sql.includes("INSERT INTO ownership_parties")) return { rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }] };
      return { rows: [] };
    },
    release() {},
  };
  const result = await createOwnershipEvent(
    { async connect() { return client; } },
    "11111111-1111-4111-8111-111111111111",
    "TLC-GPS-0174",
    {
      owners: [{ firstName: "Henry T", lastName: "McWilliams" }], previousOwners: [], eventType: "deed",
      targetScope: "selected_lot", targetGravesiteIds: [], effectiveDate: "1966-01-24",
      deedOnFile: false, deedRegisterOnFile: true, documentReference: "Registry", notes: "",
    },
  );
  assert.deepEqual(result, { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" });
  assert.ok(queries.some((sql) => sql.includes("INSERT INTO ownership_events")));
});

test("repository maps generalized gravesite ownership rights into owner detail", async () => {
  const graveUuid = "22222222-2222-4222-8222-222222222222";
  const ownerId = "ownership-party-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const pool = {
    async connect() {
      return {
        async query(sql) {
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) {
            return {
              rows: [
                {
                  uuid: graveUuid,
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  cemetery_name: "Sequential Cemetery",
                  section_id: "G",
                  lot_id: null,
                  grave_id: "50",
                  gravesite_id: "G-050",
                  status: "sold",
                  cost: null,
                  geometry: "{}",
                },
              ],
            };
          }
          if (sql.includes("FROM owners") && sql.includes("current_ownership_right_owners")) {
            return {
              rows: [
                {
                  id: ownerId,
                  gravesite_uuid: graveUuid,
                  owner: null,
                  co_owner: null,
                  display_name: "Baur, L & R",
                  full_address: null,
                  phone: null,
                  email: null,
                  sale_date: null,
                  effective_date: null,
                  effective_date_text: "2026-06-03",
                  deed_on_file: false,
                  deed_register_on_file: true,
                  recorded_at: "2026-06-03T12:00:00.000Z",
                  event_type: "deed",
                  recorded_by: "Section G Plot Plan With Notations.pdf",
                  document_reference: "Section G Plot Plan With Notations.pdf page 2",
                  notes: "burial_right gravesite Imported from page 2 deed holder list.",
                  created_at: "2026-06-03T12:00:00.000Z",
                  ownership_event_id: "ownership-event-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                },
              ],
            };
          }
          if (sql.includes("FROM burials")) return { rows: [] };
          if (sql.includes("FROM headstones")) return { rows: [] };
          if (sql.includes("FROM north_hills_ocr_entry_gravesite_links")) return { rows: [] };
          if (sql.includes("FROM gravesite_media_assets")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {},
      };
    },
  };

  const grave = await getGraveSpace(pool, "11111111-1111-4111-8111-111111111111", "G-050");

  assert.equal(grave.owners[0].id, ownerId);
  assert.equal(grave.owners[0].displayName, "Baur, L & R");
  assert.equal(grave.owners[0].contactNote, undefined);
  assert.equal(grave.owners[0].effectiveDate, "2026-06-03");
  assert.equal(grave.owners[0].deedOnFile, false);
  assert.equal(grave.owners[0].deedRegisterOnFile, true);
  assert.deepEqual(grave.currentOwnerIds, [ownerId]);
  assert.deepEqual(grave.ownershipHistory[0], {
    id: "ownership-event-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    ownerIds: [ownerId],
    eventType: "purchase",
    effectiveDate: "2026-06-03",
    recordedBy: "Section G Plot Plan With Notations.pdf",
    documentReference: "Section G Plot Plan With Notations.pdf page 2",
    notes: "burial_right gravesite Imported from page 2 deed holder list.",
    fromOwnerNames: [],
    toOwnerNames: ["Baur, L & R"],
  });
});

test("repository maps generalized lot ownership rights into grave owner detail", async () => {
  const graveUuid = "22222222-2222-4222-8222-222222222222";
  const lotUuid = "99999999-9999-4999-8999-999999999999";
  const ownerId = "ownership-party-aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const queries = [];
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) {
            return {
              rows: [
                {
                  uuid: graveUuid,
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  cemetery_name: "Sequential Cemetery",
                  section_id: "B",
                  lot_id: "166",
                  lot_uuid: lotUuid,
                  grave_id: "1",
                  gravesite_id: "B-0166-01",
                  status: "sold",
                  cost: null,
                  geometry: "{}",
                },
              ],
            };
          }
          if (sql.includes("FROM owners") && sql.includes("current_ownership_right_owners")) {
            return {
              rows: [
                {
                  id: ownerId,
                  gravesite_uuid: graveUuid,
                  owner: null,
                  co_owner: null,
                  display_name: "Charles R. and Ruth M. Soergel",
                  full_address: null,
                  phone: null,
                  email: null,
                  sale_date: null,
                  effective_date: "2026-05-31",
                  recorded_at: "2026-06-03T12:00:00.000Z",
                  event_type: "deed",
                  recorded_by: "power@example.test",
                  document_reference: "Deed book 1 page 2",
                  notes: "burial_right lot Manual ownership workflow target: selected lot.",
                  created_at: "2026-06-03T12:00:00.000Z",
                  ownership_event_id: "ownership-event-bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
                },
              ],
            };
          }
          if (sql.includes("FROM burials")) return { rows: [] };
          if (sql.includes("FROM headstones")) return { rows: [] };
          if (sql.includes("FROM north_hills_ocr_entry_gravesite_links")) return { rows: [] };
          if (sql.includes("FROM gravesite_media_assets")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {},
      };
    },
  };

  const grave = await getGraveSpace(pool, "11111111-1111-4111-8111-111111111111", "B-0166-01");
  const ownershipQuery = queries.find((query) => query.sql.includes("JOIN selected_grave"))?.sql ?? "";

  assert.match(ownershipQuery, /current_ownership_right_owners\.target_type = 'lot'/u);
  assert.equal(grave.owners[0].displayName, "Charles R. and Ruth M. Soergel");
  assert.deepEqual(grave.currentOwnerIds, [ownerId]);
  assert.equal(grave.ownershipHistory[0].documentReference, "Deed book 1 page 2");
});

test("createOwnershipEvent records a scoped whole-lot ownership event", async () => {
  const queries = [];
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") return { rows: [] };
          if (sql.includes("SELECT set_config")) return { rows: [] };
          if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) {
            return {
              rows: [
                {
                  id: "22222222-2222-4222-8222-222222222222",
                  cemetery_id: "11111111-1111-4111-8111-111111111111",
                  gravesite_id: "B-0166-01",
                  lot_uuid: "99999999-9999-4999-8999-999999999999",
                },
              ],
            };
          }
          if (sql.includes("INSERT INTO ownership_parties")) return { rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }] };
          if (sql.includes("INSERT INTO ownership_events")) return { rows: [{ id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" }] };
          if (sql.includes("FROM current_ownership_right_owners current_owner")) return { rows: [] };
          if (sql.includes("INSERT INTO ownership_event_parties")) return { rows: [] };
          if (sql.includes("INSERT INTO ownership_event_rights")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {
          queries.push({ sql: "RELEASE", values: [] });
        },
      };
    },
  };

  const created = await createOwnershipEvent(
    pool,
    "11111111-1111-4111-8111-111111111111",
    "B-0166-01",
    {
      owners: [{ firstName: "Charles R. and Ruth M.", lastName: "Soergel", fullAddress: "123 Main St", municipality: "North Hills", state: "PA", zip: "19038", shareNumerator: null, shareDenominator: null }],
      previousOwners: [],
      eventType: "deed",
      targetScope: "selected_lot",
      effectiveDate: "2026-05-31",
      deedOnFile: false,
      deedRegisterOnFile: true,
      documentReference: "Deed book 1 page 2",
      notes: "Entered from scanned deed.",
    },
    {
      actorUser: { email: "power@example.test" },
      allowedCemeteryIds: ["11111111-1111-4111-8111-111111111111"],
    },
  );

  const eventQuery = queries.find((query) => query.sql.includes("INSERT INTO ownership_events"));
  const rightQuery = queries.find((query) => query.sql.includes("INSERT INTO ownership_event_rights"));

  assert.deepEqual(created, { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" });
  assert.deepEqual(eventQuery?.values, [
    "11111111-1111-4111-8111-111111111111",
    "deed",
    "2026-05-31",
    "2026-05-31",
    false,
    true,
    "power@example.test",
    "Deed book 1 page 2",
    "Entered from scanned deed.",
  ]);
  assert.deepEqual(rightQuery?.values, [
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "lot",
    "99999999-9999-4999-8999-999999999999",
    null,
    "burial_right | lot | Manual ownership workflow target: selected lot.",
  ]);
});

test("removeGravesiteOwnershipRight soft-deletes one direct connection within cemetery scope", async () => {
  const queries = [];
  const client = {
    async query(sql, values = []) {
      queries.push({ sql, values });
      if (sql.includes("UPDATE ownership_event_rights")) return { rowCount: 1, rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }] };
      return { rows: [] };
    },
    release() {},
  };
  const result = await removeGravesiteOwnershipRight(
    { async connect() { return client; } },
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    {
      actorUser: { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", email: "admin@example.test" },
      reason: "Assigned to wrong gravesite",
      allowedCemeteryIds: ["11111111-1111-4111-8111-111111111111"],
    },
  );
  const update = queries.find(({ sql }) => sql.includes("UPDATE ownership_event_rights"));
  assert.deepEqual(result, { id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" });
  assert.match(update.sql, /target_type = 'gravesite'/u);
  assert.match(update.sql, /deleted_at = now\(\)/u);
  assert.deepEqual(update.values, [
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    "Assigned to wrong gravesite",
    ["11111111-1111-4111-8111-111111111111"],
  ]);
  assert.equal(queries.at(-1).sql, "COMMIT");
});

test("removeGravesiteOwnershipRight leaves unmatched or lot-level rights unchanged", async () => {
  const queries = [];
  const client = {
    async query(sql) {
      queries.push(sql);
      if (sql.includes("UPDATE ownership_event_rights")) return { rowCount: 0, rows: [] };
      return { rows: [] };
    },
    release() {},
  };
  const result = await removeGravesiteOwnershipRight({ async connect() { return client; } }, "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
  assert.equal(result, undefined);
  assert.equal(queries.at(-1), "ROLLBACK");
});

test("updateHeadstone mutation state query qualifies joined id columns", async () => {
  const queries = [];
  const headstoneRow = {
    id: "33333333-3333-4333-8333-333333333333",
    cemetery_id: "11111111-1111-4111-8111-111111111111",
    headstone_id: "HS-1",
    marker_type_id: "44444444-4444-4444-8444-444444444444",
    marker_type_code: "upright_headstone",
    marker_type_label: "Upright headstone",
    material_id: "55555555-5555-4555-8555-555555555555",
    material_type_id: "55555555-5555-4555-8555-555555555555",
    material_type_code: "granite",
    material_code: "granite",
    material_label: "Granite",
    condition_id: "66666666-6666-4666-8666-666666666666",
    condition_type_id: "66666666-6666-4666-8666-666666666666",
    condition_type_code: "good",
    condition_code: "good",
    condition_label: "Good",
    condition: "good",
    condition_notes: "Stable and legible",
    inscription: "In memory",
    design_notes: "Carved laurel flourish above surname",
    photo_url: "",
    last_inspected_at: "2026-05-28",
    updated_at: "2026-05-31T12:00:00.000Z",
    relationship_type: "primary",
    relationship_notes: "",
    burial_ids: [],
    north_hills_evidence: [],
    media_assets: [],
  };
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") return { rows: [] };
          if (sql.includes("SELECT set_config")) return { rows: [] };
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FOR UPDATE")) return { rows: [headstoneRow] };
          if (sql.includes("UPDATE headstones")) return { rows: [headstoneRow] };
          if (sql.includes("FROM audit_events") && sql.includes("transaction_id")) return { rows: [] };
          if (sql.includes("INSERT INTO audit_events")) return { rows: [{ id: "77777777-7777-4777-8777-777777777777" }] };
          if (sql.includes("FROM headstones") && sql.includes("WHERE headstones.id = $1")) return { rows: [headstoneRow] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {
          queries.push({ sql: "RELEASE", values: [] });
        },
      };
    },
  };

  const updated = await updateHeadstone(pool, "33333333-3333-4333-8333-333333333333", {
    markerTypeId: "44444444-4444-4444-8444-444444444444",
    markerScopeId: "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
    materialId: "55555555-5555-4555-8555-555555555555",
    conditionId: "66666666-6666-4666-8666-666666666666",
    vaseTypeId: "88888888-8888-4888-8888-888888888888",
    vaseMaterialId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    vasePlacementId: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    vaseNotes: "NHG: vase in ground",
    conditionNotes: "Stable and legible",
    inscription: "In memory",
    designNotes: "Carved laurel flourish above surname",
    photoUrl: "",
    lastInspectedAt: "2026-05-28",
    nhgInclusion: "not_listed",
    provenanceVerificationSource: "field_survey",
    provenanceVerifiedAt: "2026-05-28",
  });

  const mutationStateQuery = queries.find((query) => query.sql.includes("FOR UPDATE"))?.sql ?? "";
  assert.match(mutationStateQuery, /headstones\.id::text/u);
  assert.match(mutationStateQuery, /ST_Covers\(cemeteries\.geometry, headstones\.geometry\)/u);
  assert.match(mutationStateQuery, /FOR UPDATE OF headstones/u);
  assert.doesNotMatch(mutationStateQuery, /SELECT\s+id::text,/u);
  assert.equal(updated?.id, "33333333-3333-4333-8333-333333333333");
  assert.equal(updated?.designNotes, "Carved laurel flourish above surname");
  assert.equal(Object.hasOwn(updated, "backDescription"), false);
  const updateQuery = queries.find((query) => query.sql.includes("UPDATE headstones"));
  assert.deepEqual(updateQuery?.values.slice(7, 10), ["NHG: vase in ground", "Stable and legible", "In memory"]);
  assert.deepEqual(updateQuery?.values.slice(10, 12), ["Carved laurel flourish above surname", null]);
  assert.deepEqual(JSON.parse(updateQuery?.values[13]), {
    nhgInclusion: "not_listed",
    verificationSourceType: "field_survey",
    verifiedAt: "2026-05-28",
  });
  assert.match(updateQuery?.sql ?? "", /source_properties[\s\S]*NormalizedProvenance/u);
});

test("getHeadstone returns standalone marker detail without a gravesite", async () => {
  const queries = [];
  const headstoneRow = {
    id: "44444444-4444-4444-8444-444444444444",
    headstone_id: "TLC-HS-0173",
    marker_type_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    marker_type_code: "other",
    marker_type_label: "Other marker",
    material_id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
    material_code: "granite",
    material_label: "Granite",
    condition_id: "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
    condition_code: "unknown",
    condition_label: "Unknown",
    condition_notes: "",
    inscription: "F.B.",
    design_notes: "",
    photo_url: "",
    last_inspected_at: null,
    relationship_type: "primary",
    relationship_notes: null,
    associated_gravesite_ids: ["TLC-GPS-0173"],
    burial_ids: [],
    north_hills_evidence: [],
    media_assets: [],
  };
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM headstones") && sql.includes("WHERE headstones.id = $1")) return { rows: [headstoneRow] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {
          queries.push({ sql: "RELEASE", values: [] });
        },
      };
    },
  };

  const headstone = await getHeadstone(pool, "44444444-4444-4444-8444-444444444444");

  assert.equal(headstone?.headstoneId, "TLC-HS-0173");
  assert.equal(headstone?.inscription, "F.B.");
  assert.equal(headstone?.markerType.code, "other");
  assert.deepEqual(headstone?.associatedGravesiteIds, ["TLC-GPS-0173"]);
  const detailQuery = queries.find((query) => query.sql.includes("FROM headstones") && query.sql.includes("WHERE headstones.id = $1"));
  assert.deepEqual(detailQuery?.values, ["44444444-4444-4444-8444-444444444444"]);
});

test("updateGraveSpace updates editable gravesite fields with cemetery scope", async () => {
  const queries = [];
  const graveRow = {
    version: "1",
    uuid: "22222222-2222-4222-8222-222222222222",
    cemetery_id: "11111111-1111-4111-8111-111111111111",
    cemetery_name: "Trinity Lutheran Church Cemetery",
    section_id: "C",
    lot_id: "166",
    grave_id: "0166A",
    gravesite_id: "TLC-GPS-0166-01",
    name: "Ruth M. Soergel",
    status_type_id: "99999999-9999-4999-8999-999999999999",
    status: "occupied",
    cost: "1200.00",
    geometry: { type: "MultiPolygon", coordinates: [] },
    updated_at: "2026-05-31T12:00:00.000Z",
  };
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") return { rows: [] };
          if (sql.includes("SELECT set_config")) return { rows: [] };
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("FOR UPDATE")) return { rows: [graveRow] };
          if (sql.includes("UPDATE gravesites")) return { rows: [graveRow] };
          if (sql.includes("FROM audit_events") && sql.includes("transaction_id")) return { rows: [] };
          if (sql.includes("INSERT INTO audit_events")) return { rows: [{ id: "77777777-7777-4777-8777-777777777777" }] };
          if (sql.includes("FROM gravesites") && sql.includes("LIMIT 1")) return { rows: [graveRow] };
          if (sql.includes("FROM owners")) return { rows: [] };
          if (sql.includes("FROM burials")) return { rows: [] };
          if (sql.includes("FROM headstones")) return { rows: [] };
          if (sql.includes("FROM north_hills_ocr_entry_gravesite_links")) return { rows: [] };
          if (sql.includes("FROM gravesite_media_assets")) return { rows: [] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          if (isOptionalDetailQuery(sql)) return { rows: [] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {
          queries.push({ sql: "RELEASE", values: [] });
        },
      };
    },
  };

  const updated = await updateGraveSpace(
    pool,
    "11111111-1111-4111-8111-111111111111",
    "TLC-GPS-0166-01",
    {
      expectedVersion: "1",
      name: "Ruth M. Soergel",
      status: "occupied",
      cost: 1200,
    },
    { allowedCemeteryIds: ["11111111-1111-4111-8111-111111111111"] },
  );

  const updateQuery = queries.find((query) => query.sql.includes("UPDATE gravesites"));
  const mutationStateQuery = queries.find((query) => query.sql.includes("FOR UPDATE"))?.sql ?? "";
  assert.match(mutationStateQuery, /FOR UPDATE OF gravesites/u);
  assert.match(updateQuery?.sql ?? "", /SET name = \$2/u);
  assert.match(updateQuery?.sql ?? "", /status_type_id = \(/u);
  assert.doesNotMatch(updateQuery?.sql ?? "", /status = \$3/u);
  assert.deepEqual(updateQuery?.values, ["22222222-2222-4222-8222-222222222222", "Ruth M. Soergel", "occupied", 1200]);
  assert.equal(updated?.name, "Ruth M. Soergel");
  assert.equal(updated?.status, "occupied");
  assert.equal(updated?.cost, 1200);
});

test("updateBurial updates person and date fields with cemetery scope", async () => {
  const queries = [];
  const burialRow = {
    id: "88888888-8888-4888-8888-888888888888",
    cemetery_id: "11111111-1111-4111-8111-111111111111",
    gravesite_uuid: "22222222-2222-4222-8222-222222222222",
    first_name: "Ruth M.",
    last_name: "Soergel",
    maiden_name: "Brandt",
    name_prefix: "Rev.",
    name_suffix: "M.D.",
    full_name: "Rev. Ruth M. Soergel M.D.",
    birth_date: "1925-10-04",
    death_date: "2017-10-22",
    burial_date: null,
    interment_type: "urn",
    interment_type_label: "Funeral urn",
    funeral_home: null,
    source_url: "https://www.findagrave.com/memorial/123/ruth-soergel",
    veteran: "No",
    military_branch: null,
    military_rank_code: null,
    military_rank: null,
    military_rank_abbreviation: null,
    military_rank_pay_grade: null,
    military_wars: null,
    military_decorations: [{ id: "66666666-6666-4666-8666-666666666666", code: "purple_heart", label: "Purple Heart" }],
    record_status_code: "interred",
    record_status_label: "Interred",
    notes: "Imported note",
    updated_at: "2026-05-31T12:00:00.000Z",
  };
  const pool = {
    async connect() {
      return {
        async query(sql, values = []) {
          queries.push({ sql, values });
          if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") return { rows: [] };
          if (sql.includes("SELECT set_config")) return { rows: [] };
          if (sql.includes("information_schema.columns")) return { rows: [{ exists: true }] };
          if (sql.includes("information_schema.tables")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM burial_interment_types") && sql.includes("SELECT EXISTS")) return { rows: [{ exists: true }] };
          if (sql.includes("FROM burial_record_status_types") && sql.includes("SELECT EXISTS")) return { rows: [{ exists: true }] };
          if (sql.includes("FOR UPDATE OF burials")) return { rows: [burialRow] };
          if (sql.includes("UPDATE burials")) return { rows: [burialRow] };
          if (sql.includes("DELETE FROM burial_military_decorations")) return { rows: [] };
          if (sql.includes("INSERT INTO burial_military_decorations")) return { rows: [{ military_decoration_type_id: "66666666-6666-4666-8666-666666666666" }] };
          if (sql.includes("FROM audit_events") && sql.includes("transaction_id")) return { rows: [] };
          if (sql.includes("INSERT INTO audit_events")) return { rows: [{ id: "77777777-7777-4777-8777-777777777777" }] };
          if (sql.includes("FROM burials") && sql.includes("LIMIT 1")) return { rows: [burialRow] };
          if (isGraveFeatureTableCheck(sql)) return { rows: [{ exists: false }] };
          throw new Error(`Unexpected query: ${sql}`);
        },
        release() {
          queries.push({ sql: "RELEASE", values: [] });
        },
      };
    },
  };

  const updated = await updateBurial(
    pool,
    "88888888-8888-4888-8888-888888888888",
    {
      firstName: "Ruth M.",
      lastName: "Soergel",
      maidenName: "Brandt",
      namePrefix: "Rev.",
      nameSuffix: "M.D.",
      birthDate: "1925-10-04",
      deathDate: "Dec 16, 1965",
      burialDate: "",
      intermentType: "urn",
      recordStatusCode: "interred",
      funeralHome: "Brandt Funeral Home",
      sourceUrl: "https://www.findagrave.com/memorial/123/ruth-soergel",
      veteran: true,
      militaryBranchCode: "army",
      militaryRankCode: "pfc",
      militaryWarServiceCode: "world_war_ii",
      militaryDecorationCodes: ["purple_heart"],
      militaryEnlistedDate: "1942-10-02",
      militaryDischargedDate: "1943-02-13",
      notes: "Confirmed from marker photo.",
    },
    { allowedCemeteryIds: ["11111111-1111-4111-8111-111111111111"] },
  );

  const updateQuery = queries.find((query) => query.sql.includes("UPDATE burials"));
  assert.match(updateQuery?.sql ?? "", /SET first_name = \$2/u);
  assert.match(updateQuery?.sql ?? "", /maiden_name = \$4/u);
  assert.match(updateQuery?.sql ?? "", /interment_type_id = \(SELECT id FROM burial_interment_types WHERE code = \$9 AND is_active\)/u);
  assert.deepEqual(updateQuery?.values, [
    "88888888-8888-4888-8888-888888888888",
    "Ruth M.",
    "Soergel",
    "Brandt",
    "Rev. Ruth M. Soergel M.D.",
    "1925-10-04",
    "1965-12-16",
    null,
    "urn",
    "Brandt Funeral Home",
    "Yes",
    "army",
    "world_war_ii",
    "pfc",
    "1942-10-02",
    "1943-02-13",
    "Confirmed from marker photo.",
    "interred",
    "1925-10-04",
    "Dec 16, 1965",
    "unknown",
    "unreviewed",
    "",
    false,
    "",
    "M.D.",
    null,
    null,
    "https://www.findagrave.com/memorial/123/ruth-soergel",
    "recorded",
    null,
    "Rev.",
    null,
  ]);
  assert.equal(updated?.person.firstName, "Ruth M.");
  assert.equal(updated?.person.lastName, "Soergel");
  assert.equal(updated?.person.maidenName, "Brandt");
  assert.equal(updated?.person.namePrefix, "Rev.");
  assert.equal(updated?.person.nameSuffix, "M.D.");
  assert.equal(updated?.person.birthDate, "1925-10-04");
  assert.equal(updated?.person.deathDate, "2017-10-22");
  assert.equal(updated?.intermentType, "urn");
  assert.equal(updated?.veteran, false);
  assert.deepEqual(updated?.militaryDecorations.map((decoration) => decoration.code), ["purple_heart"]);
  assert.equal(updated?.recordNotes, "Imported note");
  assert.equal(updated?.sourceUrl, "https://www.findagrave.com/memorial/123/ruth-soergel");
});

test("whole-area ownership rejects a passageway before writing a right", async () => {
  const { selectOwnershipTargets } = await import("./cemeteryOwnershipQueries.mjs");
  await assert.rejects(selectOwnershipTargets({query:async()=>({rows:[{id:"grave",lot_uuid:"passage",lot_area_type:"passageway"}]})},"cemetery","grave","selected_lot",[]),/passageway cannot have whole-area ownership/u);
});
