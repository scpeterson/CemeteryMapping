---
---

# DEV and TEST consistency

[Documentation home](index.md) · [Hosted TEST](hosted-test.md) · [Rebuild guide](rebuild.md)

DEV is authoritative for reviewed business-data refreshes. Local TEST and hosted
TEST retain their own users, access settings, authentication clients, secrets,
activity, field-operation receipts and audit/system history. Equal business data
does not mean copying entire databases over another environment.

## Current runtime deployment: December 29, 2026

DEV, local TEST and hosted TEST run **0.6.0 / `09b69b43` / Node 26.15.1**
with migration **529**. Signed-in Chrome verified matching release metadata,
map and record navigation, release history, full-size photos and Help in each.
See the [deployment record](hosted-test.md#december-29-2026-version-060-deployment)
for the three build times and browser origins.

The isolated DEV checkout was restored at its documented path. Local TEST
continues to serve a separate build. The rollout preserved settings and media.
It did not repeat the full parity audit or resolve the earlier inspection
exception. MFA remains deferred.

## MapLibre rollout: December 21, 2026

DEV, local TEST and hosted TEST ran **0.5.0 / `c8739182` / Node 26.15.1** from
[PR #1061](https://github.com/scpeterson/CemeteryMapping/pull/1061). All three
use **MapLibre GL JS 6.23.0** and retain Auth0 React and the Auth0 SPA SDK
**2.32.0**. CI installs the same lockfile. Browser jobs and benchmarks retain
the Playwright 1.66.1 Noble image.

All three environments passed health and anonymous access checks. Both local
services retained selection after zooming. The hosted map assets matched local
TEST, and signed-in Chrome verified aerial imagery, gravesite selection,
view switching and original photo access. The
[production bundle comparison](release-status.md#december-21-2026-maplibre-gl-js-6230-rollout)
shows a 40.52 KiB gzip reduction with unchanged bundle limits.

Private local settings and hosted accounts and media were preserved.
PostgreSQL remains **18.7**. No data/media refresh or new full parity audit ran;
the inspection exception recorded below remains open. **MFA remains deferred.**
See [deployment and verification evidence](hosted-test.md#december-21-2026-maplibre-gl-js-6230-rollout).

## PostgreSQL patch verification: December 17, 2026

At that verification, DEV and both TEST environments ran **PostgreSQL 18.7**, with the existing
PostGIS/topology **3.7.0** and TIGER SQL **3.6.4** extension versions. Application
code was **0.5.0 / `25f4d2a`** and deployed Node was **24.24.0**. API and
signed-in record/map/photo checks passed; database volumes, private settings and
recovery copies were preserved. Node 26 was evaluated only in isolation.

The separate business-data comparison found **83 tables / 22,353 rows** in each
environment, with **82 tables matching DEV exactly**. One inspection's date/edit
fields already differed in both TESTs; patch preservation checks passed and no
refresh or overwrite ran. Exact data parity therefore remains a separate
follow-up. See the [patch and compatibility evidence](hosted-test.md#december-17-2026-postgresql-187-patch-and-node-26-compatibility-evaluation).
**MFA remains deferred.**

## Current deployment scope: December 17, 2026

All three environments ran **0.5.0 / `6a059492`** from PR #1031. Version/SHA/build
and health checks passed, with signed-in dated release selection and changing
historical notes verified in both TEST environments and smoke-checked in DEV.
All three views showed **784 results**. Both TEST deployments waited for all 12
exact-merge CI checks; Safari/iPhone passed 73 tests without retries. Hosted
runtime/account/media preservation checks passed. No migration or data/media
refresh ran; these checks do not establish a new complete business-data parity
audit. See the [deployment and verification record](hosted-test.md#december-17-2026-version-selector-deployed-to-dev-and-both-test-environments).

## Earlier tagged release deployment: December 17, 2026

At the tagged-release verification, all three environments ran **0.5.0 / `38eb860e`**, the annotated **`v0.5.0`**
release from PR #1029. Schema **529** was already present in DEV and both TEST
databases. Version/SHA/build and health checks, installed release notes, record
selection/status labels and signed-in Help/new-tab/draft checks passed everywhere.
All 16 recorded local configuration fingerprints and hosted account/media/runtime
preservation checks passed. No migration, database tag or data/media refresh ran;
release smoke checks do not establish a new complete business-data parity audit.
See the [release and deployment record](hosted-test.md#december-17-2026-version-050-released-and-deployed-to-dev-and-both-test-environments)
for build times, CI, recovery and outstanding physical-phone/MFA scope.

## Current deployment scope: December 16, 2026

At the December 16 verification, all three environments ran **0.4.0 / `1f88d42a`** from PR #1024 after passing
post-merge CI. Health/authentication and signed-in custom-domain Help/new-tab/draft
checks passed everywhere. All 16 recorded local configuration fingerprints were
preserved; hosted account/media and runtime-integrity checks passed. No migration
or business-data/media refresh ran, and this rollout does not establish a new
complete parity audit. See the
[deployment and verification record](hosted-test.md#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments).

## Current deployment scope: December 15, 2026

At the December 15 verification, all three environments ran **0.4.0 / `1e0b753e`** from PR #1020. Managed local
health/authentication checks, hosted release safeguards and signed-in compact
Help layout/new-tab/unsaved-draft checks passed. Desktop Help sits beside Sign
out; narrow layouts retain it inside Menu. Hosted account/media preservation
checks passed. No migrations or business-data/media refresh ran, and this rollout
does not establish a new complete parity audit. See the
[deployment and verification record](hosted-test.md#december-15-2026-compact-help-deployed-to-dev-and-both-test-environments)
for exact build times, final CI and recovery material.

## Historical DEV-only deployment: December 12, 2026

At that verification, DEV ran **0.4.0 / `ec6494c`** in an isolated checkout. Local TEST retained
**`306a796`** with its original build time; hosted TEST was not redeployed and
its last recorded release remains **`306a796`**. Application revisions therefore
differed intentionally after that DEV-only rollout. No migration or data/media
refresh ran, and no new complete parity audit is claimed. See the
[DEV deployment evidence](hosted-test.md#december-12-2026-dev-package-refresh-deployment).

## Historical verified release and parity: December 10, 2026

All three environments run **0.4.0 / `306a796`**, migration **528**, with Node
**24.24.0**. Application source/dependencies, schema, **83 business tables /
22,350 rows** and **815 media files / 7,667,135,832 bytes** match exactly.
The reviewed phone marker and initial inspection are retained in all three;
DEV remains authoritative. Signed-in checks showed **784 results** everywhere.
Hosted Cloudflare synchronization is enabled/synced, with ordinary users admitted
through the managed group and separate administrator recovery access retained.
Local synchronization remains disabled. Protected accounts, credentials and
operational records remain environment-specific. See the
[current deployment and verification record](hosted-test.md#december-10-2026-browser-security-headers-deployed-and-alerting-prepared).
The December 7 refresh below is historical.

## Previous verified refresh: December 7, 2026

At that verification, all three environments ran **0.4.0 / `942655f`** and matched exactly across
**83 business tables / 22,348 rows** and **815 media files / 7,667,135,832 bytes**.
The reviewed refresh preserved DEV and each TEST's protected users, access,
settings and operational history. Signed-in checks confirmed matching records,
G-1 ownership and the retained signed deed in all three environments.
See the [release and recovery record](release-status.md#december-7-2026-all-three-environments-synchronized-at-942655f)
for rehearsals, preservation checks and verification limits. This supersedes
older business-data parity counts; future edits can introduce new drift.

## Managed local services

Use Node **26.15.1** (`.nvmrc`) and lockfile-installed dependencies. Both local
databases use `cemeterymapping-postgis:18.7-3.7-tiger3.6.4`, built from digest-pinned
bases. Preserve existing named volumes when recreating containers; never use
`down -v`. See [PostgreSQL recovery](postgresql-18-upgrade.md).

| Service         | DEV                                             | Local TEST                                          |
| --------------- | ----------------------------------------------- | --------------------------------------------------- |
| Browser         | `http://127.0.0.1:5173`                         | `http://127.0.0.1:5174`                             |
| API             | `http://127.0.0.1:3001`                         | `http://127.0.0.1:3003`                             |
| Database port   | `db/env/dev.local.env` override; currently 5436 | 5433                                                |
| Runtime profile | `.runtime/dev/environment.json`                 | `.runtime/test/environment.json`                    |
| Frontend        | Vite development server                         | Isolated production-mode preview built in TEST mode |

Create each ignored private runtime profile with mode **0600**, and protect its
parent directory with mode **0700**. The profile contains explicit `AUTH_MODE`,
`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, plus any existing API-only configuration such as
management credentials, Turnstile or `MEDIA_UPLOAD_DIR`. Keep the original values;
do not copy DEV secrets to TEST. Database configuration continues to come from
`db/env/<environment>.env` and its ignored `.local.env` override. The checked-in
runner refuses profiles without Auth0. Public frontend configuration continues
to come from `.env.dev.local` / `.env.test.local`.

```json
{
  "AUTH_MODE": "auth0",
  "AUTH0_DOMAIN": "your-environment.us.auth0.com",
  "AUTH0_AUDIENCE": "your-environment-api-audience"
}
```

On macOS:

```bash
npm run local:runtime -- build dev
npm run local:runtime -- start dev
npm run local:runtime -- status dev
npm run local:runtime -- build test
npm run local:runtime -- start test
npm run local:runtime -- status test
```

`start` installs a checkout-specific LaunchAgent and starts it immediately. It
runs at login and restarts a failed API/frontend pair. `stop dev|test` unloads the
agent; it does not remove data or builds. Stop pre-existing temporary services by
verified ownership before the first start. The runner refuses occupied ports and
does not kill their owners. Private logs are `.runtime/<environment>/runtime.log`.
On Linux, run `npm run local:runtime -- run test` under a configured service
manager; automatic service installation is macOS-only.

A TEST build captures API/shared source and frontend assets together in a new
`.runtime/test/releases/<timestamp>` directory. It does not serve root `dist`.
The API snapshot uses the checkout's lockfile-installed `node_modules`. Stop both
managed runtimes before `npm ci` or a dependency change, then rebuild and restart
them; retained TEST snapshots do not carry an independent dependency tree. DEV
intentionally serves working-tree source with HMR. Build metadata records HEAD and build time, so
commit application edits before preparing a release. After a build, stop/start
the affected runtime to activate it; `status` rejects an older running release.
The older TEST release directories remain available for reviewed rollback.

For an already installed service, use an explicit stop/build/start sequence:

```bash
npm run local:runtime -- stop test
npm run local:runtime -- build test
npm run local:runtime -- start test
npm run local:runtime -- status test
```

Use `dev` for DEV. A build prepares metadata/artifacts; it does not switch the
running service. If `status` reports a release mismatch, compare the prepared
`.runtime/<environment>/release.json` with `/api/health`, then activate the
intended build. On a port collision, identify the listener and its owner rather
than terminating an unknown process. For startup/authentication errors, inspect
the private runtime log and confirm the original bare Auth0 hostname/audience,
exact callback origin and mapped identity provider. Never disable authentication
to repair startup. Stop services before moving/removing their checkout, because
the LaunchAgent and captured dependency link use absolute checkout paths.

Local DEV and TEST currently share the local media directory. They have separate
databases and users; a local TEST upload changes shared disk contents. Use a
separate `MEDIA_UPLOAD_DIR` populated from a verified copy when testing media
mutations, or test with a disposable database/media copy. Hosted media is separate.

## Isolated DEV checkout: December 12, 2026

The active DEV checkout is
`$HOME/.codex/worktrees/deploy-dev-ec6494/CemeteryMapping`; local TEST remains in
the original application checkout. Each now has an independent `node_modules`.
The shared-dependency stop-both rule above applies only when runtimes still share
that dependency tree. The media directory remains shared; database and identity
settings remain environment-specific. Point the parity verifier's DEV `source`
at the active DEV checkout before a future source comparison.

Run DEV management commands from the active checkout:

```bash
cd "$HOME/.codex/worktrees/deploy-dev-ec6494/CemeteryMapping"
npm run local:runtime -- status dev
```

For future DEV updates, stop its active agent before changing its source or
installing dependencies, then prepare metadata and start it from the same
checkout. Do not remove or relocate an active service checkout. The original
checkout's ignored `.runtime/dev/active-deployment.json` records the location;
private verification evidence is in the active checkout's
`.runtime/dev/deployment-verification.json`.

To roll back this deployment, stop DEV from the active checkout first, then
start DEV from the retained original checkout and run `status dev` there.
That checkout retains its previous source, dependencies and prepared release.
Never start both DEV agents together; they use the same API/web ports. Local
TEST needs no restart for this rollback. A rollback changes code only, without
restoring databases or media.

## Read-only parity verification

Create ignored `.runtime/environments.json` with these three target names. Paths
and the SSH destination are operator configuration, not secrets to check in.
The remote requires Python 3.11 or newer, Docker and authorized database access.

```json
{
  "dev": {
    "container": "cemetery-mapping-db-dev",
    "database": "cemetery_mapping_dev",
    "url": "http://127.0.0.1:5173",
    "source": "/absolute/checkout",
    "media": "/absolute/checkout/uploads/media"
  },
  "local-test": {
    "container": "cemetery-mapping-db-test",
    "database": "cemetery_mapping_test",
    "url": "http://127.0.0.1:5174",
    "source": "/absolute/checkout",
    "media": "/absolute/checkout/uploads/media"
  },
  "hosted-test": {
    "container": "nhcemeteries-test-db-1",
    "database": "cemetery_mapping_test",
    "url": "http://127.0.0.1:8080",
    "source": "/srv/nhcemeteries/app",
    "media": "/srv/nhcemeteries/media",
    "ssh": ["ssh", "-i", "/absolute/private-key", "-o", "BatchMode=yes", "operator@host"]
  }
}
```

```bash
npm run verify:environments -- --output db/backups/parity-YYYYMMDDTHHMMSS
```

The output directory must be new and under ignored `db/backups`; reports are
private. Exit **0** means the compared scopes match; **1** means drift; **2** means
the audit could not finish. The audit cannot change databases or media. Each
SQL snapshot uses a read-only repeatable-read transaction. Geometry/geography
columns include EWKB bytes, and all business rows include deleted history.
Media checks compare relative names, sizes and SHA-256, rejecting symlinks.
Source checks compare `src`, `server`, `shared`, `public` and dependency/runtime
package configuration; operator npm scripts and release metadata are separate.
This is source parity, not a replacement for the hosted deployment manifest or
verification of the running TEST API snapshot against its build manifest.

Reports exclude these environment-specific tables from business row equality:
`app_users`, `app_user_activity`, `app_user_cemetery_access`, `access_requests`,
`field_operations`, `audit_events`, `system_events`, `databasechangelog`,
`databasechangeloglock`, `app_roles`, `audit_retention_policies` and
`system_event_retention_policies`. Extension catalog `spatial_ref_sys` is not a
business sync target. Column definitions, public functions and extension versions
are compared separately. Migration ledger checksums/history must be reviewed via
Liquibase validation/status, not overwritten to force equality.

Hosted origin health and anonymous `/api/me` rejection run over authorized SSH.
Public HTTPS/Cloudflare Access and a fresh Auth0 login are separate browser
checks. Different build timestamps are expected; verify that revision IDs and
release manifests describe the intended release. Quiesce writers for a decisive
comparison; snapshots across three databases are not one global transaction.

System maintenance schedules and notification receipts are environment-specific:
exclude `system_maintenance_windows`, `maintenance_notification_batches` and
`maintenance_notification_deliveries` from cemetery business-data synchronization.
Never copy a TEST announcement or email receipt into another environment.

## Controlled DEV-to-TEST refresh

1. Record exact application revisions, schema status, extension versions, media
   roots and the read-only parity report. Stop if schema/code are incompatible.
   Review target-only changes with their owner; never assume they are disposable.
2. Quiesce writes. Back up **each** database, globals/roles, private configuration
   and media before changing anything. Protect files and verify archive checksums
   and dump readability. Take a cold volume copy before container/database work.
   Check free space and an independent recoverable copy first; see
   [backup retention](backup-retention.md).
3. Produce a reviewed plan for the current business tables (83 at the December 7 refresh) from DEV. Preserve complete
   UUIDs, timestamps, soft-deleted history, JSON numeric values and geometry EWKB.
   Exclude the tables above. Check every referenced user exists in the target;
   stop for explicit identity mapping rather than creating or overwriting users.
   Preserve TEST audit history and append normal sync audit evidence.
4. Restore source and target backups into disposable databases and media roots.
   Rehearse the exact plan there first, including dependency order, natural-key
   collisions, foreign keys, check constraints, rollback and post-apply parity.
   Keep business/audit rules active; any exceptional trigger handling requires a
   separately reviewed plan that restores every trigger and validates constraints
   before commit. Do not run a full DEV restore over live TEST.
5. Apply only the reviewed source/target plan with precondition fingerprints and
   transaction protection. Abort if either side changed since review. Copy media
   by verified content; quarantine target-only files with recovery evidence rather
   than deleting them. Verify a complete second readback and all referenced files.
6. Re-run parity, verify users/access/configuration unchanged, check API health,
   anonymous denial and authenticated workflows. Preserve private evidence and
   recovery copies. Resume writers only after verification. Record the operation
   in the deployment documentation; do not publish raw dumps or account details.

The November 23 sync was rehearsed and verified separately. This procedure does
not authorize periodic destructive refreshes or implement an unattended live-data
replacement command.

## Workflow verification and intentional differences

Verify fresh Auth0 sign-in, reader/power-user/admin permissions with existing
appropriately scoped accounts, photo upload/readback on disposable fixtures, and
online/offline field queue/reconnect behavior. Do not widen real users' access to
make a test pass. Isolated browser/database tests provide regression coverage;
they do not establish fresh sign-in or physical-phone behavior. The user deferred
the physical phone offline observation/photo/reconnect test on November 24, 2026.
Track that check explicitly until performed.

For the pending physical-phone check, use the
[disposable marker and step-by-step runbook](phone-field-workflow-validation.md).
`TEST-PHONE-20261208` and its native initial inspection were intentionally created
only in hosted TEST on December 8. Preserve this temporary fixture during testing
and review it before a DEV-authoritative refresh; no other existing business
records were changed by its preparation. Phone acceptance remains pending.

The [December 7 non-phone verification follow-up](release-status.md#december-7-2026-non-phone-verification-completed)
records built-browser offline/photo recovery, token/API failure injection,
PostgreSQL concurrency, live hosted consumed-token concurrent replay rejection,
live read-only network recovery and desktop performance traces. Its fixture and
live-service boundaries are explicit; the physical-phone check remains deferred.

Use the same identity provider as the existing application-user mapping. A Google
identity and a password identity with the same email have different Auth0
subjects. An authenticated but unmapped identity must remain denied; do not grant
it access or relink users merely to make smoke verification pass.

Environment-specific users, secrets, Auth0 client IDs, ports, media roots,
audit/system history and runtime supervision settings are expected differences.
Historical databases retain their original extensions until separately migrated;
version parity applies to the three active application databases.

Built-browser fixture smoke checks can be repeated without touching live data:

```bash
npx playwright test --config playwright.environment-smoke.config.ts
```

This starts an isolated preview on port 5208, builds into
`.runtime/workflow-smoke/dist`, and directs any unmocked API request to a closed
loopback port. It includes real browser offline/reload/service-worker behavior,
photo upload/readback/retry fixtures and reader restrictions. It does not replace
live Auth0 sessions or the deferred physical-phone test.
