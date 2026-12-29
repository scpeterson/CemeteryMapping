# Changelog

This project uses semantic application versions and GitHub releases. Each release should describe user-facing changes, database migrations, data repair scripts, and verification notes.

## Unreleased

## 0.6.0 — 2026-12-29

### Records, maps and fieldwork

- Save a new gravesite and monument in one transaction, apply cemetery location
  rules and guard against duplicates when retrying monument or ownership saves.
- Discard obsolete searches and selections when switching cemeteries, deed
  cases, burial locations or administrative records.
- Load editors on demand, reuse local search indexes and send smaller map
  updates. Retry failed layers without applying superseded results.
- Verify offline fieldwork downloads before replacing the previous cache.
- Keep the current editor open when a feature fails to download. Users can
  minimize the notice, save their work and refresh after reconnecting
  ([PR #1075](https://github.com/scpeterson/CemeteryMapping/pull/1075)).
- Limit how long API requests wait and respect server guidance when retrying
  map startup. A timed-out save or upload prompts users to check the result
  before trying again ([PR #1076](https://github.com/scpeterson/CemeteryMapping/pull/1076)).
- Add a release selector to **What's new**, showing each available version and
  release date. Open on the installed version and browse historical release notes.

### Runtime and verification

- Upgrade Node.js to 26.15.1, PostgreSQL to 18.7, MapLibre GL JS to 6.23.0,
  Auth0 React to 2.32.0 and Playwright to 1.66.1. Improve sign-in recovery,
  limit management request duration and enforce zero ESLint warnings in CI.
- [Changes since v0.5.0](https://github.com/scpeterson/CemeteryMapping/compare/v0.5.0...v0.6.0)
  include PRs #1030–1037, #1042–1096 and #1101–1106 plus release PR #1107.
  No intentional breaking application changes. Schema remains at migration 529.
  No migration, data repair or media refresh is required.
- [v0.6.0](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.6.0)
  was published at `09b69b43` after 13 PR checks and 12 post-merge checks passed.
  DEV, local TEST and hosted TEST passed [signed-in Chrome checks](docs/hosted-test.md#december-29-2026-version-060-deployment).
  STAGE and PROD passed builds only. Physical-phone acceptance remains open.
  For recovery, restore the previous application build and its configuration.
  This does not reverse saved records or queued offline work.

## 0.5.0 — 2026-12-17

### User and administrator workflows

- Synchronize approved, deactivated and reactivated users with a dedicated
  Cloudflare Access group when configured. Gateway access and application roles
  remain separate controls; credentials and activation are environment-specific
  ([PR #972](https://github.com/scpeterson/CemeteryMapping/pull/972)).
- Schedule maintenance windows with a title, purpose, explicit time zone and
  cancellation workflow. In-app notices and email to active users are sent by an
  explicit notification action; improve the editor and Admin navigation layout
  (PRs #996–#999).
- Show **People associated with this grave** and recorded burial/inscription
  status in Overviews, including pre-need and memorial classifications. Do not
  infer a person's status solely from a missing death date (PR #1005).
- Open the User Guide at **https://help.nhcemeteries.org/user-guide.html** from a
  compact **? Help** link beside Sign out, or within Menu on narrow screens.
  Help opens separately while retaining selected records and unsaved work.
  Preserve User, Administrator and Technical guides and existing documentation
  links (PRs #1015–#1016, #1020, #1023–#1024).
- Replace Trinity-only rules with cemetery-specific rules, an all-cemeteries
  chooser, unpublished states and authorized editing/history (migration 527).
- Prevent gravesite ID collisions across sections, retained deleted records and
  concurrent creation; preserve identifiers above four digits. Ownership
  unlinking stores the acting user's UUID while retaining email and reason in
  audit history (PR #950).
- Retire the Control button while retaining its collector for possible future
  use; improve connection guidance and map update reliability (PRs #953–#954).

### Security, operations and maintainability

- Send operational alerts through configured Cloudflare Email Service. Record
  backup freshness/failures, disk pressure and persistent Access sync failures
  without including private records or credentials in alert summaries (PR #988).
- Refresh runtime/dependency pins, enforce reviewed browser resource policies and
  hosted HTTPS headers, and preserve importer functionality while addressing
  ExcelJS dependency findings (PRs #954, #956, #977, #981, #983–#987, #994, #1000).
- Refactor the Admin panel, strengthen burial/marker API contracts, share
  isolated database fixtures, add measured performance tooling and enforce
  changed-file formatting (PRs #1009–#1013).
- Pin browser CI containers and stabilize map/gallery initialization tests.
  Isolate public-image Docker credentials from inherited runner authentication
  without changing pinned images, TLS verification or required checks
  (PRs #963, #993, #1008, #1018, #1024).
- Document verified recovery rehearsals and the December 16 stale-lock recovery:
  full offsite readback of 2,785 files and preservation of all 59,250 recorded
  local recovery files (PR #1027). These are dated operational results, not
  acceptance evidence for every future scheduled backup.

### Release requirements and verification limits

- Create annotated tag **v0.5.0** and the GitHub Release at the release-preparation
  merge commit only after exact-merge CI passes. Package/lockfile versions and
  bundled **What's new** notes are 0.5.0; dependencies are unchanged by this PR.
- Require the complete schema through **529** and refreshed restricted API
  grants. The `v0.4.0` source tag already includes **524–526**, despite its older
  notes describing a 523 baseline. New schema files since that tag are **527**
  (cemetery rules), **528** (Access synchronization) and **529** (maintenance
  windows). DEV and both TEST environments already recorded 529; check each
  before rollout. This release preparation adds no migrations or data repairs.
- Use the explicit tag for hosted deployment. Preserve private settings, users,
  media and database volumes. Code deployment does not migrate, seed, refresh,
  tag or roll back databases. Review schema compatibility before code rollback;
  retain the existing environment recovery sets.
- Access sync and email require separately installed credentials and activation;
  a version bump does not enable those services in unconfigured environments.
- Physical-phone offline/photo/reconnect acceptance and deferred MFA work remain
  open. The fresh login, invitation, live-token replay, email delivery and
  recovery checks have dated evidence in the deployment documentation; release
  numbering does not imply new or universal acceptance.
- Record exact version/SHA/build identities, health, signed-in release notes and
  Help/draft-preservation checks after deployment to DEV and both TEST targets.
  See [release status](docs/release-status.md) and the
  [release procedure](docs/adr/0016-versioned-releases.md).

## 0.4.0 — 2026-12-01

### Added and improved

- Add optional **Review uploaded deed** alongside manual ownership entry. Local
  PDF text extraction/OCR suggests holders and mailing details for an editable,
  explicitly reviewed draft. Extraction makes no ownership changes and flags
  uncertain fields, possible existing owners and gravesite scope for review
  ([PR #937](https://github.com/scpeterson/CemeteryMapping/pull/937)).
- Link one uploaded deed PDF to multiple gravesites in the same cemetery.
  **Link existing deed**, **Applies to** and per-gravesite unlinking share the
  document without duplicating it or changing ownership rights
  ([PR #933](https://github.com/scpeterson/CemeteryMapping/pull/933)).
- View private deed PDFs from the ownership tab, and accept valid scanned-PDF
  headers from scanner-generated files
  ([PR #931](https://github.com/scpeterson/CemeteryMapping/pull/931),
  [PR #932](https://github.com/scpeterson/CemeteryMapping/pull/932)).

- Add scoped cemetery/section/block policy inheritance and Admin → Policies with
  previews, scoped editing authority and attributed history (PRs #880–#882,
  migrations 521–522). Failed policy loads offer Retry and block dependent saves.
- Add **People → Add burial** on existing gravesites, with optional current
  deed-holder name prefilling, duplicate prevention and safe retries. Burial
  creation preserves ownership, geometry and marker links (PR #892).
- Allow **Pre-need inscription** with **Unknown or not applicable** interment.
  Migration 523 excludes pre-need and memorial records from Section G capacity
  counts; recording an actual burial still enforces the location policy (PR #893).

### Documentation and maintenance

- Propose separate evidence, operational and schematic geometry; the proposal
  does not change stored geometry or current map behavior (PR #891).
- Expand permissions, scoped-policy rollout, backup schedules and isolated
  restore-verification guidance (PRs #888–#890).
- Update Playwright to 1.65.1, ESLint to 10.15.0, Lucide React to 1.73.0,
  React Refresh lint plugin to 0.5.8 and Node.js types to 26.6.6 (PRs #883–#887).
  The application runtime remains Node.js 24.

Current main requires the complete changelog through migration **523** and refreshed
restricted API grants. These entries describe merged source, not hosted deployment;
see [dated deployment verification](docs/release-status.md).

### Release requirements and verification limits

- Tag `v0.4.0` identifies the release-preparation merge commit after successful
  PR and main CI. Package versions and bundled **What's new** notes are 0.4.0.
- Schema baseline: complete changelog through **523**, including policy migrations
  **521–522** and pre-need capacity migration **523**, with restricted API grants
  refreshed. Deed sharing and extraction add no migrations. This code rollout
  requires no data repair scripts and does not migrate, seed or tag databases.
- Native deed extraction requires Poppler and English Tesseract data; the hosted
  API image includes them. Review uncertain names, dates and gravesite scope
  before saving. PDF associations do not establish ownership rights.
- PR #937 passed 948 server tests, database-backed permissions/non-writing checks,
  browser regressions and Docker startup. Real scanned-deed draft review was
  checked on DEV without saving. Fresh Access/Auth0 login, invitation delivery,
  live token replay and disconnected offline synchronization remain pending;
  deployment health does not establish completion of those checks.
- Back up each target before activation. Use retained runtime releases or the
  hosted deployment recovery set to restore prior code/settings. Code rollback
  does not undo saved ownership events or reverse migrations; review any data
  recovery separately. Record actual environment revisions after deployment in
  [release status](docs/release-status.md).

## 0.3.0 — 2026-11-18

### Added and improved

- Open **What's new** from the version badge for every role, with notes matching
  the installed release ([#844](https://github.com/scpeterson/CemeteryMapping/pull/844)).
- System admins can manage shared grave feature types, subtypes, materials and
  placements in Admin → Lookups; cemetery admins cannot
  ([#866](https://github.com/scpeterson/CemeteryMapping/pull/866)).
- Record mutually exclusive Illegible/Blank flags on marker and inspection faces,
  protect legitimate inscription text, and identify the current reading's source
  inspection while retaining transcription history
  ([#867](https://github.com/scpeterson/CemeteryMapping/pull/867),
  [#868](https://github.com/scpeterson/CemeteryMapping/pull/868)).
- The enhanced illegibility report distinguishes full/partial readings, filters
  by cemetery/section and plot-marker inclusion, and compares latest versus
  previous inspections ([#870](https://github.com/scpeterson/CemeteryMapping/pull/870)).
- Model stacked graves as separate graves and burials with explicit levels and
  Top/Bottom map selection. Trinity's March 1, 2027 cutoff prohibits new stacking
  authorizations while honoring earlier reserved upper graves
  ([#873](https://github.com/scpeterson/CemeteryMapping/pull/873), migration 519).
- First markers default to Primary. Blank IDs allocate the next established
  cemetery format with historical/duplicate/concurrent protection. Section G
  permits one flat marker per plot with Primary or Spans relationships; a shared
  marker can serve multiple plots. Its one-casket/two-urn capacity is unchanged
  ([#878](https://github.com/scpeterson/CemeteryMapping/pull/878), migration 520).

### Fixed

- Align checkboxes, forms, typography and error feedback; correct Refresh requests
  styling and mobile lookup-field overlap
  ([#871](https://github.com/scpeterson/CemeteryMapping/pull/871),
  [#872](https://github.com/scpeterson/CemeteryMapping/pull/872)).
- Refresh map statuses immediately after deed saves, including whole-lot changes,
  without page reload or resetting map view, selection or filters
  ([#874](https://github.com/scpeterson/CemeteryMapping/pull/874)).
- Hide the new-gravesite dialog during map picking and restore coordinates and
  draft entries afterward ([#876](https://github.com/scpeterson/CemeteryMapping/pull/876)).
- Pause PASDA requests for hidden maps and combine duplicate updates, preserving
  genuine failure warnings and Retry
  ([#877](https://github.com/scpeterson/CemeteryMapping/pull/877)).
- Separate the reviewed Köenig gravesites while preserving their marker and
  burial associations ([#846](https://github.com/scpeterson/CemeteryMapping/pull/846),
  migration 517); assign C-0384 to C-88 without changing its geometry, marker or
  burial data ([#865](https://github.com/scpeterson/CemeteryMapping/pull/865), migration 518).

### Platform and operations

- Include patched dependencies and tooling, MapLibre 6.18, and PostgreSQL 18 /
  PostGIS 3.7 environment definitions with legacy TIGER 3.6.4 restore compatibility
  ([#855](https://github.com/scpeterson/CemeteryMapping/pull/855),
  [#856](https://github.com/scpeterson/CemeteryMapping/pull/856),
  [#848](https://github.com/scpeterson/CemeteryMapping/pull/848)). The PostGIS
  extension upgrade remains a separately rehearsed operation, not a consequence
  of changing an application version.
- Include encrypted Spaces backup/retention tooling and service/recovery
  documentation ([#859](https://github.com/scpeterson/CemeteryMapping/pull/859)–
  [#862](https://github.com/scpeterson/CemeteryMapping/pull/862),
  [#875](https://github.com/scpeterson/CemeteryMapping/pull/875)). Backup credentials
  and activation remain environment-specific; a release does not prove coverage.

### Compatibility, verification and recovery

- This minor release consolidates merged functionality since immutable v0.2.5.
  New workflows and stricter Section G marker rules justify the pre-1.0 minor
  increment. Cemetery/section/block policy inheritance is not implemented here.
- The v0.2.5 schema baseline was migration file 516; this release requires the
  normal changelog through **520**, including 517–520 above. Rehearse all pending
  migrations and existing-data prerequisites on an isolated copy, then apply and
  refresh restricted API grants. Never skip failed prerequisites or clear old
  checksums. PostgreSQL 17/older PostGIS targets also need the documented upgrade
  procedure before using the current database image.
- Hosted TEST already runs the included functionality at `5b17c36`, schema 520,
  verified November 18. Deploying the named release there is code/version only:
  no migration, data repair, database tag, refresh, restore or seeding is required.
  Preserve existing markers, burials, geometry, media, accounts and protections.
- Pass release-PR CI, merge, pass exact-main CI, then publish annotated immutable
  `v0.3.0` and its GitHub Release and deploy that exact tag. Record actual deployed
  version/SHA/build identity and preservation checks separately. Do not move
  previous tags or rewrite historical deployment records.
- Code rollback does not undo data migrations or extension upgrades. In particular,
  migration 520 remains enforced with older code and its code-cutover backup is
  already schema 520. Use retained pre-migration material only after reviewing
  later TEST edits; prefer reviewed forward repairs. See
  [rebuild requirements](docs/rebuild.md#current-schema-and-workspace-release),
  [release status](docs/release-status.md) and
  [PostGIS upgrade guidance](docs/postgresql-18-upgrade.md).
- Invitation delivery, real-token replay/Turnstile submission and disconnected
  offline synchronization still need their own live verification. Recent
  Access/Auth0 system-admin sign-ins and individual hosted feature checks do not
  close those separate gaps or establish STAGE/PROD readiness.

## 0.2.5 — 2026-11-10

### Added

- Add **Unreadable monument inscriptions** for power users and above. It lists
  monuments whose latest non-deleted inspection includes `illegible` (any case)
  or `[-]` with optional internal whitespace, including face inscriptions and
  partial readings, with location, inspection details and monument links for
  photography follow-up. Existing cemetery access restrictions apply. No
  migration or data change is required.

### Release operations and verification

- Includes the new report from [PR #833](https://github.com/scpeterson/CemeteryMapping/pull/833).
  Validation covers text markers, latest-inspection chronology, faces, plot and
  standalone markers, power-user authorization, cemetery scope and monument
  navigation. The report uses the latest active inspection, not old unreadable
  text when a newer readable inspection exists.
- Publish immutable `v0.2.5` after release PR and exact-main CI pass, then deploy
  that exact tag to TEST. Preserve existing data, including the completed NHG
  reconciliations, media, accounts, configuration and protections. No migration,
  database tag, repair, refresh, restore or seeding is required by this release.
- Record deployed frontend/API identity, preservation checks, report results
  and role/scope verification separately after deployment. Prior tags, dated
  operational records and protected recovery material remain unchanged.
- Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
  offline synchronization and a fresh real Turnstile-backed submission remain
  pending. Automated role tests and read-only report execution do not close
  those gaps or establish STAGE/PROD deployments.

## 0.2.4 — 2026-11-10

### Changed

- Show exact NHG section/row/site suggestions first in the main Readings matches,
  including E-0567, while retaining existing suggestions and review completion
  behavior. Promotion does not confirm a link or change stored records.

### Release operations and verification

- Includes the ranking change from [PR #826](https://github.com/scpeterson/CemeteryMapping/pull/826).
  Database regressions place E-0567 ahead of six higher-score candidates while
  retaining all suggestions; unit tests preserve completed/pending review state,
  existing decisions and stable ordering. No migration or data repair is needed.
- Publish immutable `v0.2.4` after release PR and exact-merged-commit CI pass,
  then deploy that exact tag to TEST. Preserve data, media, accounts, settings
  and authentication/edge/origin protections; retain recovery material. No
  database tag, refresh, repair, migration or restore is required.
- Record deployed identity, preservation checks and E-0567's unconfirmed main
  suggestion separately after deployment. Prior tags and historical deployment
  records stay unchanged.
- Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
  offline reload/save/reconnect synchronization and a fresh real Turnstile-backed
  submission remain pending. Read-only checks do not close these gaps or
  establish STAGE/PROD deployments.

## 0.2.3 — 2026-11-10

### Fixed

- Suggest unknown NHG readings using a complete imported section, row, and site
  when the page reference is missing, including E-0567 on page 230. Existing
  name, page, and nearby-page marker suggestions remain available; matches still
  require reviewer confirmation. No database migration or data repair is needed.

### Release operations and verification

- Includes the matcher fix from [PR #823](https://github.com/scpeterson/CemeteryMapping/pull/823).
  PostgreSQL regressions cover complete/missing/mismatched locations, cemetery
  isolation, duplicate candidates and existing page-break suggestions. A read-only
  query against TEST's actual records finds E-0567 without confirming any link.
- Publish immutable `v0.2.3` only after release PR and exact-merged-commit CI pass,
  then deploy that exact tag to TEST. Preserve existing data, media, accounts,
  configuration, authentication and edge/origin protections. No database tag,
  migration, repair script or restore is required; retain recovery material.
- Record deployed version/SHA/build identity, preservation checks and the
  unconfirmed E-0567 suggestion separately after deployment. Previous dated
  deployment records and tags remain unchanged.
- Fresh live login, invitation delivery, token replay, disconnected offline
  reload/save/reconnect synchronization and a fresh real Turnstile-backed
  submission remain pending. Read-only checks do not close those gaps or
  establish STAGE/PROD deployments.

## 0.2.2 — 2026-11-10

### Changed

- Move the environment/version badge beside the Cemetery Map title in the
  application header, freeing the map area and retaining metadata details and
  compact phone layout.

### Release operations and verification

- Includes the header placement change from [PR #820](https://github.com/scpeterson/CemeteryMapping/pull/820).
  The badge remains visible in phone Search and Details views, and retains
  environment colors and version/SHA/build/API metadata. The v0.2.1 label fallback
  and existing protections are unchanged.
- No new migration, database release tag or data script is required. The schema
  baseline remains 518 applied changesets through migration file 516. Preserve
  accounts, data, media and private/public configuration during TEST deployment.
- Validation includes the header regressions at 320–1920 pixels, phone workspace
  switching, auth/access-request regressions, production bundle enforcement,
  documentation checks and full PR/exact-merged-revision CI before tagging.
- Publish immutable `v0.2.2` on the validated merged release commit, then deploy
  that exact tag separately. Prior TEST evidence at v0.2.1 remains historical;
  record new frontend/API identity, preservation checks and recovery paths after
  deployment. Keep v0.2.0 and v0.2.1 tags unchanged.
- Fresh live login, invitation delivery, token replay, disconnected offline
  reload/save/reconnect synchronization and a fresh real Turnstile-backed
  submission remain pending. Automated fixtures and metadata probes do not close
  those gaps or establish STAGE/PROD deployments.
- Retain validated application/database/media recovery material. Code rollback
  does not roll back schema or data; preserve authentication and edge/origin
  controls during recovery.

## 0.2.1 — 2026-11-10

### Fixed

- Derive a missing frontend environment label from the Vite mode so sanitized
  TEST builds display TEST without changing hosted configuration. Preserve
  explicit environment overrides and existing authentication/Turnstile controls.

### Changed

- Show the application version directly alongside the map's environment badge in
  DEV, TEST, STAGE and PROD; retain SHA, build time and API details in its tooltip.

### Release operations and verification

- Fix the sanitized-build label using the selected Vite mode, preserving explicit
  overrides and existing Auth0, Turnstile, proxy, data and configuration controls.
  The map badge displays the version directly; SHA/build/API details remain in
  the tooltip. No schema migration or data script is required.
- Validation includes real builds without environment files in DEV/TEST/STAGE/PROD,
  explicit overrides, metadata consistency, 21 focused browser regressions across
  phone/desktop layouts, 12 existing protection/configuration tests, production
  bundle enforcement, and the full PR/exact-merged-revision CI gates before tagging.
- Deploy the immutable `v0.2.1` tag separately and record actual hosted identity and
  preservation checks in the TEST runbook. The prior v0.2.0 deployment remains
  historical evidence, not proof that this fix is deployed.
- Fresh live login, invitation delivery, token replay, disconnected offline
  reload/save/reconnect synchronization and a fresh real Turnstile submission
  remain unverified. Automated fixtures do not close these gaps.
- Retain validated application/database/media backups. Code rollback does not
  roll back data or schema; preserve Access, Turnstile and origin/edge limits.

## 0.2.0 — 2026-11-09

This is the first named release baseline. Earlier work accumulated under
Unreleased while the package remained 0.1.0; no retrospective tags are created.
The detailed entries below retain that history, including intermediate dependency
versions and dated data corrections. They are not a list of changes newly applied
to an existing TEST database by this release.

### Release summary

- Cemetery/marker/inspection editing, audited ownership and data corrections,
  delegated membership, concurrent-edit protection, and reviewed record recovery.
- Encrypted offline field collection, guided imports, permission-scoped CSV and
  GeoJSON exports, and assigned maintenance work with reminders (ADRs 0197–0203).
- Inspection editor, map, detail-fetching and record-option refactors; 350 ms
  recovery-write debounce with lifecycle flushing; navigation-time unsaved-draft
  comparisons (PR #811, ADRs 0205–0206). The reviewed charged-core budget is 701 KiB.
- Versioning policy and exact-release TEST selection by immutable tag or full SHA,
  with exact-revision CI and version/SHA/build health checks (PR #815).
- Cloudflare access-request burst protection was configured separately on November 9:
  5 requests per IP per 10 seconds, then a 10-second block on the exact API path
  across the zone. Publishing or deploying application code does not configure
  this edge rule (PRs #812–#814 document the rule and deployed verification).
- Recent dependency baseline includes MapLibre 6.16.0 (PR #797), concurrently
  10.0.6, Lucide React 1.67.0, Node types 26.6.6, JWT middleware 1.11.0 and Auth0
  React 2.30.0 (PRs #802–#806). See the tagged lockfile for resolved dependencies.

### Release operations and verification limits

- Source identity: immutable tag `v0.2.0` on the merged release-preparation commit,
  after its main-branch CI passes. See the [versioning policy](docs/adr/0016-versioned-releases.md).
  The tag's complete Git history is the initial release history; there is no
  earlier published tag from which to calculate a release delta.
- Schema baseline: changelog files **001–516**, through maintenance-task scheduling.
  This release adds no new migration. Existing TEST was already validated through
  516 on November 9; other environments must inspect their actual pending range
  and rehearse migrations separately. Never replay reviewed data corrections or
  run data/import scripts automatically because a version number changed.
- Data scripts: none required solely for this version bump. Preserve existing
  accounts, data, media, private configuration and the Cloudflare edge rule.
- Prior hosted evidence applies to `0b6d9c9`, package 0.1.0: 196 runtime hashes,
  44 field URLs, 83 unchanged table fingerprints, read-only checks across three
  cemeteries and zero API restarts. See the [November 9 record](docs/hosted-test.md#november-9-2026-refactoring-and-draft-recovery-release).
  It does not establish a deployment of 0.2.0. Publishing this release changes no
  running environment and tags no database.
- Automated validation: the release PR and exact merged revision must pass CI;
  deployment-selection/health regressions, production bundle enforcement,
  database/Docker startup, browser shards and documentation checks are required.
  After any deployment, independently verify frontend/API version, SHA and build
  identity, actual schema status, preserved data/settings and public/private routes.
- **Still pending:** fresh hosted Access/Auth0 login after the recent dependency
  updates, real invitation-email delivery, live Turnstile token replay rejection,
  and an actual disconnected offline reload/save/reconnect synchronization test.
  Automated tests, a real access-request submission and connected smoke checks
  do not close these gaps. See the [access-request verification status](docs/access-requests.md#deployed-verification-status--october-10-2026)
  and [pending hosted offline steps](docs/hosted-test.md#pending-hosted-offline-reload-test).
- Recovery: retain validated database/application/media backups and the previous
  image before cutover. Automatic code/settings/image rollback does not undo
  database changes. Review schema compatibility before choosing an older commit;
  use a separately rehearsed forward fix or database recovery when necessary.
  Do not disable authentication, Turnstile or origin limits to release this version.

### Accumulated changes

#### Added

- Add local DEV/TEST query benchmarks with explicit planner-statistics refresh and session-only JIT comparisons, plus read-only spatial repair previews with an isolated GEOS worker, exact original geometry, separate candidate layers and an offline comparison viewer. Existing geometry and marker positions are preserved; candidates require review and have no apply command. See [the database review guide](docs/postgresql-18-upgrade.md#planner-statistics-and-query-benchmarks) and [ADR 0194](docs/adr/0194-local-database-review-tools.md).

- Preserve the Reevaluated passageways reports, maps and source-reference crosswalk as versioned ADR evidence; document current map corrections, passageway ownership and assignment, E/G policy, schema prerequisites and validation workflows.

- Add ten approved passageway polygons alongside lots, with distinct map styling, section-specific gravesite assignment, original registry references, and individual gravesite deed support. Block whole-passageway ownership and retain existing assignments pending review (migrations 502–503).

- Add `npm run deploy:test` for CI-gated hosted TEST releases with private configuration (preserving file ownership and modes), validated backups, candidate startup/health checks, live verification, and automatic code rollback. Pending schema changes require separate rehearsal.

- Check hosted API Docker startup in CI using a mode-0600 environment file, the default Node user, and a database-backed health request.

- Reopen saved ownership records from People → Current Owner with Edit ownership. Cemetery and system admins can update all owners, deed details, and whole-lot or listed-gravesite assignments in one audited, version-checked transaction; failed saves retain the draft.

- Allow cemetery and system admins to delete inspections with confirmation and version checks. Keep photos in the marker gallery, unlink inspection photo contexts, and retain audited deletion history without source refreshes recreating the inspection (migration 494).

- Validate the complete touch-phone inspection workflow at 320px and 390px, including slow/failed uploads, required corrections, reload recovery, and nonduplicating retries; clarify filtered gallery photo counts.

- Recover account- and marker-scoped unfinished inspections after reload, retaining visit/face edits and photo metadata with explicit file reselection before save.

- Announce unsaved inspection changes, inspection save progress, pending photo retries, and completion separately.

- Use consistent uncropped photo thumbnails and concise captions, with primary and deletion actions in accessible per-photo menus.

- Compact inspection correction actions into one row and move display preferences outside the sticky panel.

- Keep gallery browsing focused on photos with one Add photos action; reveal existing-photo linking only for a selected record.

- Compact the photo gallery toolbar, collapse optional face/timing filters with an active count, and reveal full photo editing controls only when adding or linking photos.

- Replace the oversized marker form with focused inspection, marker-information, and source/review editors; organize Details into five sections and add Overview inspection summaries and quick actions.
- Unify marker, inspection, and maintenance photo browsing and controls in one gallery, preserving authenticated previews, record/face associations, primary ordering, and upload retry behavior.
- Guide inspections one face at a time, showing saved and draft photos in face cards, editors, and Review & save, with direct edit/return actions that retain drafts.
- Show missing required information before save and on workflow steps; provide focused corrections, Previous/Next navigation, a selectable keyboard-accessible issue list, and return-to-review focus.
- Keep correction controls and display reset accessible in a sticky, collapsible phone-friendly panel. Persist four display preferences through a shared settings definition used by controls, startup, saves, reset, confirmation, and counts.
- Replace the marker section button grid with a compact sticky Jump to section menu that tracks the viewed section while preserving pending edits and photos.

- Select and preview photos under each face while creating or editing an inspection. Save uploads and links them to that face; partial failures retain a retry queue without duplicating the saved inspection or completed uploads.

- Link active monument photos to the sole Front face on single-face monuments, and label existing observation photo links without copying photos into other inspections (migration 493).

- Use Front for new default monument faces and rename existing single-face monuments and their single-face inspection snapshots, preserving readings, face IDs and photo links (migration 492).

- Require at least one face on every monument and inspection. Backfill missing faces from each record’s own inscription and statuses, preserve historical readings and photo links, and prevent removal of the last face (migration 491, ADR 0110).

- Represent back-of-stone information as ordinary Front/Back face inscriptions, migrate the matching field inspection without changing NHG readings or photo links, and remove the separate back field from forms, API and reports (migration 490, ADR 0109).

- Add dated monument inspection history with independent condition, source, notes, inscriptions, and face readings. New inspections copy the selected readings without photo links; Trinity NHG visits use October 11, 2005 (migrations 479–480 and 485–489, PR #707).
- Associate monument photos with inspections or maintenance actions while retaining All monument photos. Existing 2026 field photos belong to their field inspections; gravesite previews use linked monument photos instead of a separate Gravesite Photos section (PR #707).
- Add thumbnail photo selection, selected-photo previews, explicit face and maintenance timing labels, gallery filenames, and Cancel for unsaved photo link selections (PR #708).

- Add Trinity Section B lots B-24 and B-18, plus irregular B-1 following the cemetery boundary, six feet north of B-23 (migration 419).

- Add eight Trinity Section B lots in two adjoining four-lot rows, with a six-foot gap north of B-4 (migration 418).

- Add a public access-request form and global administrator review in Users. Requests grant no access until an active application user is approved; new users default to Read-only. Requires migration 416 and public-page hosting configuration (ADR 0076).

- Add B-0103A north of B-0103 for Mary (Gollmar) Mashey, retaining Amos Mashey in B-0103 and fixed TLC-HS-0103 linked to both. Owner-approved 2.4-by-10-foot estimated outlines fit between unchanged neighboring graves (migration 415, ADR 0075).

- Add B-0097A north of B-0097 for Mary Miller, retaining Johannes (John) Mülller (Miller) in B-0097 and fixed TLC-HS-0097 linked to both. Estimated boundaries avoid mapped neighboring gravesites (migration 414, ADR 0072).

- Add B-0096A north of B-0096 for Obbie Mae Deer, retaining Charles W Deer in B-0096 and fixed TLC-HS-0096 linked to both. Estimated 4-by-10-foot boundaries avoid mapped neighboring gravesites (migration 413, ADR 0071).

- Split the six Opperman burials into B-0094 and B-0094A–E around fixed TLC-HS-0094. Caroline and Ida are east of the monument; Carl, Anna, Mary and William are west. Preserve faces, photos and burial details; boundaries and within-group order are estimated (migration 412, ADR 0070).

- Added multiple labeled faces per marker, with separate inscriptions, notes, linked people, and photos. Existing inscriptions migrate to Unspecified face; ordinary inscription entry needs no face setup. Face-assigned photos display once with their controls, and face edits detect stale saves. Requires migration 409.

- Added A-0085A north of A-0085 for Lena G Ringeisen, retaining Andrew G Ringeisen in the southern gravesite and the fixed TLC-HS-0085 marker spanning both (migration 408). The estimated boundary overlap with A-0086 is documented in ADR 0068.

- Added historical U.S. Navy Fireman First Class (F1c) to military rank options with no assigned modern pay grade (migration 407).

- Added A-0081A north of A-0081 for Charlotte M Balz, retaining William J Balz in the southern gravesite and the fixed TLC-HS-0081 marker spanning both (migration 406). Estimated boundary overlaps are documented in ADR 0067.

- Added A-0078A north of A-0078 for Corinne E Dozer, retaining Charles E Dozer in the southern gravesite and the fixed TLC-HS-0078 marker spanning both (migration 405). Estimated boundary overlaps are documented in ADR 0066.

- Added Prefix / Title to People records for names such as Reverend John Smith, and renamed Title / Credentials to Suffix / Credentials (migration 404). Prefixes appear before names in the app, search, and reports.

- Added A-0077A north of A-0077 for Mildred Frampton, retaining William Walker Frampton in the southern gravesite and the fixed TLC-HS-0077 marker spanning both (migration 403). Estimated boundary overlaps are documented in ADR 0065.

- Added A-0070A north of A-0070 for Marion Milford Brady, retaining Charles M Brady in the southern gravesite and the fixed TLC-HS-0070 marker spanning both (migration 401). Estimated boundary overlaps are documented in ADR 0063.

- Added A-0069A north of A-0069 for Bertha M Blend, retaining Henry L Blend in the southern gravesite and the fixed TLC-HS-0069 marker spanning both (migration 400). Small estimated boundary overlaps are documented in ADR 0062.

- Added explicit given-name status and an optional descriptive display name to burial records (migration 399). The People tab distinguishes confirmed no given name from unknown information; display names appear in search and reports without changing structured names or marker inscriptions.

- Added A-0067A north of A-0067 for Bertie I Steele, retaining George H Steele in the southern gravesite and the fixed TLC-HS-0067 marker spanning both (migration 398). Estimated boundary overlaps are documented in ADR 0061.

- Added A-0066A north of A-0066 for Anna S Steele, retaining Wilbert B Steele in the southern gravesite and the fixed TLC-HS-0066 marker spanning both (migration 396). Small estimated boundary overlaps are documented in ADR 0059.

- Added A-0057A north of A-0057 for Almira C Alexander, retaining Clyde R Alexander in the southern gravesite and the fixed TLC-HS-0057 marker spanning both (migration 395). Estimated boundary overlaps are documented in ADR 0058.

- Added A-0049A north of A-0049 for Eleanor H Elser, retaining William G Elser in the southern gravesite and the fixed TLC-HS-0049 marker spanning both (migration 394). Estimated boundary overlaps are documented in ADR 0057.

- Added A-0048A north of A-0048 for Malinda C Scott, retaining Charles D Scott in the southern gravesite and the fixed TLC-HS-0048 marker spanning both (migration 393). Estimated southern boundary overlaps are documented in ADR 0056.

- Added A-0044A north of A-0044 for Beulah M Scott, retaining Freeman Paul Scott in the southern gravesite and the fixed TLC-HS-0044 marker spanning both (migration 392). Estimated boundary overlaps are documented in ADR 0055.

- Added reserved A-0006A north of A-0006 for Patricia Scott, preserving her pre-need inscription status and the fixed TLC-HS-0006 marker spanning both Scott gravesites (migration 391). Herb remains in A-0006; estimated boundary overlaps are documented in ADR 0054.

- Added A-0041A north of A-0041 for Nettie Schnabel while retaining Philip Schnabel Jr. in the southern gravesite and the fixed TLC-HS-0041 marker spanning both (migration 390). Small estimated boundary overlaps are documented in ADR 0053.

- Added A-0038A and TLC-HS-0038A north of James H Crea for Ella R Pfeiffer, with separate burial links and a common-base marker relationship (migration 389). Original marker and gravesite geometry are preserved; new placement is estimated.

- Added a saved primary-photo choice per marker or gravesite. Primary photos lead galleries and Overviews; removing the choice restores newest-first sorting. Includes migration 379.

- Added read-only gravesite and marker Overviews with the latest available photo or an explicit no-photo message, associated people, permitted current-owner information, and links to related records. Overview opens by default on every feature selection, including repeat selections.

- Added phone Search/Map/Details navigation, search progress/retry/fallback feedback, and accessible filter/selection states.
- Added shared UI controls, labeled fields, feedback, and confirmations; standardized dialog keyboard focus and Escape behavior.
- Added in-memory draft protection for tracked record and administration editors, including guarded record switching and page-exit warnings.
- Added concurrent gravesite-edit detection with explicit reload/reconciliation and regression coverage for delayed saves.
- Added interrupted media-upload reconciliation with preview mode and retention of referenced evidence.
- Expanded HTTP, database, keyboard, dialog, mobile, and responsive screenshot regression coverage.

- Added an optional burial information-source URL, including safe web-link validation and a direct source link in burial details.
- Added a full-history photo gallery modal so older gravesite and marker photos remain accessible after the inline preview reaches four images.
- Added the World War II U.S. Army rank `Technician Fifth Grade` (`T/5`) to the controlled military-rank data.
- Added structured multi-owner deed entry with separate names, addresses, optional shares, grantor/grantee roles, mixed lot and gravesite rights, and visual `From → To` transfer history.
- Added removal of an incorrect direct owner-to-gravesite connection while preserving the remaining ownership event and audit history.
- Added cemetery-admin controls to assign, change, or unlink a gravesite's explicit lot relationship without moving its geometry.
- Added deed-registry assisted fill for ownership entry, including source references, remarks, dates, deed-file flags, owner names, and available addresses.
- Added an Unowned Gravesites report that excludes both directly owned gravesites and gravesites covered by current whole-lot ownership.
- Added display and editing of imported deed-registry last-known dates while preserving the original spreadsheet value.
- Added editing of imported deed-registry remarks while preserving the original spreadsheet value.
- Preserve year-only deed-registry dates instead of inventing January 1, including Roy Soergel's recorded `1944` value.
- Added reusable military decorations for burials, seeded with Purple Heart and Bronze Star Medal, plus a labeled Purple Heart badge and the Navy `MM2` rating.
- Added a burial name suffix/title field for professional credentials and post-nominal titles such as `M.D.`.
- Version metadata is exposed through the UI environment badge, `/api/version`, and `/api/health`.
- Release preparation scripts can bump `package.json` without creating a git tag.
- Historic lot map observations can be staged as auditable gravesite evidence before any lot assignment promotion.
- Lot polygons render above gravesites with transparent orange styling and section-lot labels.
- Added memorial-plaque grave features, including a government-issued veteran plaque subtype.
- Added repeatable vase grave features so each physical vase can be recorded independently on a marker or gravesite.

#### Changed

- Updated Auth0 React to 2.25.0, MapLibre GL JS to 6.9.1, Lucide React to 1.46.0, and Node.js type definitions to 26.5.1. The CI runtime remains Node.js 24; TypeScript remains 6.0.3.
- Expanded People editing, name data-model, and error-recovery guidance; refreshed the dependency inventory and restored documentation-site navigation through ADR 0068.

- Updated Auth0 React to 2.24.1, MapLibre GL JS to 6.8.0, Playwright to 1.63.0, and `eslint-plugin-react-refresh` to 0.5.6.

- Automatically scope non-admin users to their one registered cemetery and zoom there; only system admins can choose a cemetery.
- Added a system-admin cemetery selector that narrows search and map records, single-status filtering and filter reset, and visible search guidance.
- Wrapped detail tabs with a full Maintenance label, made the map legend collapsible, softened aerial imagery, and fitted phone workspaces to the available screen height.
- Fixed the first gravesite selection so it zooms to the selected record.

- Consolidated the application title, cemetery count, Reports/Control/Admin actions, and account controls in the header, with a Menu for application actions on phones.
- Restored the six distinct status colors in search badges to match the filters and map legend.
- Moved gravesite record and lot-assignment editing to Location and standalone marker editing to Details, keeping Overview read-only.

- Moved signed-in account controls into a dedicated header so they cannot overlap map actions or phone navigation; sign-out now checks tracked unsaved drafts. Added authenticated-layout and report-print regression coverage.

- Coordinated map actions in a wrapping toolbar, separated zoom controls, and moved measurement feedback into toolbar flow.
- Split large detail and administration views into focused components; centralized common design tokens and moved report/control-point styles alongside their components.
- Protected media downloads with reader authentication and active-asset checks; galleries and reports now fetch protected photos with authentication. Uploads and downloads share the configured media directory.
- Hardened media failure cleanup, preserved expected API error statuses, and added bounded graceful API shutdown.
- Centralized audited transaction handling and canonical marker cemetery resolution across repository consumers.
- Updated operational and developer documentation for navigation, drafts, conflicts, media recovery, and deployment behavior. Photo-viewer backdrop clicks no longer dismiss the dialog.

- Limited inline photo galleries to four images and ordered them newest first by date taken, falling back to upload date.
- Clarified that the deed ownership event supports both newly issued deeds and historical deeds entered later.
- Prevented a conflicting whole-lot ownership event when a gravesite in the lot already has a different direct owner.
- Refined the Owner Holdings report to show a single cemetery beneath the title, omit its repeated Cemetery column, and show ownership Remarks instead of the internal Source label.
- Upgraded React and React DOM together to 19.2.8.
- Upgraded the Auth0 React SDK to 2.22.0 and `@auth0/auth0-spa-js` to 2.23.0.
- Upgraded MapLibre GL JS to 6.0.0 and migrated map code to its ESM namespace imports.
- Excluded MapLibre from Vite dependency optimization so its relative ESM worker loads from the package distribution instead of a missing `.vite/deps` path.
- Upgraded `@emnapi/runtime` to 1.11.2.
- Upgraded the Auth0 React SDK to 2.22.1, MapLibre GL JS to 6.1.0, Playwright to 1.62.1, ESLint to 10.8.0, and `jekyll-relative-links` to 0.8.0.

#### Fixed

- Remove search JIT compilation overhead with a read-only, transaction-local `jit=off` setting on one checked-out connection. Restore prior settings before pool reuse, preserving search behavior and leaving database-wide, role and unrelated-query settings unchanged. See [ADR 0195](docs/adr/0195-search-transaction-local-jit.md).

- Shorten CI with parallel application checks, four isolated browser shards, documentation-only PR validation, superseded-run cancellation, and browser/Docker caches while retaining the required deployment check.

- Speed up cemetery search by resolving current ownership once per query for status calculation and authorized owner/date matches, preserving permissions, reasons, filtering and pagination.

- Move the 32 southern Section C lots south together to contain fixed TLC-HS-0330 in C-80 and TLC-HS-0361 in C-82; clip approved non-burial C-85/C-90 to the cemetery boundary and expand C-P03 to the new northern lot edge (migration 504).

- Deflect only the shared southern D/E corner north between fixed TLC-HS-0577 in D and TLC-HS-0554 in E, preserving all other section vertices and the combined footprint (migration 501).

- Move the six-lot D-77/67/68/58/47/38 row west together to contain fixed TLC-HS-0500 in D-77 and TLC-HS-0463 in D-38, preserving lot dimensions and alignment (migration 500).

- Speed up cemetery map loading by resolving current ownership once per map query, preserving all gravesite statuses and fresh ownership data.

- Shift ten Section D lots west together so fixed TLC-HS-0447 lies strictly inside D-25, preserving lot dimensions, restrictions and other records (migration 499).

- Rename D-TMP01 to standard lot D-78 and move the confirmed twelve-lot group west to contain fixed TLC-HS-0496; retain D-TMP02 restrictions and retired D-TMP03 unchanged (migration 498).

- Align the five-lot northern Section D row with the row below; clip D-33, D-TMP14 and D-TMP13 to the cemetery boundary and prohibit gravesites and monuments in both lots (migration 497).

- Remove thirteen owner-confirmed defunct Section D temporary lots from the active map, preserving their outlines and history without changing gravesites or monuments (migration 496).

- Move A-1 through A-9 and A-30 through A-38 together one foot north, placing the fixed TLC-HS-0053 marker strictly inside A-34 while preserving lot dimensions and alignment (migration 495).

- Show a clear lot-capacity conflict when a sixth gravesite is assigned to a full lot, retaining the selected lot and existing assignments instead of displaying a generic server error.

- Upgrade the hosted TEST tunnel to cloudflared 2026.10.3 for the eMudhra certificate trust-store security fix; pin the image digest, restrict metrics to loopback, and allow graceful shutdown.

- Give the hosted API image’s copied TEST environment file to the Node runtime user so deployments built from a mode-0600 file start successfully without weakening host permissions.

- Accept the verified original migration 485 checksum after its rollback-only revision, allowing inspection deletion migration 494 to run without replaying inspection history.

- Assign gravesites to the exact selected lot using its UUID, avoiding duplicate lot numbers across sections. Reject ambiguous older requests and return clear burial-restriction messages; keep section/block hierarchy and cached assignments consistent.

- Remove the redundant Flourishes or designs field from marker information; retain face-level editing and existing marker-level notes.

- Restore Flourishes or designs on every inspection face, preserving those notes when copying, saving, editing, and clearing individual face observations.

- Fix new marker creation failing with a server error by explicitly typing provenance values passed to PostgreSQL JSON construction. Add a real database regression for default and explicitly supplied provenance.

- Preserve loaded photo previews while record links refresh after uploads, with regression coverage for delayed refreshes and inspection/maintenance selection cancellation (PR #708).

- Retire the C-0425 plot-marker placeholder and imported pseudo-burial while retaining standalone marker TLC-HS-0425 and its evidence (migration 474).
- Align C-0383 3.54 inches west within schematic C-83; preserve its marker, burial and lot assignment, and record the remaining C-0384 overlap for separate review (migration 475).

- Align the two estimated DeCourcy gravesites C-0382/C-0382A 4.56 inches west inside schematic lot C-83, preserving marker coordinates, assignments, burial links, and C-0383 (migration 473).

- Shift B-21, B-15, B-4, B-14, and B-5 together one additional foot north, preserving footprints and alignment (migration 422).

- Shift the eight Section B lots B-23/B-19/B-17/B-2 and B-22/B-20/B-16/B-3 together 1.5 feet west and one foot north, preserving their footprints (migration 421).

- Shift B-24, B-18, and boundary-shaped B-1 two feet west to contain TLC-HS-0138 and TLC-HS-0139, preserving standard footprints and B-1 southern/western edge lengths (migration 420).

- Normalize Mary Mashey’s legacy combined surname before migration 415 on older TEST snapshots, preserving her burial and marker links and all TEST access records (migration 417).

- Include `cemetery-admin` and its cemetery/deed permissions in Auth0 setup; application roles and cemetery assignments remain enforced by the application database.
- Improve spacing around the Manage faces control in marker details (PR #583).

- Correct TLC-HS-0098 to link B-0092, B-0093, B-0099 and B-0100, remove the incorrect B-0094 association, and associate the Front, Left and Back faces with Nannie/F. Myrtle, Mary and William Deer respectively (migration 411).

- Retire B-0098 and its imported Deer Family Headstone pseudo-burial. Preserve family monument TLC-HS-0098, face inscriptions and photos, and real gravesite links; remove obsolete pseudo-person associations from its faces (migration 410).

- Report API startup failures accurately, including an occupied port, and release database connections before exiting instead of falsely reporting that the API is listening.

- Restored the missing NHG SNYDER/SOERGEL entry from printed page 189 (8A, 7, s) and linked it to TLC-HS-0072 and A-0072 in each existing source batch. Preserved Katherine Snyder’s existing burial details and the original OCR variant (migration 402).

- Restored the missing NHG STEELE/MEHRLICK reading on page 188, linked it to TLC-HS-0066 and both Steele gravesites, and recorded the quoted Church Records dates and Anna's reported age. Preserved OCR variants and existing burial names and dates (migration 397).

- Distinguish failed editing-option, photo, report, and saved control-point loads from empty data, with retry actions and actionable messages. Disable lookup-dependent saves until options load, label retained report results after failures, preserve place-search error guidance, and protect unreadable control-point storage from overwrite.

- Show provider-specific notices when PASDA imagery or Allegheny County parcels cannot load, with per-layer retry and Diagram view actions. Notices clear on recovery; Diagram view hides external layers.

- Show actionable API messages for connection failures, expired sessions, permissions, missing records, conflicts, and oversized photo uploads. Unexpected server errors include a reference ID recorded in system-event metadata and console logs.
- Validate marker and maintenance calendar dates and report unavailable burial selections as user-correctable errors. Announce detail-form errors accessibly and associate date errors with affected fields while preserving edits.

- Reject impossible calendar dates before saving and show field-specific validation messages without API jargon. People edits remain available for correction; partial birth and death dates are still supported.

#### Security

- Enforce cemetery assignments when deleting North Hills evidence links, including denying unassigned cemetery administrators (PR #581).
- Separate API runtime database privileges from administrative accounts in hosted TEST, local DEV, local automated TEST, and CI; add repeatable role setup and authorization regressions (PR #581).
- Update vulnerable transitive dependencies (PR #581).

#### Database

- Retired imported placeholder gravesite `A-0017` and its generated `Burgess Monolith` pseudo-burial; family monument `TLC-HS-0017` remains active as a standalone monolith and retains both marker photos.
- Split reviewed Trinity shared-marker gravesites `C-0392`, `C-0395`, `C-0398`, `C-0401`, `C-0402`, `C-0403`, `C-0409`, `C-0410`, `C-0413`, `C-0416`, `C-0419`, and `C-0420`; each original identifier remains with the southern burial, each new `A` gravesite contains the northern burial, and every observed marker remains fixed while spanning both gravesites.
- Corrected the `C-0392A` Kaelin placement so Elizabeth A Kaelin is immediately north of Elmer B Kaelin in `C-0392`.
- Added audited in-application editing of `ModernSection` and corrected lot-number mappings for imported `Original 2017` and `Updated 2022` deed registry rows while preserving original spreadsheet values.
- Added an explicit unknown-or-not-applicable interment type so pre-need and unverified records no longer need a provisional casket classification.
- Added a reusable fail-fast prerequisite assertion for data migrations so missing source records cannot silently produce successful zero-row changesets.
- Added transactional integration coverage for the Gropp gravesite split and Eckendahl field-photo migration, including resulting statuses and marker relationships.
- Replaced the blanket Trinity gravesite-overlap suppression with audited, exact-match spatial validation exceptions so newly introduced overlaps fail validation.
- Added the field-verified pink-granite Eckendahl marker between `TLC-HS-0328` and `TLC-HS-0329`, with separate estimated spaces for Bruce W. Eckendahl and Terry M. Eckendahl; Terry's record is explicitly pre-need.
- Split Trinity gravesite `C-0156`: Manfred Joseph Gropp remains in the unchanged original gravesite, Alice J. Gropp is assigned to new northern `C-0156A`, and fixed marker `TLC-HS-0156` spans both.
- Added `black_granite` as a controlled marker material type.
- Added `historic_lot_map_gravesite_evidence` for reviewable Section C lot and passageway observations from historic Trinity lot map scans.
- Added reviewed Trinity Section C lot `70` from the perimeter of gravesites `C-0168`, `C-0167A`, `C-0167B`, `C-0166A`, and `C-0166B`.
- Added reviewed Trinity Section C lot `51` from the perimeter of gravesites `C-0171A`, `C-0171B`, `C-0170`, `C-0169`, and new available gravesite `C-51-0168A`.
- Shifted passageway gravesites `C-0172A` and `C-0172B` 2 feet north while leaving shared headstone `TLC-HS-0172` unmoved for later verification.
- Added reviewed Trinity Section C lot `29` 2 feet north of the `C-0172A` passageway gravesite, with no gravesites assigned yet.
- Added reviewed Trinity Section C lot `10` directly north of lot `29`, with no gravesites assigned yet.
- Split Trinity gravesite `C-0257`: James M Sarver remains in the original southern gravesite, Margaret E Sarver is assigned to new northern `C-0257A`, and fixed marker `TLC-HS-0257` spans both.
- Split Trinity gravesite `C-0258`: Walter H Schuessler remains in the original southern gravesite, Armella M Schuessler is assigned to new northern `C-0258A`, and fixed marker `TLC-HS-0258` spans both.
- Added report text-search indexes and normalized several field-photo marker records and their provenance.
- Added normalized marker scope classification and removed the obsolete Knobloch monolith pseudo-burial and placeholder gravesite.
- Split reviewed Trinity Section C gravesites `C-0266`, `C-0274`, `C-0288`, `C-0289`, `C-0290`, `C-0294`, `C-0299`, `C-0301`, `C-0306`, `C-0307`, `C-0311`, `C-0314`, `C-0317`, `C-0328`, `C-0329`, `C-0432`, and `C-0434` so separately mapped burials have distinct gravesites while shared markers retain the appropriate relationships.
- Modeled the Kummer `C-0290` common-base markers and corrected William King's name while splitting `C-0311`.
- Added reviewed Trinity Section C lots `101` through `120` and the non-standard lot rows `42A` through `73A`, `41A` through `74A`, and `39A` through `76A`.
- Added and aligned reviewed Trinity Section B lots `4` through `15` and lot `21`, including the follow-up shared-edge and position corrections recorded in migrations `281` through `292`.
- Shifted the paired Trinity Section C lot `18` gravesite rows south to their reviewed position.
- Added text-preserving ownership-event effective dates for incomplete or source-specific date values.

#### Maintenance

- Merge MapLibre GL 6.10.0, Auth0 React 2.27.0, React DOM/type updates, and Node type updates (PRs #576–#579). Source merges do not automatically update running deployments.

#### Operations

- Use Git tags like `v0.2.0` for app releases.
- Tag migrated databases with the same version using `APP_ENV=<env> npm run db:tag -- v0.2.0`.
