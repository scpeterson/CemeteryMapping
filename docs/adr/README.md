---
permalink: /adr/
---

# Architecture Decision Records

[Documentation Home](../index.md)

This directory is the decision log for Cemetery Mapping. ADRs explain what was decided, why it was chosen, what tradeoffs it created, and how a future maintainer can rebuild or change the system without access to the original implementer.

## Rules

- Every architectural, data-model, import, deployment, or workflow decision that changes system behavior must add or update an ADR in the same PR.
- Do not silently rewrite accepted ADR history. If a decision changes materially, add a new ADR that supersedes the older one.
- Keep data origins auditable. When a source is uncertain, add a placeholder and mark it `TBD`.
- Include exact software versions when the decision depends on a tool, runtime, database, library, or container image.
- Include rebuild commands and validation steps.

The [passageway review evidence package](supporting/passageway-review-2026-10-29/README.md)
preserves the Reevaluated passageways documents and maps supporting ADRs 0178–0179.
Use [the current map guide](../map-layout-and-passageways.md) for later accepted state.

## Status Values

- `Proposed`: under discussion or not yet implemented.
- `Accepted`: implemented or intentionally adopted.
- `Superseded`: replaced by a later ADR.
- `Deprecated`: no longer recommended but not fully replaced.

## Index

- [ADR 0235: Adopt Node 26 LTS](0235-node26-runtime.md)

- [ADR 0234: Application Help opens the User Guide](0234-application-user-guide-help.md)

- [ADR 0233: Documentation guides by audience](0233-documentation-audience-guides.md)

- [ADR 0232: Maintainability and performance validation](0232-maintainability-and-performance-validation.md)

- [ADR 0230: Opt-in operational email alerts](0230-opt-in-operational-alerts.md)
- [ADR 0229: Staged browser security headers](0229-staged-browser-security-headers.md)

- [ADR 0220: Separate location evidence operational geography and schematic layouts](0220-evidence-operational-and-schematic-geometry.md) — Proposed

- [ADR 0206: Compare unsaved drafts when navigating](0206-draft-guard-navigation-comparison.md)

- [ADR 0205: Debounce inspection recovery writes with lifecycle flushing](0205-debounced-inspection-recovery.md)

- [ADR 0203: Assigned maintenance work and personal reminders](0203-assigned-maintenance-tasks.md)
- [ADR 0202: Permission-scoped CSV and GeoJSON exports](0202-scoped-record-exports.md)
- [ADR 0201: Record recovery and reviewed person merges](0201-record-recovery-and-reviewed-person-merges.md)
- [ADR 0200: Guided cemetery setup and reviewed imports](0200-guided-cemetery-onboarding.md)
- [ADR 0199: Encrypted offline field collection](0199-offline-field-collection.md)
- [ADR 0198: Protect record editors against concurrent changes](0198-complete-record-edit-conflicts.md)

- [ADR 0197: Delegate cemetery membership administration](0197-delegated-cemetery-members.md)

- [ADR 0196: Reduce repeated SQL work and bound growing reads](0196-measured-sql-efficiency.md)

- [ADR 0195: Disable JIT only within application search transactions](0195-search-transaction-local-jit.md)

- [ADR 0194: Keep local database benchmarks explicit and spatial repair previews read-only](0194-local-database-review-tools.md)

- [ADR 0193: Use the PostgreSQL 18 volume root and preserve legacy clusters](0193-postgresql18-volume-layout.md)

- [ADR 0192: Scope section geometry and labels by cemetery identity](0192-scope-section-geometry.md)

- [ADR 0191: Load named map query results with bounded concurrency](0191-bounded-named-map-queries.md)

- [ADR 0190: Share active protected photo downloads within an authentication session](0190-shared-protected-media.md)

- [ADR 0189: Retry only transient startup failures and cancel abandoned loads](0189-cancellable-startup-retries.md)

- [ADR 0188: Load marker overview people and owners in one request](0188-marker-overview-summary.md)

- [ADR 0187: Preserve unchanged scoped map collections](0187-stable-scoped-collections.md)

- [ADR 0186: Centralize search result orchestration](0186-search-results-hook.md)

- [ADR 0185: Filter map statuses without replacing geometry](0185-map-status-layer-filters.md)

- [ADR 0184: Cancel abandoned detail requests](0184-abort-detail-requests.md)

- [ADR 0183: Scope local search before matching](0183-scope-local-search.md)

- [ADR 0182: Serialize search geometry after pagination](0182-search-page-geometry.md)

- [ADR 0181: Parallel CI with a documentation-only PR path](0181-parallel-ci.md)

- [ADR 0181: Index graves for local monument search](0181-index-monument-search.md)

- [ADR 0180: Resolve current ownership once per search query](0180-search-ownership-query.md)

- [ADR 0179: Shift the southern Section C lots and expand C-P03](0179-shift-southern-c-lots.md)

- [ADR 0178: Model passageways as typed lot-layer areas](0178-passageways-and-individual-deeds.md)

- [ADR 0177: Deflect the shared D/E corner between fixed markers](0177-deflect-de-shared-corner.md)

- [ADR 0176: Shift the six-lot D-77 row west](0176-shift-d77-row-west.md)

- [ADR 0175: Resolve ownership once per cemetery map query](0175-map-ownership-query.md)

- [ADR 0174: Shift the ten-lot D-25 group west](0174-shift-d25-group-west.md)

- [ADR 0173: Number D-78 and shift twelve Section D lots west](0173-number-d78-and-shift-section-d-group-west.md)

- [ADR 0172: Align the northern Section D row east](0172-align-section-d-northern-row.md)

- [ADR 0171: Retire thirteen defunct Section D temporary lots](0171-retire-defunct-section-d-temporary-lots.md)

- [ADR 0170: Move eighteen Section A lots north as one group](0170-shift-section-a-eighteen-lots-north.md)

- [ADR 0165: Show the current marker section while scrolling](0165-marker-section-scroll-tracking.md)
- [ADR 0164: Keep the marker section menu accessible while scrolling](0164-sticky-marker-section-menu.md)
- [ADR 0163: Compact marker section navigation](0163-compact-marker-section-navigation.md)
- [ADR 0162: Drive display controls from shared settings](0162-inspection-shared-display-controls.md)
- [ADR 0161: Save display preferences through shared settings definitions](0161-inspection-shared-preference-saving.md)
- [ADR 0160: Share startup display defaults with reset definitions](0160-inspection-shared-startup-defaults.md)
- [ADR 0159: Share display default definitions with reset behavior](0159-inspection-shared-display-default-actions.md)
- [ADR 0158: Include restored defaults visibility in display reset](0158-inspection-reset-restored-list-default.md)
- [ADR 0157: Persist restored defaults disclosure visibility](0157-inspection-persistent-restored-defaults.md)
- [ADR 0156: Remember restored defaults disclosure state](0156-inspection-remember-restored-defaults.md)
- [ADR 0155: Collapse the restored display defaults list](0155-inspection-collapsible-restored-defaults.md)
- [ADR 0154: Include reset confirmation help in display defaults](0154-inspection-reset-all-display-defaults.md)
- [ADR 0153: Persist reset confirmation shortcut visibility](0153-inspection-persistent-reset-shortcuts.md)
- [ADR 0152: Remember reset confirmation keyboard help](0152-inspection-remember-reset-shortcuts.md)
- [ADR 0151: Collapse reset confirmation keyboard help](0151-inspection-collapsible-reset-shortcuts.md)
- [ADR 0150: Dismiss reset confirmation with Escape](0150-inspection-reset-confirmation-escape.md)
- [ADR 0149: Dismiss display reset confirmation immediately](0149-inspection-dismiss-reset-confirmation.md)
- [ADR 0148: Dismiss display reset confirmation automatically](0148-inspection-reset-confirmation-timeout.md)
- [ADR 0147: Reset display preferences from the sticky correction panel](0147-inspection-sticky-display-reset.md)
- [ADR 0146: Reset inspection display preferences without discarding drafts](0146-inspection-reset-display-preferences.md)
- [ADR 0145: Persist remaining-items visibility without disabling phone collapse](0145-inspection-persistent-remaining-items.md)
- [ADR 0144: Persist the keyboard-hint preference in this browser](0144-inspection-persistent-keyboard-hint.md)
- [ADR 0143: Remember keyboard help across inspection navigation](0143-inspection-remember-keyboard-hint.md)
- [ADR 0142: Collapse keyboard help beside remaining items](0142-inspection-collapsible-keyboard-hint.md)
- [ADR 0141: Return to the current correction with Escape](0141-inspection-list-escape.md)
- [ADR 0140: Browse remaining corrections with arrow keys](0140-inspection-list-keyboard-navigation.md)
- [ADR 0139: Focus the current issue when revealing remaining items](0139-inspection-current-item-list-focus.md)
- [ADR 0138: Reveal remaining corrections directly](0138-inspection-direct-remaining-items.md)
- [ADR 0137: Hide the remaining-items toggle at completion](0137-inspection-complete-panel-toggle.md)
- [ADR 0136: Return to review from the compact panel](0136-inspection-collapsed-return-review.md)
- [ADR 0135: Move backward from the compact correction panel](0135-inspection-collapsed-previous-item.md)
- [ADR 0134: Advance required corrections from the compact panel](0134-inspection-collapsed-next-item.md)
- [ADR 0133: Automatically compact required corrections on phones](0133-inspection-phone-auto-collapse.md)
- [ADR 0132: Collapse the sticky correction panel](0132-inspection-collapsible-correction-panel.md)
- [ADR 0131: Keep all correction actions in the sticky panel](0131-inspection-sticky-correction-actions.md)
- [ADR 0130: Keep required corrections accessible while scrolling](0130-inspection-sticky-correction-panel.md)
- [ADR 0129: Select any remaining required item](0129-inspection-select-required-item.md)
- [ADR 0128: Identify the current required correction](0128-inspection-current-required-item.md)

- [ADR 0127: Navigate required corrections in both directions](0127-inspection-previous-missing-item.md)

- [ADR 0126: Guide corrections with Next missing item](0126-inspection-next-missing-item.md)

- [ADR 0125: Navigate incomplete steps to their first missing item](0125-inspection-step-missing-target.md)

- [ADR 0124: Show required-information status on inspection steps](0124-inspection-step-required-status.md)

- [ADR 0123: Return required corrections to their summary](0123-inspection-required-summary-return.md)

- [ADR 0122: Actionable required-information review](0122-inspection-required-information-review.md)

- [ADR 0121: Correct visit and condition from inspection review](0121-inspection-review-edit-visit.md)

- [ADR 0120: Return to inspection review after a face correction](0120-inspection-return-to-review.md)

- [ADR 0119: Edit a face directly from inspection review](0119-inspection-review-edit-face.md)

- [ADR 0118: Review all inspection face photos](0118-inspection-review-all-face-photos.md)

- [ADR 0117: View and manage photos within inspection faces](0117-inspection-face-photo-controls.md)

- [ADR 0116: Include linked inspection photos in face cards](0116-inspection-face-linked-photo-counts.md)

- [ADR 0115: Focus inspection editing on one face](0115-focused-inspection-faces.md)

- [ADR 0114: Marker Overview inspection summary and quick actions](0114-marker-overview-inspection-and-actions.md)

- [ADR 0113: Marker Details sections](0113-marker-details-sections.md)

- [ADR 0112: Unified marker photo gallery](0112-unified-marker-photo-gallery.md)

- [ADR 0111: Focused marker and inspection editing](0111-focused-marker-and-inspection-editing.md)

- [ADR 0110: Require at least one monument face](0110-require-monument-face.md)

- [ADR 0109: Back inscriptions use marker faces](0109-back-inscriptions-use-faces.md)

- [ADR 0073: Private Hosted TEST](0073-private-hosted-test.md)

- [ADR 0001: Use a Vite React TypeScript Frontend](0001-vite-react-typescript-frontend.md)
- [ADR 0002: Use an Express API Backed by PostgreSQL and PostGIS](0002-express-postgres-postgis-api.md)
- [ADR 0003: Manage Schema Changes with Liquibase](0003-liquibase-schema-management.md)
- [ADR 0004: Support DEV, TEST, STAGE, and PROD Environments](0004-environment-model.md)
- [ADR 0005: Load Summary Map Geometry Before Grave Details](0005-summary-map-detail-api-flow.md)
- [ADR 0006: Use Staging and Validation for Spatial Imports](0006-spatial-import-staging-validation.md)
- [ADR 0007: Import Cemetery, Section, Block, and Lot Geometry from an Esri File Geodatabase](0007-file-geodatabase-cemetery-section-import.md)
- [ADR 0008: Generate Gravesites and Headstones from Headstone GPS Spreadsheet Rows](0008-headstone-spreadsheet-import.md)
- [ADR 0009: Model Headstones as Physical Markers Separate from Burials](0009-headstone-marker-model.md)
- [ADR 0010: Use CI to Validate Rebuildability](0010-ci-rebuild-validation.md)
- [ADR 0011: Secure Access with RBAC, Soft Deletes, and Audit Logging](0011-security-rbac-soft-delete-audit.md)
- [ADR 0012: Use Auth0 as the Identity Provider](0012-use-auth0-for-identity-provider.md)
- [ADR 0013: Prioritize Admin Editing Workflows](0013-prioritize-admin-editing-workflows.md)
- [ADR 0014: Use a Custom Documentation Layout with Sequential Navigation](0014-documentation-navigation-layout.md)
- [ADR 0015: Model Ownership as Rights That Can Target Lots or Gravesites](0015-generalized-ownership-rights.md)
- [ADR 0016: Version Application Releases with SemVer and Database Tags](0016-versioned-releases.md)
- [ADR 0017: Preserve Historic Lot Map Observations as Reviewable Evidence](0017-historic-lot-map-evidence.md)
- [ADR 0018: Create Reviewed Section C Lot 70 from Gravesite Perimeter](0018-reviewed-section-c-lot-70.md)
- [ADR 0019: Create Reviewed Section C Lot 51 with Missing Gravesite](0019-reviewed-section-c-lot-51.md)
- [ADR 0020: Shift Section C 0172 Passageway Gravesites North](0020-shift-section-c-0172-passageway-gravesites.md)
- [ADR 0021: Create Reviewed Section C Lot 29](0021-create-section-c-lot-29.md)
- [ADR 0022: Create Reviewed Section C Lot 10](0022-create-section-c-lot-10.md)
- [ADR 0023: Create Section C Lots 101 Through 105](0023-create-section-c-lots-101-through-105.md)
- [ADR 0024: Create Section C Lots 106 Through 110](0024-create-section-c-lots-106-through-110.md)
- [ADR 0025: Create Section C Lots 111 Through 115](0025-create-section-c-lots-111-through-115.md)
- [ADR 0026: Create Section C Lots 116 Through 120](0026-create-section-c-lots-116-through-120.md)
- [ADR 0027: Create Section C Non-Standard Lot Row](0027-create-section-c-nonstandard-lot-row.md)
- [ADR 0028: Create Second Section C Non-Standard Lot Row](0028-create-second-section-c-nonstandard-lot-row.md)
- [ADR 0029: Create Third and Fourth Section C Non-Standard Lot Rows](0029-create-third-and-fourth-section-c-nonstandard-lot-rows.md)
- [ADR 0030: Create Section B Lot 8](0030-create-section-b-lot-8.md)
- [ADR 0031: Create Section B Lot 11](0031-create-section-b-lot-11.md)
- [ADR 0032: Shift Section B Lots 8 and 11 West](0032-shift-section-b-lots-8-and-11-west.md)
- [ADR 0033: Create Section B Lots 7 and 12](0033-create-section-b-lots-7-and-12.md)
- [ADR 0034: Create Section B Lots 6 and 13](0034-create-section-b-lots-6-and-13.md)
- [ADR 0035: Shift Six Section B Lots North](0035-shift-section-b-six-lots-north.md)
- [ADR 0036: Shift Six Section B Lots North Six Inches](0036-shift-section-b-six-lots-north-six-inches.md)
- [ADR 0037: Create Section B Lots 5 and 14](0037-create-section-b-lots-5-and-14.md)
- [ADR 0038: Shift Section B Lots 5 and 14](0038-shift-section-b-lots-5-and-14.md)
- [ADR 0039: Create Section B Lots 4, 15, and 21](0039-create-section-b-lots-4-15-and-21.md)
- [ADR 0040: Shift Five Section B Lots North](0040-shift-section-b-five-lots-north.md)
- [ADR 0041: Modularize Large Domain Repositories Behind Stable Facades](0041-modularize-domain-repositories.md)
- [ADR 0042: Split Reviewed Section C Shared-Marker Gravesites](0042-split-reviewed-section-c-shared-marker-gravesites.md)
- [ADR 0043: Retire C-0424 as a Military Foot-Marker Placeholder](0043-retire-c-0424-military-foot-marker-placeholder.md)
- [ADR 0044: Bound Inline Photo Galleries and Preserve Full History](0044-bound-inline-photo-galleries.md)
- [ADR 0045: Retire the A-0017 Burgess Monolith Placeholder](0045-retire-a-0017-burgess-monolith-placeholder.md)
- [ADR 0046: Split A-0012 Seeke Gravesites](0046-split-a-0012-seeke-gravesites.md)
- [ADR 0047: Split A-0015 Stertz Gravesites](0047-split-a-0015-stertz-gravesites.md)
- [ADR 0048: Split A-0027 Miller Gravesites](0048-split-a-0027-miller-gravesites.md)
- [ADR 0049: Split A-0026 Brandt Gravesites](0049-split-a-0026-brandt-gravesites.md)
- [ADR 0050: Split A-0020 Pfeiffer Gravesites](0050-split-a-0020-pfeiffer-gravesites.md)
- [ADR 0051: Primary Photo Override](0051-primary-photo-override.md)
- [ADR 0052: Separate Crea Markers on a Common Base](0052-crea-common-base-markers.md)
- [ADR 0053: Split A-0041 Schnabel Gravesites](0053-split-a-0041-schnabel-gravesites.md)
- [ADR 0054: Split A-0006 Scott Gravesites](0054-split-a-0006-scott-gravesites.md)
- [ADR 0055: Split A-0044 Scott Gravesites](0055-split-a-0044-scott-gravesites.md)
- [ADR 0056: Split A-0048 Scott Gravesites](0056-split-a-0048-scott-gravesites.md)
- [ADR 0057: Split A-0049 Elser Gravesites](0057-split-a-0049-elser-gravesites.md)
- [ADR 0058: Split A-0057 Alexander Gravesites](0058-split-a-0057-alexander-gravesites.md)
- [ADR 0059: Split A-0066 Steele Gravesites](0059-split-a-0066-steele-gravesites.md)
- [ADR 0060: Restore the Steele/Mehrlick NHG Reading](0060-restore-nhg-steele-mehrlick-page-188.md)
- [ADR 0061: Split A-0067 Steele Gravesites](0061-split-a-0067-steele-gravesites.md)
- [ADR 0062: Split A-0069 Blend Gravesites](0062-split-a-0069-blend-gravesites.md)
- [ADR 0063: Split A-0070 Brady Gravesites](0063-split-a-0070-brady-gravesites.md)
- [ADR 0064: Restore NHG Snyder/Soergel Reading on Page 189](0064-restore-nhg-snyder-soergel-page-189.md)
- [ADR 0065: Split A-0077 Frampton Gravesites](0065-split-a-0077-frampton-gravesites.md)
- [ADR 0066: Split A-0078 Dozer Gravesites](0066-split-a-0078-dozer-gravesites.md)
- [ADR 0067: Split A-0081 Balz Gravesites](0067-split-a-0081-balz-gravesites.md)
- [ADR 0068: Split A-0085 Ringeisen Gravesites](0068-split-a-0085-ringeisen-gravesites.md)

- [ADR 0069: Multiple Faces on One Physical Marker](0069-marker-faces.md)
- [ADR 0070: Split B-0094 Opperman Gravesites](0070-split-b-0094-opperman-gravesites.md)
- [ADR 0071: Split B-0096 Deer Gravesites](0071-split-b-0096-deer-gravesites.md)
- [ADR 0072: Split B-0097 Miller Gravesites](0072-split-b-0097-miller-gravesites.md)

- [ADR 0073: Private TEST Deployment on a Separate Cloud Server](0073-private-hosted-test.md)
- [ADR 0074: Restricted API Database Accounts](0074-restricted-api-database-accounts.md)

- [ADR 0075: Split B-0103 Mashey Gravesites](0075-split-b-0103-mashey-gravesites.md)
- [ADR 0076: Public Access Requests with Private Cemetery Records](0076-public-access-requests.md)
- [ADR 0077: Create Two Northern Section B Lot Rows](0077-create-section-b-two-northern-lot-rows.md)
- [ADR 0078: Create Section B Lots 24, 18, and Boundary-Shaped 1](0078-create-section-b-lots-24-18-and-1.md)
- [ADR 0079: Shift the Section B Boundary Row Two Feet West](0079-shift-section-b-boundary-row-west.md)
- [ADR 0080: Shift Eight Section B Lots West and North](0080-shift-section-b-eight-lots-west-and-north.md)
- [ADR 0081: Shift Five Section B Lots One Foot North](0081-shift-section-b-five-lots-north.md)

## Creating a New ADR

1. Copy [ADR 0000: Title](0000-template.md).
2. Name the new file with the next sequence number and a short slug.
3. Set `Status: Proposed` while designing.
4. Move to `Status: Accepted` in the PR that implements the decision.
5. Add the ADR to this index.
6. Update any affected rebuild notes or data source placeholders.

## Software Inventory

The main software choices are captured in the ADRs. Exact JavaScript dependency versions come from `package-lock.json`; container image versions come from `docker-compose.yml`; CI runtime versions come from `.github/workflows/ci.yml`.

Core versions in the merged source as of 2026-11-23 (running deployments may lag):

| Component                           | Version                                     | Source                                                             |
| ----------------------------------- | ------------------------------------------- | ------------------------------------------------------------------ |
| Node.js in CI                       | 26.15.0                                     | `.github/workflows/ci.yml`                                         |
| React                               | 19.3.1                                      | `package-lock.json`                                                |
| React DOM                           | 19.3.1                                      | `package-lock.json`                                                |
| Auth0 React SDK                     | 2.30.0                                      | `package-lock.json`                                                |
| Vite                                | 8.3.8                                       | `package-lock.json`                                                |
| TypeScript                          | 6.0.3                                       | `package-lock.json`                                                |
| Express                             | 5.3.0                                       | `package-lock.json`                                                |
| pg                                  | 8.23.1                                      | `package-lock.json`                                                |
| MapLibre GL JS                      | 6.18.0                                      | `package-lock.json`                                                |
| Lucide React                        | 1.73.0                                      | `package-lock.json`                                                |
| Node.js type definitions            | 26.6.6                                      | `package-lock.json`                                                |
| ExcelJS                             | 4.4.0                                       | `package-lock.json`                                                |
| PostgreSQL/PostGIS image definition | `cemeterymapping-postgis:18-3.7-tiger3.6.4` | Root/hosted Compose; see ADR 0212 and the PostgreSQL upgrade guide |
| Liquibase image                     | `liquibase/liquibase:4.33.0`                | `docker-compose.yml`                                               |
| Playwright                          | 1.65.1                                      | `package-lock.json`                                                |
| ESLint                              | 10.15.0                                     | `package-lock.json`                                                |
| Ruby for documentation builds       | 3.4.1                                       | local Ruby toolchain and `docs/Gemfile.lock`                       |
| Bundler for documentation builds    | 2.6.2                                       | `docs/Gemfile.lock`                                                |
| Jekyll                              | 4.4.1                                       | `docs/Gemfile.lock`                                                |
| jekyll-relative-links               | 0.9.2                                       | `docs/Gemfile.lock`                                                |
| jekyll-seo-tag                      | 2.9.1                                       | `docs/Gemfile.lock`                                                |

## Rebuild Checklist

Use this checklist when verifying that the documentation is still enough to rebuild the system:

```bash
npm ci
npm run db:up:test
APP_ENV=test npm run db:validate
APP_ENV=test npm run db:rollback:test
APP_ENV=test npm run db:migrate
APP_ENV=test npm run db:configure-api
APP_ENV=test npm run db:seed:demo
npm run lint
npm run build:test
APP_ENV=test npm run test:e2e
cd docs
bundle install
bundle exec jekyll build
```

For real cemetery data imports, see ADR 0007 and ADR 0008 before running import commands.

- [ADR 0087: Split the D-0453 Brandt burials](0087-split-d-0453-brandt-gravesites.md)

- [ADR 0088: Access-request abuse protection](0088-access-request-abuse-protection.md)

- [ADR 0089: Split the D-0473 Brandt burials](0089-split-d-0473-brandt-gravesites.md)

- [ADR 0090: Split D-0478 Hague burials](0090-split-d-0478-hague-gravesites.md)

- [ADR 0091: Separate Mehrlich graves and common-base monuments](0091-split-d-0485-mehrlich-common-base-markers.md)

- [ADR 0092: Split D-0491 Sarver burials](0092-split-d-0491-sarver-gravesites.md)

- [ADR 0093: Split D-0496 Reichold burials](0093-split-d-0496-reichold-gravesites.md)

- [ADR 0094: Split D-0497 Schmeltz burials](0094-split-d-0497-schmeltz-gravesites.md)

- [ADR 0095: Associate TLC-HS-0505 only with Clifford Chester Brant](0095-correct-tlc-hs-0505-burial-link.md)

- [ADR 0096: Split D-0499 Brant burials](0096-split-d-0499-brant-gravesites.md)

- [ADR 0097: Split D-0500 Brant burials](0097-split-d-0500-brant-gravesites.md)

- [ADR 0098: Add the Weitzel monument at an estimated location](0098-add-weitzel-estimated-monument.md)

- [ADR 0099: Revise the estimated Weitzel location and add two gravesites](0099-create-weitzel-estimated-gravesite-pair.md)

- [ADR 0100: Align Section E graves northeast from fixed monuments](0100-align-section-e-gravesites-northeast.md)

- [0101: Add the Section D northern lot row](0101-create-section-d-north-lot-row.md)

- [0102: Add the eight-lot Section D row](0102-create-section-d-eight-lot-row.md)

- [0103: Add the adjoining northern Section D row](0103-create-section-d-adjoining-lot-row.md)

- [0104: Add two northern Section D lot rows](0104-create-section-d-two-northern-rows.md)

- [0105: Add the boundary-clipped Section D lot row](0105-create-section-d-boundary-lot-row.md)

- [0106: Confirm the Weitzel interments](0106-confirm-weitzel-burials.md)

- [0107: Correct Jerry Weitzel's pre-need notes](0107-correct-weitzel-pre-need-notes.md)

- [0108: Align C-0383 and retire the C-0425 import placeholder](0108-c0383-alignment-c0425-retirement.md)

- [0181: Parallel CI with a documentation-only PR path](0181-parallel-ci.md)

- [0204: Bound MapLibre runtime growth](0204-maplibre-runtime-budget.md)

- [0207: Separate the Köenig graves beside TLC-HS-0543](0207-split-e-0543-koenig-gravesites.md)

- [0208: Refresh dependencies while retaining migration and compiler holds](0208-dependency-security-refresh.md)

- [0209: Allow and report MapLibre bundle growth](0209-maplibre-growth-reporting.md)

- [0210: Retain ExcelJS pending future reevaluation](0210-retain-exceljs-pending-reevaluation.md)

- [0211: Assign C-0384 to C-88 without moving geometry](0211-assign-c0384-to-c88.md)

- [ADR 0212: PostGIS 3.7 with legacy TIGER restore compatibility](0212-postgis37-tiger-restore-compatibility.md)

- [ADR 0213: Inspection face status and current reading attribution](0213-inspection-face-status-and-reading-source.md)

- [ADR 0214: Inscription legibility and inspection comparison report](0214-inscription-legibility-report.md)

- [ADR 0215: Vertical grave stacks and cemetery authorization cutoff](0215-vertical-grave-stacks-and-cemetery-cutoff.md)

- [ADR 0216: Refresh map statuses after ownership changes](0216-refresh-map-after-ownership-changes.md)

- [ADR 0217: Marker numbering and first-primary defaults](0217-marker-numbering-and-first-primary.md)

- [ADR 0218: Typed policies scoped by location identity](0218-scoped-location-policies.md)

- [ADR 0219: Previewed policy administration](0219-admin-location-policies.md)

- [ADR 0221: Add a burial independently of ownership](0221-add-burial-to-existing-gravesite.md)

- [ADR 0222: Managed local runtimes and environment parity](0222-managed-local-runtimes-and-parity.md)

- [ADR 0223: Cemetery-specific rule references](0223-cemetery-rule-references.md)

- [ADR 0224: Retire the Control point collector UI](0224-retire-control-point-ui.md)

- [ADR 0225: Package reliability and incremental map updates](0225-package-reliability-and-incremental-map-updates.md)

- [ADR 0226: Fix ExcelJS archive dependencies while preserving XLSX importers](0226-exceljs-archive-dependency-fixes.md)

- [ADR 0227 — Cloudflare Access synchronization](0227-cloudflare-access-synchronization.md)

- [0231: System maintenance windows and user notifications](0231-system-maintenance-windows.md)
