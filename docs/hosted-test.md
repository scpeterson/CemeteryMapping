---
---

# Hosted TEST

The dedicated host is managed separately from local TEST. See
[ADR 0073](adr/0073-private-hosted-test.md).

[PR #900](https://github.com/scpeterson/CemeteryMapping/pull/900) merged the
maintained local runtime/parity tools and verification records as `17046b4`.
That repository merge did not redeploy the application. The
[current release-status summary](release-status.md#december-29-2026-version-060-released-and-verified)
distinguishes merged source, runtime revision and documentation publication.

DEV, local TEST and hosted TEST now run **0.6.0 / `09b69b43`**, Node **26.15.1**,
migration **529**,
with enforced resource CSP and hosted host-only one-day HSTS. Local HTTP omits
HSTS. Access synchronization and verified operational email alerting remain
active on hosted TEST. See the
[December 29 deployment](#december-29-2026-version-060-deployment)
for current application verification, and the earlier
[security verification](#december-14-2026-security-follow-up-deployment-and-isolated-recovery)
for parity, recovery, external monitoring and access-lifecycle results.

The earlier [runtime and capacity verification](#november-24-2026-runtime-consistency-and-hosted-capacity)
records database alignment, managed local runtimes and storage recovery.

The earlier November 23 deployment verified version **0.3.0** at
**`f4debd575c74e9b96dcb2205e60b514077697566`**, built
**`2026-11-23T19:06:14Z`**, with migration **523** applied. See the
[deployment record](#november-23-2026-main-revision-deployment-and-migration-523)
and [local/hosted TEST verification](release-status.md#november-23-2026-local-and-hosted-test-deployment-verified)
for scope and recovery details.

The later November 23 [DEV-authoritative data/media sync](#november-23-2026-dev-authoritative-data-and-media-sync)
verified **22,113 rows across 78 business tables** and **789 media files** equal
across DEV, local TEST and hosted TEST, preserving each target's users and access
settings. That record supersedes the older data-parity observations below.

The subsequent [stale inspection-photo association correction](#november-23-2026-stale-inspection-photo-association-correction)
resolved the sync's known TLC-HS-0573 photo-link exception in all three
environments, preserving history and verifying zero remaining active photo-link
inconsistencies under the checked rules.

The later [G-0001 placement correction](#november-23-2026-g-0001-shared-boundary-placement)
put the marker on the G-1/G-2 shared boundary, **0.3 feet east of the western
junction**, with identical saved positions verified in DEV and both TEST
environments. Grave geometry and existing relationships were preserved.

The earlier November 20 live verification found **`f08cc5987ad4dde6b5bd53153c1b2c1acff045e0`**
([PR #882](https://github.com/scpeterson/CemeteryMapping/pull/882)), version
**0.3.0**, built **`2026-11-19T19:17:22Z`**, with migrations **521/522** applied.
See [the scoped-policy verification record](release-status.md#november-20-2026-scoped-policy-deployment-verified)
for fresh checks, retained rollout evidence and verification limits. This review
did not deploy or migrate live TEST.

The earlier November 17 deployment was **`f28da4e`**
([PR #874](https://github.com/scpeterson/CemeteryMapping/pull/874)), package 0.2.5,
built **`2026-11-17T18:21:57Z`**, including deed map-status refresh. The preceding
[stacked-grave release](https://github.com/scpeterson/CemeteryMapping/pull/873)
applied migration **519**. PostgreSQL remains **18.6**, PostGIS/topology **3.7.0**,
and legacy TIGER **3.6.4**. The extension upgrade was recorded on November 14;
see [that summary](#november-14-2026-assignment-postgis-and-lookup-releases).
These are dated deployment records, not a new live audit performed for this
documentation update. Dated sections below retain their historical scope;
check `/api/health` for the running release.

The [service inventory and backup/recovery diagram](service-architecture.md#backups-and-recovery)
explains the TEST hosting, object storage and recovery dependencies.

The latest recorded backup-service setup and retention cleanup is the
[November 13 encrypted Spaces backup and verified cleanup](#november-13-2026-encrypted-spaces-backup-and-verified-cleanup).

The earlier NHG review update is the
[November 10 remaining NHG reconciliation](#november-10-2026-remaining-nhg-reading-fact-and-observation-reconciliation).

The earlier inspection-data update is the
[November 11 DEV-authoritative latest-inspection reconciliation](#november-11-2026-dev-authoritative-latest-inspection-reconciliation).

The earlier inspection-photo update is the
[November 11 active photo reconciliation](#november-11-2026-active-inspection-photo-reconciliation).

The subsequent [November 11 final read-only comparison](#november-11-2026-final-read-only-inspection-and-photo-comparison)
confirmed the latest inspections and active photo associations match DEV for all
26 monuments in that reconciliation scope.

The later [November 11 remaining inspection and photo reconciliation](#november-11-2026-remaining-inspection-and-photo-reconciliation)
extends that check to all active monuments: **566 latest inspections and 729
active photo associations** matched DEV at that review after local identity normalization.

The latest gravesite correction is the [November 12 Köenig split](#november-12-2026-koenig-gravesite-correction).

The prior data operation is the [November 11 complete business-data reconciliation](#november-11-2026-complete-dev-authoritative-business-data-reconciliation):
**all 30,294 rows in 76 business/reference tables matched DEV exactly at that review**, including
IDs, timestamps and deleted history. TEST authentication, configuration and audit
history remain environment-specific and preserved.

The subsequent [final complete read-only comparison](#november-11-2026-final-complete-read-only-comparison)
confirmed that parity and recorded the remaining documentation, recovery-file and
environment-specific operational differences.

The later [November 11 deployed documentation sync](#november-11-2026-deployed-documentation-sync)
resolved the older deployed runbook/release-status copies without changing the
application release or data.

The [November 11 DEV v0.2.5 runtime update](#november-11-2026-dev-v025-runtime-update)
restarted DEV's older long-running services so both the API and frontend report
the current release. TEST's application release was unchanged.

The latest edge-security change is the
[November 9 Cloudflare burst protection](#november-9-2026-cloudflare-burst-protection)
for the public access-request API.

## December 29, 2026: version 0.6.0 deployment

All three services reported **0.6.0** at
`09b69b43bc853d55edb5eddf7cafb049afd2b8b5`. Each browser badge matched its
API version, commit and build time. See the
[release and CI record](release-status.md#december-29-2026-version-060-released-and-verified).

| Environment | Browser origin                  | Build time (UTC)           |
| ----------- | ------------------------------- | -------------------------- |
| DEV         | `http://127.0.0.1:5173`         | `2026-12-29T18:09:10.359Z` |
| Local TEST  | `http://127.0.0.1:5174`         | `2026-12-29T18:18:06.974Z` |
| Hosted TEST | `https://test.nhcemeteries.org` | `2026-12-29T18:18:20Z`     |

### Signed-in desktop Chrome checks

All three environments passed the following checks without saving any records.

- The workspace loaded **784 results across three cemeteries**. Selecting
  Trinity **G-15** zoomed the map and opened Overview with **Buried here** and
  **Pre-need inscription** labels. The full-size photo of linked marker
  **TLC-HS-0578** loaded.
- **What's new** opened on **0.6.0** dated December 29. Selecting **0.5.0**
  displayed the December 17 notes. Closing and reopening restored **0.6.0**
  and kept G-15 selected.
- **Help** opened the [User Guide](https://help.nhcemeteries.org/user-guide.html)
  in a separate tab. Returning to the application preserved the G-15 Overview.

### Deployment and recovery

The isolated DEV checkout was restored and the managed local services ran on
Node 26.15.1 with unchanged private settings. Use the local origins above.
Auth0 rejected the DEV callback using `localhost` in place of `127.0.0.1`.

The guarded `npm run deploy:test -- --ref v0.6.0` deployment backed up hosted
TEST before switching services. It verified 240 runtime files, preserved
accounts, settings and media, and recorded zero API restarts. Public HTTPS
served the release assets. All three environments passed health checks and
rejected anonymous requests to `/api/me` with HTTP 401.

The previous hosted revision was `c8739182`. The hosted recovery directory is
`/srv/nhcemeteries/backups/20261229T181820Z-09b69b43bc85-28d0127e`.
Schema stayed at 529. An application rollback requires no database restore
and does not undo saved records or queued offline work.

## December 21, 2026: MapLibre GL JS 6.23.0 rollout

[PR #1061](https://github.com/scpeterson/CemeteryMapping/pull/1061) deployed
MapLibre GL JS **6.23.0** at revision `c8739182`. The
[release summary](release-status.md#december-21-2026-maplibre-gl-js-6230-rollout)
compares production bundles and links to the CI results.

| Environment | Build time (UTC)           | Map verification                                                    |
| ----------- | -------------------------- | ------------------------------------------------------------------- |
| DEV         | `2026-12-21T13:35:12.351Z` | Chromium loaded the development worker and rendered a test feature. |
| Local TEST  | `2026-12-21T13:35:20.686Z` | Chromium rendered the same feature with the compiled worker.        |
| Hosted TEST | `2026-12-21T13:41:19Z`     | Signed-in Chrome loaded 784 results across three cemeteries.        |

Both local services reported MapLibre 6.23.0 and retained the selected test
feature after zooming. In hosted TEST, selecting G-001 from the results zoomed
to the grave. Aerial imagery, boundaries, markers and labels rendered. Clicking
G-024 and then G-001 on the map opened the corresponding records. G-001 stayed
selected when switching between Geographic and Diagram views and after opening
and closing its original photograph. No records were edited.

Local checks passed lint, contract checks, production and TEST builds, 985
server and script tests, 60 deployment tests and 24 Chromium map and search
tests. The compiled worker initialized in Chromium, Firefox and WebKit. The
built field page reloaded offline. Two iPhone tests initially reported missing
trace files during concurrent cleanup. All 73 WebKit tests passed when rerun
with a dedicated output directory. Each local checkout passed 64 importer tests.

All three services reported the expected revision and returned HTTP 401 for
anonymous requests to `/api/me`. The four hosted map assets matched local TEST
byte for byte. Hosted TEST verified 237 runtime files and reported zero API
restarts. Private settings, accounts and media were preserved. No schema
changes or data refresh ran.

The previous runtime revision was `63e34a6d`. Local recovery files are in
`db/backups/20261221-maplibre623-32390/`. Hosted recovery files are in
`/srv/nhcemeteries/backups/20261221T134119Z-c87391824617-9d559295`.

## December 19, 2026: Auth0 React 2.32.0 rollout

[PR #1059](https://github.com/scpeterson/CemeteryMapping/pull/1059) deployed the
published Auth0 React and SPA SDKs **2.32.0** with application **0.5.0** and
Node **26.15.1**. The [release summary](release-status.md#december-19-2026-auth0-react-2320-rollout)
records the CI results and production bundle measurements.

| Environment | Build time (UTC)           | Verification        |
| ----------- | -------------------------- | ------------------- |
| DEV         | `2026-12-19T20:04:17.546Z` | Chromium and WebKit |
| Local TEST  | `2026-12-19T20:04:25.427Z` | Chromium and WebKit |
| Hosted TEST | `2026-12-19T20:10:18Z`     | Signed-in Chrome    |

All three health checks matched `63e34a6d` and anonymous requests to `/api/me`
returned HTTP 401. Local browser checks intercepted authorization requests,
verified SDK version and redirect parameters, simulated cancellation and
retried sign-in. They did not submit credentials. In hosted TEST, a hard reload
restored the existing signed-in session. Chrome displayed 784 results, opened
G-001 and loaded its original photograph.

Local validation passed lint, contract checks, 985 server and script tests,
60 deployment tests and seven browser authentication tests. Each local checkout
also passed 64 importer tests. The hosted deployment verified 237 runtime files
and reported zero API restarts. The served authentication asset matched the
deployed file. Private settings, accounts and media were preserved. No schema
changes or data refresh ran.

The previous application revision was `5197e03c`. Local recovery files are in
`db/backups/20261219-auth0-232-8569/`. Hosted recovery files are in
`/srv/nhcemeteries/backups/20261219T201018Z-63e34a6df16e-d3cf4633`.

## December 19, 2026: Playwright 1.66.1 rollout

[PR #1057](https://github.com/scpeterson/CemeteryMapping/pull/1057) upgraded
`@playwright/test`, `playwright` and `playwright-core` to **1.66.1**.
DEV, local TEST and hosted TEST run **0.5.0 / `5197e03c` / Node 26.15.1**.
All 12 applicable PR checks and all 11 applicable
[post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50504773658)
passed. The workflows skipped documentation validation for the code change.

The fixture, WebKit, database browser and runtime benchmark jobs share
`mcr.microsoft.com/playwright:v1.66.1-noble@sha256:6e51ecafc37cbc4a35e851b5610767561f89e7f0de7d2e91032b74a24f854199`.
The consistency test compares the benchmark pin with the CI pins and lockfile.
Post-merge CI reported 435 fixture tests, one built offline test, eight
database browser tests and 73 WebKit tests passing.

A clean installation passed the audit, lint, contract checks, production build,
985 server and script tests and 60 deployment tests. Local WebKit passed 73
tests. The first preview invocation omitted `FIELD_BUILD=1`, so the vault test
tried to load source modules from compiled assets. With the documented flag,
all 64 applicable preview tests passed. The source-only vault test passed
separately on the isolated development server.

| Environment | Build time (UTC)           | Browser verification                       |
| ----------- | -------------------------- | ------------------------------------------ |
| DEV         | `2026-12-19T15:31:51.300Z` | Chromium, Firefox and WebKit launched      |
| Local TEST  | `2026-12-19T15:32:32.053Z` | Chromium, Firefox and WebKit launched      |
| Hosted TEST | `2026-12-19T15:33:15Z`     | Signed-in Chrome through Cloudflare Access |

The local checkouts used Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2.
The hosted build used the same lockfile. The production API image omits
Playwright and its browsers. All three environments passed health, anonymous
identity denial and Sharp checks. Signed-in Chrome showed 784 results, zoomed
to G-001, loaded the original photo and retained the selection after Help
opened in a separate tab. Both local checkouts passed 20 importer tests each.

Private settings, accounts and media were preserved. Hosted TEST verified
237 runtime files and reported zero API restarts. No schema or data refresh ran.
Local recovery copies are in `db/backups/20261219-playwright1661/` and hosted
recovery files in `/srv/nhcemeteries/backups/20261219T153315Z-5197e03c0dbb-94a3c76e`.

## December 19, 2026: npm dependency rollout

[PR #1055](https://github.com/scpeterson/CemeteryMapping/pull/1055) updated
Vite to **8.4.4**, Lucide React to **1.94.0**, typescript-eslint to **8.76.0**
and @types/react to **19.3.4**. DEV, local TEST and hosted TEST run
**0.5.0 / `5a8a01ab` / Node 26.15.1**. All 12 applicable PR checks and 11
applicable [post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50501483985)
passed. Both workflows skipped the documentation job for this package-only change.

The clean install passed npm audit with zero findings, lint, contract checks,
985 server and script tests, 60 deployment tests and the production build.
Adjusted core size was 704.76 KiB gzip against a 707 KiB limit.

| Environment | Build time (UTC)           | Verification                                           |
| ----------- | -------------------------- | ------------------------------------------------------ |
| DEV         | `2026-12-19T15:00:21.884Z` | Verified first with Vite 8.4.4                         |
| Local TEST  | `2026-12-19T15:00:51.315Z` | Rebuilt preview and renewed the existing Auth0 session |
| Hosted TEST | `2026-12-19T15:01:36Z`     | Verified 237 runtime files and 34 served JS/CSS assets |

All environments passed health, anonymous identity denial and Sharp PNG
checks. Both local installations passed 20 importer tests each and retained
their private settings. Signed-in Chrome checks in all three environments
showed 784 results. On hosted TEST, the version menu confirmed `5a8a01ab`.
Selecting G-001 zoomed the map to a 16 ft scale and the original marker photo
(`IMG_6738.jpeg`) opened. Help opened the User Guide in a separate tab.
G-001 remained selected when the guide closed.

The lockfile hash matched across the clean build, both local checkouts and
the hosted API. Hosted TEST built the frontend with Vite 8.4.4. The production
API image omits Vite and typescript-eslint and contains Lucide React and
its React type peer. Public HTTPS returned 200. Account and media preservation
passed, and no hosted container restarted unexpectedly. No schema migration
or data refresh ran.

Local rollback files are under `db/backups/20261219-four-deps/`.
Hosted recovery files are under
`/srv/nhcemeteries/backups/20261219T150136Z-5a8a01ab2bca-bab0e711`.

## December 18, 2026: Node 26.15.1 security patch

[PR #1053](https://github.com/scpeterson/CemeteryMapping/pull/1053) merged as
`099d5484054538f60260dc75f5bdcf93048f5106` after all 13 checks passed.
[Post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50395648282)
passed all 12 jobs after retrying a TLS timeout downloading checksum-pinned
restic. Local verification passed 985 server and script tests, five release
tests and 55 Python deployment tests, including encrypted backup recovery.

| Environment | Build time (UTC)           | Runtime verification                                                        |
| ----------- | -------------------------- | --------------------------------------------------------------------------- |
| DEV         | `2026-12-18T21:59:13.556Z` | Supervisor, API and Vite on 26.15.1                                         |
| Local TEST  | `2026-12-18T22:08:31.703Z` | Supervisor, API and rebuilt preview on 26.15.1                              |
| Hosted TEST | `2026-12-18T22:10:06Z`     | API container on 26.15.1, 237 files verified, zero restarts at verification |

DEV passed before local TEST, then hosted TEST. All three returned healthy
build metadata and HTTP 401 for anonymous identity requests. Signed-in Chrome
showed 784 results, zoomed to G-001, opened the original photo and retained
the record after opening Help in a new tab. Sharp PNG checks passed in each
environment. Both local checkouts passed 20 importer tests each.

Local settings hashes matched. The first hosted attempt stopped before cutover
because a restrictive local umask prevented Liquibase reading the packaged
changelog. Retrying with standard source permissions passed validation while
retaining private staging. The release verified account and media preservation.
Public HTTPS returned 200 on `/request-access`. No schema or data refresh ran.

Local recovery copies are under `db/backups/20261218-node26151/` in the main
checkout. Hosted recovery files are under
`/srv/nhcemeteries/backups/20261218T221006Z-099d54840545-93ef8f39`.
The previous runtime predates the security fix. Limit rollback to emergency
recovery and restore a patched runtime promptly.

## December 18, 2026: PR #1049 merge, publication and final CI verified

[PR #1049](https://github.com/scpeterson/CemeteryMapping/pull/1049) merged at
**12:47:16 p.m. Eastern (17:47:16 UTC)** as
**`afd5b013cefb6c4293c3b9281cca3b7510dd354e`** after all applicable PR checks
passed. This documentation-only PR records PR #1048's merge, publication and
final CI evidence; application tests were correctly skipped in its PR checks.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50353219654)
succeeded. Public HTTPS readback confirmed **HTTP 200**, the new PR #1048 record
and anchor, merge revision, publication/CI evidence links and explicit MFA
deferral on [Hosted TEST](hosted-test.md#december-18-2026-pr-1048-merge-publication-and-final-ci-verified)
and [release status](release-status.md#december-18-2026-pr-1048-merge-publication-and-final-ci-verified).

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50353223014)
ran the full suite and passed **all 12 checks on attempt 1**, with no failed or
pending checks. **Safari/iPhone passed 73 tests in 3.0 minutes without retries
or flaky results.**

This documentation/publication verification did not deploy application code,
refresh data/media or change authentication policies. DEV and both TEST
environments retain the previously verified **0.5.0 / `4de9082a` / Node 26.15.0**
release. The existing inspection parity exception remains open.
**MFA remains deferred.**

## December 18, 2026: PR #1048 merge, publication and final CI verified

[PR #1048](https://github.com/scpeterson/CemeteryMapping/pull/1048) merged at
**12:38:14 p.m. Eastern (17:38:14 UTC)** as
**`d95f18038cf64d4d93900c5635c5315c2e970184`** after all applicable PR checks
passed. This documentation-only PR records PR #1047's merge, publication and
successful final CI; application tests were correctly skipped in its PR checks.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50351554175)
succeeded. Public HTTPS readback confirmed **HTTP 200**, the new PR #1047 record
and anchor, merge revision, publication/CI evidence links and explicit MFA
deferral on [Hosted TEST](hosted-test.md#december-18-2026-pr-1047-merge-publication-and-final-ci-verified)
and [release status](release-status.md#december-18-2026-pr-1047-merge-publication-and-final-ci-verified).

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50351556792)
ran the full suite and passed **all 12 checks on attempt 1**, with no failed or
pending checks. **Safari/iPhone passed 73 tests in 2.8 minutes without retries
or flaky results.**

This documentation/publication verification did not deploy application code,
refresh data/media or change authentication policies. DEV and both TEST
environments retain the previously verified **0.5.0 / `4de9082a` / Node 26.15.0**
release. The existing inspection parity exception remains open.
**MFA remains deferred.**

## December 18, 2026: PR #1047 merge, publication and final CI verified

[PR #1047](https://github.com/scpeterson/CemeteryMapping/pull/1047) merged at
**12:28:09 p.m. Eastern (17:28:09 UTC)** as
**`0516960973bb2facf0b7b46b124c7ef52a903c7f`** after all **12 PR checks** passed.
It corrects the asynchronous request-capture assertion behind PR #1046's
Chromium report-test failure, with deterministic desktop/mobile regression
coverage and the original report-content assertions retained.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50349657867)
succeeded. Public HTTPS readback confirmed **HTTP 200**, the new anchors and
published failure-analysis/regression evidence on
[Hosted TEST](hosted-test.md#december-18-2026-chromium-report-request-synchronization)
and [release status](release-status.md#december-18-2026-chromium-report-test-race-corrected).
The record includes the original race, deterministic reproduction and **20 local
runs with test retries disabled**.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50349659858)
passed **all 12 checks on attempt 1**, with no failed or pending checks.
**Safari/iPhone passed 73 tests in 2.8 minutes without retries or flaky results.**
The previously failing Chromium shard 3 passed **all 101 tests in 4.1 minutes**;
both corrected report scenarios passed at **1280px and 390px**.

This test/documentation correction and publication verification did not deploy
application code, refresh data/media or change authentication policies. DEV and
both TEST environments retain the previously verified **0.5.0 / `4de9082a` /
Node 26.15.0** release. The inspection parity exception remains open.
**MFA remains deferred.**

## December 18, 2026: Chromium report request synchronization

PR #1046's [post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50344399381)
failed its desktop unreadable-inscriptions report test in fixture shard 3. The
immediate assertion read `requests[0]` before the asynchronous route handler
recorded the request. Safari/iPhone independently passed **73 tests in 3.7
minutes without retries or flaky results**; the overall run was not green.

The regression fixture now holds request capture until the Run click completes,
then releases it. This reproduced the original assertion failure at both
**1280px and 390px** without an arbitrary sleep. The corrected assertion polls
for the exact expected report parameters; report results, previous-visit
evidence, filtering, role scope, mobile layout and print checks remain intact.

Under Node **26.15.0**, both widths passed **ten repetitions each: 20 tests in
26.5 seconds, with test retries disabled**. Repository lint passed. The subsequent
[merge and full CI verification](#december-18-2026-pr-1047-merge-publication-and-final-ci-verified)
completed successfully. No application behavior, live
deployment, data/media or authentication policy changes are part of this fix.
**MFA remains deferred.**

## December 18, 2026: PR #1045 merge, publication and final CI verified

[PR #1045](https://github.com/scpeterson/CemeteryMapping/pull/1045) merged at
**11:45:34 a.m. Eastern (16:45:34 UTC)** as
**`417eef8e9b5c5102aedbc4592d214eb1d1bf4c5a`** after all applicable PR checks
passed. This documentation-only PR records the completed Node 26 rollout;
application tests were correctly skipped in its PR checks.

Its exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50341598694)
succeeded. Public HTTPS readback confirmed **HTTP 200** and current Node 26
rollout content on [Hosted TEST](hosted-test.md#december-18-2026-node-26-deployed-to-dev-and-both-test-environments),
[release status](release-status.md#december-18-2026-node-26-deployed-to-dev-and-both-test-environments)
and [environment consistency](environment-consistency.md#current-runtime-deployment-december-18-2026).
Verification included deployment build times, the rollout anchors, final CI
evidence links and explicit MFA deferral.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50341601289)
ran the full suite and passed **all 12 checks on attempt 1**, with no failed or
pending checks. **Safari/iPhone passed 73 tests in 3.7 minutes without retries
or flaky results.**

This publication verification did not redeploy application code, refresh data or
media, or change authentication policies. DEV and both TEST environments remain
on the previously verified **0.5.0 / `4de9082a` / Node 26.15.0** release. The
existing inspection parity exception remains open. **MFA remains deferred.**

## December 18, 2026: Node 26 deployed to DEV and both TEST environments

[PR #1044](https://github.com/scpeterson/CemeteryMapping/pull/1044) merged as
**`4de9082ac5f3953953262b9121e3bd6517970cd2`** after all **13 PR checks** passed,
including runtime measurement/request budgets. The exact-merge
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50338660970)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 3.1
minutes without retries or flaky results**. Deployment waited for that result.

All three environments run **0.5.0 / `4de9082a` / Node 26.15.0**:

| Environment | Build time (UTC)           | Verification                                   |
| ----------- | -------------------------- | ---------------------------------------------- |
| DEV         | `2026-12-18T16:35:47.187Z` | Verified first, before either TEST deployment  |
| Local TEST  | `2026-12-18T16:36:46.711Z` | Rebuilt preview and regenerated launch service |
| Hosted TEST | `2026-12-18T16:36:54Z`     | Candidate verified before API/web cutover      |

Health, expected revision/build metadata, anonymous identity denial and signed-in
Chrome checks passed in all three. Each showed **784 results**, G-015 Overview
burial/pre-need status labels, map imagery, thumbnail and full-size photo. Help
opened `https://help.nhcemeteries.org/user-guide.html` in a separate tab, retaining
the selected record on return. The hosted full-size photo initially showed its
loading state, then completed successfully. No cemetery records were saved.
Local TEST refreshed the existing, previously approved Auth0 application session;
no broader permissions or MFA changes were introduced.

The actual DEV and local TEST API/frontend/supervisor process paths point to
Node **26.15.0**; hosted `node --version` reports **v26.15.0**. Native Sharp PNG
roundtrips passed locally and in the hosted Linux API. Both XLSX importer suites
passed **20 tests** in each deployed local checkout; the full **985-test** unit
suite, including importer compatibility, also passed under Node 26 in Linux CI.
ExcelJS is intentionally an operator/development dependency, absent from the
production-only hosted API image; a direct import probe confirmed that omission,
so no dependency was added to the service solely for the probe. This is not a
claim that production cemetery imports were executed.

Local private configuration hashes matched before/after. Previous source,
release metadata, launch-service files and the known PostgreSQL patch were
retained under ignored `db/backups/20261218-node26/dev` and `test`; Node 24 remains
installed for rollback. Hosted release tooling validated backups, **237 runtime
files**, protected settings, account/media preservation and **zero API restarts**.
Hosted recovery files remain at
`/srv/nhcemeteries/backups/20261218T163654Z-4de9082ac5f3-2e0670f7`.
The database and tunnel remained running during API/web replacement.

PostgreSQL remains **18.7**, with the existing migration baseline (531 recorded
changelog entries, through migration 529). No schema migration, database tag,
data/media refresh or new full parity audit ran. The previously recorded
inspection parity exception remains a separate follow-up. Existing recovery
copies were retained. **MFA remains deferred.**

## December 18, 2026: Node 26 runtime upgrade procedure

The supported runtime is **Node 26.15.1 or a newer 26.x patch**; `.nvmrc`, CI,
benchmark jobs and the digest-pinned hosted API image select **26.15.1**.
Node type definitions and browser preflight checks use the same supported major.
See the [Node.js security advisory](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability).

Require full PR and exact-merge CI before rollout. Deploy DEV first, reinstall
lockfile dependencies under Node 26, rebuild the managed release and restart its
launch service using the Node 26 executable. Verify health, anonymous denial,
signed-in records/maps/photos, Help and import-tool compatibility before local
TEST and hosted TEST. Rebuild local TEST and its launch service under Node 26;
use the maintained hosted release tool to rebuild the pinned API image while
preserving runtime secrets, database volumes, accounts and media.

Retain each previous release and its runtime executable/image for rollback. Restore
its source, lockfile dependencies, release metadata and launch-service executable
(or the previous hosted API image), then repeat health/authentication checks.
No schema migration or data refresh is required. Deployment results must be
recorded after rollout; this procedure alone does not claim completed deployment.
**MFA remains deferred.**

## December 18, 2026: PR #1042 merge, publication and final CI verified

[PR #1042](https://github.com/scpeterson/CemeteryMapping/pull/1042) merged at
**10:46:16 a.m. Eastern (15:46:16 UTC)** as
**`40c11180529222c700a37a694ff3c8fa9ef4b16b`** after all applicable PR checks
passed. The documentation-only PR records PR #1037's merge, publication and
final CI evidence; application tests were correctly skipped in its PR checks.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50330260953)
succeeded. Public HTTPS readback confirmed **HTTP 200**, the new PR #1037 record
and anchor, publication/CI evidence links and explicit MFA deferral on
[Hosted TEST](hosted-test.md#december-18-2026-pr-1037-merge-publication-and-final-ci-verified)
and [release status](release-status.md#december-18-2026-pr-1037-merge-publication-and-final-ci-verified).

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50330262391)
ran the full suite and passed **all 12 checks on attempt 1**, with no failed or
pending checks. **Safari/iPhone passed 73 tests in 2.8 minutes without retries
or flaky results.**

This documentation verification did not deploy application code, promote Node
26, refresh data/media or change authentication policies. The prior deployment
and inspection parity exception remain as recorded. **MFA remains deferred.**

## December 18, 2026: PR #1037 merge, publication and final CI verified

[PR #1037](https://github.com/scpeterson/CemeteryMapping/pull/1037) merged on
**December 17 at 6:53:57 p.m. Eastern (23:53:57 UTC)** as
**`4375c19f55d1069a9decb3fd18e7ab96b7530ce6`**, after all **12 PR checks** passed.
It records the PostgreSQL 18.7 patch across DEV and both TEST environments and
the isolated Node 26 compatibility evaluation. CI also verified the updated
PostgreSQL image-tag and server-version startup assertions.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50187359176)
succeeded. Public HTTPS readback confirmed **HTTP 200** and current PostgreSQL
18.7/Node 26 evaluation content on [Hosted TEST](hosted-test.md),
[release status](release-status.md) and [environment consistency](environment-consistency.md).
The consistency guide retains the recorded **82-of-83-table match** and the
pre-existing inspection exception; this is not a claim of full data parity.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50187361340)
passed **all 12 checks on attempt 1**, with no failed or pending checks.
**Safari/iPhone passed 73 tests in 2.7 minutes without retries or flaky results.**

This merge/publication verification did not redeploy application code, promote
Node 26, refresh data/media or change authentication policies. The recorded
application remains **0.5.0 / `25f4d2a`** with **Node 24.24.0** and patched
**PostgreSQL 18.7** in DEV and both TEST environments. **MFA remains deferred.**

## December 17, 2026: PostgreSQL 18.7 patch and Node 26 compatibility evaluation

Applied PostgreSQL **18.6 → 18.7** to **DEV, local TEST and hosted TEST** using
their existing PostgreSQL 18 volumes. The application remains **0.5.0 /
`25f4d2a`**, with its existing build times and deployed **Node 24.24.0** runtime.
No Liquibase migrations, database release tags, major-version upgrade,
extension-version upgrade or business-data/media refresh ran. **MFA remains
deferred**; authentication policies and credentials were not changed.

### Database image and recovery safeguards

The maintained image is now **cemeterymapping-postgis:18.7-3.7-tiger3.6.4**.
Its final upstream stage is pinned to:

`postgis/postgis:18-3.7@sha256:7ef5be7f9886f2e5d47862ab9beb1f69e773e72d0148efaf77354784ed532142`

The original pinned SQL-only TIGER stage is retained. The running candidate
reports **PostgreSQL 18.7 (Debian 18.7-1.pgdg13+5)**, **PostGIS/topology 3.7.0**
and **TIGER SQL 3.6.4**. The upstream image also advances **GEOS 3.15.0 →
3.15.1**; PROJ remains **9.9.0**. No PostgreSQL 19 image or new live data volume
was introduced.

Before replacement, created host-local custom-format logical dumps of every
non-template database and globals/role recovery files: **2 DEV databases,
7 local TEST databases and 4 hosted TEST databases** (including each default
`postgres` database). Every archive passed `pg_restore --list` and received a
SHA-256 inventory. Retained private container/configuration inventories, original
source settings and PostgreSQL 18.6 recovery images; no old recovery copies or
volumes were pruned. Private artifacts remain in:

- Local: `db/backups/20261217-postgres187/` in the main application checkout.
- Hosted: `/srv/nhcemeteries/maintenance/20261217-postgres187/`.

Recovery directories are mode **0700**, with sensitive dumps/globals and
inventories mode **0600**. Hosted database contents stayed on the hosted server.
The existing verified offsite daily backup was healthy at roughly **20 hours**
old during verification; this operation did not claim a new full offsite readback.
These are full logical archives, not PostgreSQL incremental physical backups.

All **seven local TEST archives** restored successfully into a separate,
network-isolated PostgreSQL 18.7 rehearsal volume with no published ports or live
workers. That rehearsal exercised the candidate before DEV/hosted replacement.
Application writes were paused during the switches. Existing database volume
names, loopback port bindings and environment-specific users/settings were
preserved; APIs/runtimes resumed after verification.

### Index review and preservation results

Reviewed [PostgreSQL 18.7's release notes](https://www.postgresql.org/docs/release/18.7/),
including the index-repair and extension-compatibility caveats. Rebuilt **14
public-schema GIN indexes in each active application database** as a precaution.
The targeted repair selection also covers `gist_trgm_ops` and unconstrained
`bpchar` indexes; neither additional class required repair in these databases.
Final checks found **zero invalid/unready indexes**. Existing index definitions
were retained.

| Environment | Data/preservation verification                                                                                                                       | Application checks                                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| DEV         | Both databases' public-table row hashes, column schema, index definitions and extension versions matched direct before/after fingerprints.           | Health 200, anonymous identity 401; signed-in 784 results, G-15 details/map and photo loaded.                                      |
| Local TEST  | All seven databases' public-table row hashes matched their pre-patch logical archives restored in isolation; active PostGIS/TIGER versions retained. | Health 200, anonymous identity 401; signed-in 784 results and G-15 details/map/photo loaded after existing app consent refresh.    |
| Hosted TEST | All four databases' public-table row hashes, column schema, index definitions and extension versions matched direct before/after fingerprints.       | Health 200, anonymous identity 401; fresh Cloudflare code/application session, 784 results, G-15 map/photo and name search passed. |

Local TEST's initial fingerprint helper had a parsing error and its command batch
continued into container replacement. The original volume and archives were
confirmed intact; subsequent verification used the isolated restore rather than
claiming a completed direct pre-patch metadata snapshot. Fresh restores produced
some equivalent index-expression deparsing differences, and historical rehearsal
extensions installed current defaults. These were isolated-copy metadata
changes, not evidence of changed live rows. DEV and hosted TEST used the corrected
helper and direct before/after comparisons.

All three active databases passed synthetic **GEOS buffer validity** and legacy
**TIGER address parsing** checks after patching. The application release metadata
remained unchanged. No application record save, notification or access-policy
change was part of browser verification.

### Separate pre-existing data-parity finding

The maintained EWKB-normalized business audit compared **83 tables / 22,353
rows** in each environment. **82 tables match DEV exactly**. One
`monument_inspections` row differs in both TEST environments in **inspected_at,
updated_at and manually_edited**. Column hashes isolated those fields without
exporting hosted inspection contents. Per-environment preservation checks show
this difference predates the patch; no automatic reconciliation or overwrite ran.
DEV remains the source of truth for a separately reviewed data refresh. Do not
interpret this patch verification as complete cross-environment data parity or a
new full media-inventory audit.

### Node 26 evaluation, after PostgreSQL verification

Evaluated **Node 26.15.0** in the isolated maintenance checkout and a separate
production-like container. The deployed runtime and source engine requirement
remain on Node 24. A clean install reported the expected **EBADENGINE** warning
because `package.json` requires **>=24.24.0 <25**; no engine override or dependency
version change was committed to suppress it.

- Clean locked dependency installation, ESLint and **985 unit tests** passed.
  The unit suite includes both ExcelJS importers' workbook compatibility checks.
- TypeScript/production build and bundle checks passed; adjusted core was
  **706.69 / 707 KiB**, with thresholds unchanged.
- **21 Chromium header/Help/What's new tests** passed, including responsive,
  new-tab and keyboard behavior. This was not a new full Safari/iPhone run.
- The production-like Linux image used official Node **26.15.0 bookworm-slim**,
  digest **4a5807762790d6e489c993634938788d597859e636be4c5219f4f3690119ba2f**.
  Non-root/read-only API startup, PostgreSQL driver connectivity, native Sharp
  PNG generation, geometry operations and map/search/export HTTP 200 reads
  passed. A restricted-role spatial insert was rolled back and absence verified.
- The candidate shared only the network-isolated restored database's namespace;
  no host ports, live credentials, email or Access synchronization were enabled.
  Authentication-disabled mode was confined to this inaccessible test stack.
  Both evaluation containers were stopped afterward; the private rehearsal
  volume and recovery archives were retained.

**Assessment:** Node 26 is a viable candidate for a separate controlled upgrade,
not yet a supported deployed runtime. Promotion must review the package/lockfile
engine range, Node types, runtime image digest, CI/benchmark/browser-container
Node versions and local launch-service executable, then pass full CI and
signed-in Auth0/Cloudflare/media/importer checks. This evaluation did not migrate
TypeScript 7, enable MFA, or resolve cloudflared's separate Go findings.

## December 17, 2026: PR #1035 merge, publication and final CI verified

[PR #1035](https://github.com/scpeterson/CemeteryMapping/pull/1035) merged at
**11:32:31 a.m. Eastern (16:32:31 UTC)** as
**`ab7b7986adadd07a3dcfef26c6437e4bb6974ebe`**, after all applicable PR checks
passed. It adds the numbered public Help-domain setup procedure, including the
GitHub account Pages TXT verification value, Cloudflare DNS records, protected
CNAME PR, Pages publishing, HTTPS and verification/recovery steps.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50102201943)
succeeded. Public readback verified **HTTP 200**, the
[numbered setup procedure](help-domain.md#numbered-setup-procedure) anchor and
expected content, including **Continue verifying**, the TXT record name and
**DNS only (gray cloud)** routing. The private Operations index/account-runbook
cross-references were subsequently merged in Operations PR #24 after local link
validation and successful public-destination verification. That repository had
no automated PR checks configured; this is not a claim that it ran application CI.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50102205027)
passed **all 12 checks on attempt 1**, with no failed or pending checks.
Safari/iPhone passed **73 tests in 2.7 minutes without retries or flaky results**.

This documentation/publication verification did not change DNS, GitHub Pages
configuration, deployed application code, data or authentication policies. The
last deployed application remains **0.5.0 / `25f4d2a`** in DEV and both TEST
environments; hosted cloudflared remains **2026.12.1** with the previously
recorded upstream Go follow-up. **MFA remains deferred.**

## December 17, 2026: PR #1033 merge, publication and final CI verified

[PR #1033](https://github.com/scpeterson/CemeteryMapping/pull/1033) merged at
**11:13:58 a.m. Eastern (16:13:58 UTC)** as
**`18797aa7c5891d32c48d9d4b29f39fb04f9757d4`**, after all **12 PR checks** passed.
The connector pin and maintenance record are now merged source.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50098110932)
succeeded. Public readback verified **HTTP 200** and expected content on the
[maintenance record](hosted-test.md#december-17-2026-ubuntu-maintenance-and-cloudflared-2026121),
[release-status summary](release-status.md#december-17-2026-hosted-security-maintenance-verified)
and [ADR 0228 follow-up](adr/0228-runtime-and-host-security-maintenance.md#december-17-maintenance-follow-up)
at **help.nhcemeteries.org**. Readback included the Ubuntu maintenance,
cloudflared **2026.12.1**, remaining **Go 1.27.4** findings and MFA deferral.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50098111986)
passed **all 12 checks on attempt 1**, with no failed or pending checks.
Safari/iPhone passed **73 tests in 3.0 minutes without retries or flaky results**.

This publication/CI verification did not redeploy application code, repeat the
host maintenance, change data, or alter authentication policy. The last deployed
application remains **0.5.0 / `25f4d2a`** in DEV and both TEST environments;
hosted TEST's separate connector upgrade remains recorded below. The six
upstream Go advisory exceptions remain open. **MFA remains deferred.**

## December 17, 2026: Ubuntu maintenance and cloudflared 2026.12.1

Authorized host maintenance completed on hosted TEST. The application remains
**0.5.0 / `25f4d2a95e1d62b485125c63d556dc80cb224ae9`**, built
**`2026-12-17T15:30:20Z`**. DEV/local TEST application deployments are unchanged.
**MFA remains deferred**; this operation did not change Access policies,
application users, token permissions or authentication configuration.

### Ubuntu update results

Refreshed Ubuntu 24.04 package metadata and applied all **15 available package
updates**, preserving existing configuration. The security-origin update was
**libgstreamer1.0-0: 1.24.2-1ubuntu0.2 → 1.24.2-1ubuntu0.3**. The other updates
covered the GnuPG package family (**2.4.4-2ubuntu17.6 → 2.4.4-2ubuntu17.7**),
landscape-common (**24.02-0ubuntu5.7 → 26.02.2-0ubuntu1~24.04.1**) and tmux
(**3.4-1ubuntu0.2 → 3.4-1ubuntu0.3**).

Final package-cache checks showed **zero remaining updates**, **no reboot
required**, and **zero failed systemd units**. The running kernel remains
**6.8.0-155-generic**. No major Ubuntu upgrade or package autoremove ran.
Before maintenance, the verified offsite daily backup was about **12.4 hours**
old with no warning/critical condition. It remained healthy afterward at about
**12.5 hours**; this status check did not perform a new full offsite readback.

Private package inventories, apt configuration recovery copies, upgrade logs,
container inventory and original Compose file are retained under:

`/srv/nhcemeteries/maintenance/20261217-security` (directory mode **0700**).

Existing local recovery copies and offsite backups were retained.

### Connector review, upgrade and remaining upstream findings

Reviewed the [18 upstream commits](https://github.com/cloudflare/cloudflared/compare/2026.12.0...2026.12.1)
and the [official Docker update procedure](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/update-cloudflared/).
The [2026.12.1 release](https://github.com/cloudflare/cloudflared/releases/tag/2026.12.1)
updates the QUIC implementation, tunnel bootstrap/CA handling, retry and
cancellation behavior, Distroless runtime images, and `x/crypto`/`x/net`
dependencies. The upstream dependency fix raises `x/net` to **v0.64.0**.
No origin certificate verification was disabled and no new feature flags were
manually enabled.

The official multi-platform image is pinned in Compose and on the host:

`cloudflare/cloudflared:2026.12.1@sha256:f982e967f083fdb1c6da08954f21e839e117c269f914ec84bfb364f944788cc7`

A temporary replica reached **four ready connections** before replacing the
2026.12.0 primary. The replacement primary then reached **four ready
connections**, and the public request-access page returned **HTTP 200**. Only
then was the disposable replica stopped and removed. Primary-only readiness
still reported four connections and the public page remained HTTP 200.
Token-file ownership/mode stayed **65532:65532 / 0400**; metrics remained on
loopback. API/web/database container identities were unchanged. The previous
image and original Compose file remain available for rollback; preserve a ready
replica while recovering a failed primary. Same-host replicas cover connector
replacement, not host failure, and long-lived connections may reconnect.

**Remaining upstream follow-up:** the installed binary reports **Go 1.27.4**.
Upstream's [dependency-fix commit](https://github.com/cloudflare/cloudflared/commit/ecafefe385e764c94cc408ee00be7d94a2d2edca)
retains six standard-library advisory exceptions pending Go **1.27.5**:
**GO-2026-7037, GO-2026-7038, GO-2026-7039, GO-2026-7049, GO-2026-7051 and
GO-2026-7052**. This upgrade does not claim those findings resolved or establish
their exploitability in this deployment. Recheck the next vendor release's Go
build and advisory coverage; do not remove TLS/authentication controls or
substitute an unreviewed custom binary to suppress findings.

### Post-maintenance verification

- Origin **/api/health: HTTP 200**, exact application SHA/build unchanged;
  anonymous **/api/me: HTTP 401**.
- Signed-in Chrome reloaded through hosted TEST and displayed **784 records**.
  G-15 opened with its recorded burial/pre-need statuses, map features and marker
  photo rendered. This reused the existing login; it was not a fresh MFA or
  deactivation/reactivation exercise.
- Public **/request-access: HTTP 200** after temporary-replica removal; no access
  request, invitation or notification was submitted during verification.
- Connector metrics confirmed **2026.12.1**, **Go 1.27.4** and **four connections**.
  No temporary upgrade container remained. Final system/backup checks passed.
- Local deployment regression checks passed: **5 Node tests** and **55 Python
  tests run, with 1 expected skip**. These are local checks, not final PR CI.

No schema migration, business-data/media refresh or new full parity audit ran.
MFA and physical-phone acceptance remain deferred. PR #1033 merged the source
pin and this dated record; publication and final CI evidence are recorded above.

## December 17, 2026: version selector deployed to DEV and both TEST environments

[PR #1031](https://github.com/scpeterson/CemeteryMapping/pull/1031) merged at
**10:13:02 a.m. Eastern (15:13:02 UTC)** as
**`6a05949250f2aeec9032520f62bdca013d1da759`**, after all **12 PR checks** passed
on the corrected head. CI initially caught a release-notes unit test expecting
the old array format; the PR updated it to validate each release's date and
notes. All **985 unit tests** then passed locally and the corrected PR CI passed.
The application version remains **0.5.0**; this deployment advances beyond the
unchanged annotated `v0.5.0` tag at `38eb860e`.

| Environment | Build time (UTC)           | Verification                                                                                                 |
| ----------- | -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| DEV         | `2026-12-17T15:13:13.434Z` | Healthy; exact merge SHA/build; anonymous identity 401; signed-in selector checks passed.                    |
| Local TEST  | `2026-12-17T15:18:32.609Z` | Healthy immutable snapshot; exact merge SHA/build; anonymous identity 401; signed-in selector checks passed. |
| Hosted TEST | `2026-12-17T15:18:31Z`     | Guarded explicit-SHA deployment; final health/integrity and signed-in selector checks passed.                |

### Version-selector verification

Signed-in Chrome checks passed in all three environments. The dialog defaults
to **v0.5.0 - 12/17/2026** and its six notes. The selector offers these releases,
newest first, with dates matching the changelog:

- **v0.5.0 - 12/17/2026**: six current-release notes.
- **v0.4.0 - 12/01/2026**: four deed, ownership, policy and burial/inscription notes.
- **v0.3.0 - 11/18/2026**: illegibility, stacked graves and automatic marker IDs.
- **v0.2.5 - 11/10/2026**: unreadable monument inscription report.

In both TEST environments, each option was selected and its matching notes
verified. Closing and reopening reset the selector to v0.5.0 and restored its
six notes. DEV verification checked the dates/options, historical v0.4.0 and
v0.2.5 notes, and the reopening reset. All three signed-in views showed **784
results**. These checks did not save application records or send notifications.
Seven focused Chromium tests also passed, covering all roles, historical
selection, unknown installed versions, reopening, 320-pixel layout and keyboard
focus/escape behavior.

### Version-selector CI and deployment safeguards

The exact-merge [post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50085377937)
passed **all 12 checks on attempt 1**. Safari/iPhone passed **73 tests in 3.8
minutes without retries or flaky results**. Both TEST deployments waited for
this final success; DEV was deployed after the passing pre-merge checks.

DEV's first launchd bootstrap returned an input/output error; retrying start
succeeded and final health matched the prepared release. Local TEST started
successfully after its snapshot build. Hosted validation, candidate startup,
Auth0/database health, private environment mode **0600**, non-root **node** API,
**237 runtime files**, **zero API restarts**, and account/media preservation
checks passed. The database and tunnel stayed running during API/web replacement.
Hosted recovery material is retained at:

`/srv/nhcemeteries/backups/20261217T151831Z-6a05949250f2-1970e0bd`

No dependency update, schema change, migration or business-data/media refresh
was part of this rollout. Schema **529** remains the required baseline. This is
application deployment/smoke evidence, not a new complete data-parity audit.
Physical-phone offline/photo/reconnect acceptance and deferred MFA work remain
open. The earlier tagged release evidence and links are preserved below.

## December 17, 2026: version 0.5.0 released and deployed to DEV and both TEST environments

[PR #1029](https://github.com/scpeterson/CemeteryMapping/pull/1029) merged at
**9:35:17 a.m. Eastern (14:35:17 UTC)** as
**`38eb860eaf338bb9a393a20405fb1c7657669906`**. After exact-merge CI passed, an
annotated **`v0.5.0`** tag and the published
[GitHub Release](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.5.0)
were created at that commit. The tag, package/lockfile root versions, bundled
What's new notes and all three deployments identify **0.5.0**.

This release names the accumulated Access synchronization, maintenance
notifications, recorded person statuses, Help custom domain, security/importer
fixes and maintainability work. See the
[versioned changelog](https://github.com/scpeterson/CemeteryMapping/blob/v0.5.0/CHANGELOG.md#050--2026-12-17).
Dependencies were unchanged by release preparation. All three targets already had
migration **529**; no migrations, database release tags, data scripts or
business-data/media refreshes ran. The `v0.4.0` source already included 524–526;
527–529 are the schema files added since that tag.

| Environment | Build time (UTC)           | Final verification                                                                                                    |
| ----------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| DEV         | `2026-12-17T14:41:22.111Z` | Healthy; version/SHA/build matched; anonymous identity 401; signed-in release smoke checks passed.                    |
| Local TEST  | `2026-12-17T14:41:21.598Z` | Healthy immutable snapshot; version/SHA/build matched; anonymous identity 401; signed-in release smoke checks passed. |
| Hosted TEST | `2026-12-17T14:41:24Z`     | Explicit `--ref v0.5.0` guarded deployment; final health/version/integrity and signed-in release smoke checks passed. |

### Version 0.5.0 signed-in verification

Signed-in Chrome checks passed everywhere. Each version badge identified
**0.5.0 / `38eb860e`** with the target's build time. Opening the badge showed
**What's new in v0.5.0** with all six installed-release entries. All three
application views showed **784 results**. Selecting **G-15 / record G-015**
loaded its records; Overview showed **People associated with this grave** and
the recorded **Buried here** and **Pre-need inscription** labels.

For each environment, a burial's initially blank Notes field was changed to
**UNSAVED 0.5.0 verification**, followed by the environment's name, without saving.
Help opened **https://help.nhcemeteries.org/user-guide.html** in a separate tab
with the User Guide heading visible. Closing that tab retained the original
application URL, selected G-015 record, People editor and exact unsaved text.
Each temporary note was cleared and the editor canceled; no verification edit
was saved. Local TEST refreshed its existing Auth0 authorization. Hosted TEST's
existing signed-in session loaded the new release without another gateway code.
These are desktop Chrome smoke results; the physical-phone offline/photo/reconnect
acceptance check remains deferred.

### Final release CI and deployment safeguards

The [release PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50076205882)
and separate [runtime/request-budget check](https://github.com/scpeterson/CemeteryMapping/actions/runs/50076205957)
passed **all 13 PR checks**. Local focused Help/What's new coverage passed
**20 Chromium tests**; lint, production build, unchanged bundle budgets, Jekyll,
version/lockfile consistency and documentation validation also passed.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50077406694)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/50077406694/job/154388772271)
reported **73 passed in 3.6 minutes without retries or flaky results**.
The runtime-budget workflow gates applicable PRs and does not automatically run
on pushes to main. Tagging, GitHub Release publication and all deployments waited
for the complete exact-merge CI result. The release-preparation
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50077404790)
also succeeded.

All **16 local configuration fingerprints** were unchanged. Hosted release checks
verified **237 runtime files**, **zero API restarts**, non-root `node` operation,
mode-**0600** runtime settings and account/media preservation. DEV's first launchd
bootstrap returned an input/output error; retry started the service, and final
health/authentication checks passed. Hosted recovery files are retained at
`/srv/nhcemeteries/backups/20261217T144124Z-38eb860eaf33-1f82acad`.

Use the retained environment releases or hosted recovery set for reviewed code/
settings recovery. A Git tag is not a database rollback instruction. This rollout
does not establish a new full data-parity audit, new operational-email delivery
acceptance or completion of deferred MFA/physical-phone work. The earlier dated
operational and recovery evidence retains its scope.

## December 17, 2026: PR #1027 merge, publication and final CI verified

[PR #1027](https://github.com/scpeterson/CemeteryMapping/pull/1027) merged on
**December 16 at 4:51:42 p.m. Eastern (21:51:42 UTC)** as
**`e8307cfa9ed79edf594f7f217a60d4316dfb7f6a`**, after all applicable documentation
PR checks passed. It records the backup failure, abandoned-lock recovery, fresh
offsite verification and preservation of all local recovery copies.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49913874036)
succeeded. Public readback confirmed **HTTP 200** and expected content on all
three updated pages: the
[backup-recovery record](https://help.nhcemeteries.org/backup-retention.html#december-16-2026-stale-lock-failure-and-verified-offsite-recovery),
[deployment summary](https://help.nhcemeteries.org/hosted-test.html#december-16-2026-backup-stale-lock-recovery-verified)
and [release status](https://help.nhcemeteries.org/release-status.html#december-16-2026-verified-offsite-backup-protection-restored).
The published content included **2,785 fully verified source files**, preservation
of **59,250 local recovery files**, and the recorded verification time and limits.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49913877378)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49913877378/job/153834380122)
reported **73 passed in 3.8 minutes without retries or flaky results**.
The full post-merge browser and database suites ran successfully.

This publication did not redeploy the application or perform another backup.
DEV, local TEST and hosted TEST retain **0.4.0 / `1f88d42a`**. The recorded backup
recovery results remain scoped to December 16; this documentation update does not
verify the subsequent unattended backup, recovery-email receipt, a new restore
rehearsal or a new data-parity audit.

## December 16, 2026: backup stale-lock recovery verified

A critical backup-failed/backup-stale alert was traced to one abandoned restic
lock from December 14. Local dumps continued, but verified offsite daily coverage
was about 66 hours old. The lock's recorded process no longer existed, and no
active backup clients were found. After operator approval, the stale lock was
cleared under the deployment lock and a fresh encrypted backup was created in
the existing offsite repository.

Repository integrity, full decrypted hash/size readback and unchanged source
inventory checks passed for **2,785 source files** at **4:47:59 p.m. Eastern
(21:47:59 UTC)**. All **59,250 recorded local recovery files** remained present
with unchanged sizes/inodes; no cleanup or pruning ran. Backup freshness and
success status were updated only after verification. The final probe had no
active conditions, no repository locks remained, and the API stayed healthy.
See the [incident, verification limits and recurrence procedure](backup-retention.md#december-16-2026-stale-lock-failure-and-verified-offsite-recovery).
The application remains **0.4.0 / `1f88d42a`**; no application deployment or data
refresh accompanied this recovery. The next unattended scheduled backup remains
to be checked; no new restore rehearsal or recovery-email receipt is claimed.

## December 16, 2026: PR #1025 merge, publication and final CI verified

[PR #1025](https://github.com/scpeterson/CemeteryMapping/pull/1025) merged at
**4:10:51 p.m. Eastern (21:10:51 UTC)** as
**`89101e719626bfe7dfa510e7887dee821517ca27`**, after all applicable documentation
PR checks passed. It records PR #1024's deployment to DEV and both TEST
environments and signed-in custom-domain Help verification.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49905777291)
succeeded. Public readback confirmed **HTTP 200** and expected updated content on
all five changed pages: the
[deployment record](https://help.nhcemeteries.org/hosted-test.html#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments),
[release status](https://help.nhcemeteries.org/release-status.html#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments),
[environment consistency](https://help.nhcemeteries.org/environment-consistency.html#current-deployment-scope-december-16-2026),
[Help domain guide](https://help.nhcemeteries.org/help-domain.html)
and [ADR 0234](https://help.nhcemeteries.org/adr/0234-application-user-guide-help.html).
The readback found the deployed revision/build identities, final deployment CI
link, completed Help-domain deployment and ADR status.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49905778024)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49905778024/job/153805158847)
reported **73 passed in 3.5 minutes without retries or flaky results**.
The full post-merge browser and database suites ran successfully.

This documentation publication did not redeploy the application. DEV, local TEST
and hosted TEST remain on **0.4.0 / `1f88d42a`**, with the verification and recovery
scope recorded below. No migration, data/media refresh or new full parity audit
was performed. The physical-phone offline/photo/reconnect check remains deferred.

## December 16, 2026: Help custom domain deployed to DEV and both TEST environments

[PR #1024](https://github.com/scpeterson/CemeteryMapping/pull/1024) merged at
**3:59:09 p.m. Eastern (20:59:09 UTC)** as
**`1f88d42a37d1c360e97be209a90aee1e6b07ad55`**, version **0.4.0**.
After the full exact-merge CI passed, this release was deployed to DEV, local TEST
and hosted TEST. It supersedes the PR #1020 application revision below.

| Environment | Build time (UTC)           | Verification                                                                                                            |
| ----------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| DEV         | `2026-12-16T21:04:46.640Z` | Managed runtime healthy; anonymous identity 401; signed-in custom-domain Help and draft preservation passed.            |
| Local TEST  | `2026-12-16T21:04:44.684Z` | Managed immutable snapshot healthy; anonymous identity 401; signed-in custom-domain Help and draft preservation passed. |
| Hosted TEST | `2026-12-16T21:04:46Z`     | Guarded release integrity, Auth0 and health checks passed; signed-in custom-domain Help and draft preservation passed.  |

### Custom-domain Help verification

Signed-in Chrome checks passed in all three environments using **G-15 / record
G-015**. Each version badge showed the merged revision and corresponding build
time. In People and ownership, a burial's initially blank Notes field was changed
to **UNSAVED custom-domain Help verification**, followed by that environment's
name. The compact Help link targeted
**https://help.nhcemeteries.org/user-guide.html**.

Clicking Help opened a separate tab at the custom-domain User Guide, with its
heading visible. Closing that tab returned to the original application URL,
selected G-015 record and People editor with the exact unsaved text intact.
Each temporary note was cleared and the editor canceled; no burial edit was saved.
These were signed-in desktop Chrome checks. Responsive Menu placement, keyboard
activation, opener isolation and draft protection are covered by the automated
header suite; no new physical-phone offline verification is claimed.

Local TEST's existing Auth0 session was refreshed. Hosted TEST required a fresh
Cloudflare one-time code; its existing application session then loaded records.
The first hosted page load coincided with API/web cutover and briefly returned 502. After deployment readiness passed, a reload loaded the correct healthy
release and the full Help/draft check passed. DEV's first launchd bootstrap
returned an input/output error; retry started the managed service successfully,
and final health/authentication checks passed.

### Final CI, registry fix and release safeguards

The [final PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49902239107)
passed all **12 checks on attempt 1** after fixing inherited runner registry
credentials. The shared database action uses a private job-scoped Docker client
configuration for public-image pulls, preserving the original config and plugin
paths. The runner diagnostic confirmed inherited credentials/helper settings;
isolated pulls and all database/startup/browser checks then passed. See the
[CI configuration procedure](rebuild.md#ci-validation-paths).

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49903398151)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49903398151/job/153796568183)
reported **73 passed in 3.8 minutes without retries or flaky results**.
All three application deployments waited for this complete result.

All **16 recorded local configuration fingerprints** remained unchanged. Hosted
release validation checked **237 runtime files**, **zero API restarts**, non-root
`node` operation, mode-**0600** runtime settings and account/media preservation.
Final health checks confirmed the same revision in all three environments.
Recovery files are retained at
`/srv/nhcemeteries/backups/20261216T210446Z-1f88d42a37d1-57fa40ba`.
No migration or business-data/media refresh ran, and this rollout does not claim
a new full parity audit. The physical-phone offline/photo/reconnect check remains
deferred. See [Help domain configuration and recovery](help-domain.md) for DNS,
HTTPS, old-link checks and rollback guidance.

## December 15, 2026: PR #1021 merge, publication and final CI verified

[PR #1021](https://github.com/scpeterson/CemeteryMapping/pull/1021) merged at
**12:22:27 p.m. Eastern (17:22:27 UTC)** as
**`6da3fe80c9b8efafc2b49d6afbbf70e8cca98e92`**, after all applicable documentation
PR checks passed. It records PR #1020's deployment and Help verification.

The exact-merge [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49601483286)
succeeded. Public readback confirmed **HTTP 200** and the expected updated content
on all four changed pages: the
[compact Help deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-15-2026-compact-help-deployed-to-dev-and-both-test-environments),
[release status](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-15-2026-compact-help-deployed-to-dev-and-both-test-environments),
[environment consistency](https://scpeterson.github.io/CemeteryMapping/environment-consistency.html#current-deployment-scope-december-15-2026)
and [ADR 0234](https://scpeterson.github.io/CemeteryMapping/adr/0234-application-user-guide-help.html#compact-placement-update--december-15-2026).
The deployment section anchor, build identities, PR #1020 CI evidence and completed
compact-placement status were present.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49601484916)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49601484916/job/152745833629)
reported **73 passed in 3.9 minutes without retries or flaky results**.
This was the full post-merge suite; browser tests were not skipped.

This documentation publication did not redeploy the application. DEV, local TEST
and hosted TEST remain on **0.4.0 / `1e0b753e`**, with the Help deployment and
verification scope recorded below. No migration, data/media refresh or new full
parity audit was performed. The physical-phone offline/photo/reconnect check
remains deferred.

## December 15, 2026: compact Help deployed to DEV and both TEST environments

[PR #1020](https://github.com/scpeterson/CemeteryMapping/pull/1020) merged at
**12:08:09 p.m. Eastern (17:08:09 UTC)** as
**`1e0b753e7c255c404b7c33d9d0ebb2c515d0d221`**, version **0.4.0**.
DEV, local TEST and hosted TEST all run this revision. This supersedes the
initial PR #1016 Help deployment below; its historical evidence and links remain
available.

| Environment | Build time (UTC)           | Deployment verification                                                                                                          |
| ----------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| DEV         | `2026-12-15T17:08:33.018Z` | Managed runtime healthy; anonymous identity 401; signed-in desktop, narrow Menu and draft-preservation checks passed.            |
| Local TEST  | `2026-12-15T17:08:35.390Z` | Managed immutable snapshot healthy; anonymous identity 401; signed-in desktop, narrow Menu and draft-preservation checks passed. |
| Hosted TEST | `2026-12-15T17:13:20Z`     | Guarded deployment passed; signed-in desktop, narrow Menu and draft-preservation checks passed.                                  |

### Compact Help layout and new-tab verification

Signed-in Chrome verification passed in each environment. On desktop, the compact
**? Help** link appeared beside **Sign out**, outside the main application action
row. The primary actions, including Admin, fit on one row at the checked desktop
width. Browser zoom to 250% exercised the narrow CSS layout: Help appeared inside
the expanded **Menu**, with no duplicate Help beside Sign out. Normal zoom was
restored after verification. This was responsive desktop-browser verification,
not a physical-phone test.

Both desktop and Menu Help links opened the published
[User Guide](https://scpeterson.github.io/CemeteryMapping/user-guide.html) in a
separate tab. The guide heading and updated placement instructions loaded.
Returning retained the original environment URL and selected gravesite
**G-15 / record G-015**. In each environment, a burial's initially blank Notes
field was changed to an environment-labeled **UNSAVED Help verification** draft.
The exact temporary text remained after opening and closing the desktop Help
tab. Each draft was then cleared and canceled; no burial edit was saved.

Before merge, focused header coverage passed **14 Chromium** and **28
Safari/iPhone** tests. It covers widths from **320–1920px**, one visible Help
link, account/Menu placement, non-overlap, the wide action row, keyboard new-tab
activation, opener isolation, read-only access, retained drafts, no save request
and continued unsaved-change protection. Lint and the production build passed
with unchanged bundle budgets.

### PR #1020 final CI and deployment safeguards

The [PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49596665903)
passed all **12 checks** before merge. The exact-merge
[final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49598406176)
passed **all 12 checks on attempt 1**, with no failed or pending jobs. Its
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49598406176/job/152734776649)
reported **73 passed in 3.9 minutes without retries or flaky results**.
DEV and local TEST were activated after merge and successful PR checks; hosted
TEST waited for the complete exact-merge CI result.

The hosted guarded release verified **237 runtime files**, observed **zero API
restarts**, and passed account/media preservation checks. The API runs as the
non-root `node` user, and the private runtime environment file remains mode
**0600**. Recovery files are retained at
`/srv/nhcemeteries/backups/20261215T171320Z-1e0b753e7c25-fcac74e2`.
Final health checks confirmed the same merged revision in all three environments.
No schema migration or business-data/media refresh ran; this deployment does not
claim a new full data-parity audit. The deferred physical-phone offline, photo
and reconnect check remains outstanding.

## December 15, 2026: Help deployed to DEV and both TEST environments

[PR #1016](https://github.com/scpeterson/CemeteryMapping/pull/1016) merged at
**11:03:14 a.m. Eastern (16:03:14 UTC)** as
**`fdd066ab424de644f06d42681a5f93da896a02cc`**, version **0.4.0**.
The same release was deployed to DEV, local TEST and hosted TEST. This supersedes
the application revision in the December 14 Overview deployment record.

| Environment | Build time (UTC)           | Verification                                                                                                   |
| ----------- | -------------------------- | -------------------------------------------------------------------------------------------------------------- |
| DEV         | `2026-12-15T16:04:11.481Z` | Managed runtime healthy; anonymous identity 401; signed-in Help and draft preservation passed.                 |
| Local TEST  | `2026-12-15T16:08:39.491Z` | Managed immutable TEST snapshot healthy; anonymous identity 401; signed-in Help and draft preservation passed. |
| Hosted TEST | `2026-12-15T16:08:38Z`     | Guarded release health/Auth0 checks passed; signed-in Help and draft preservation passed.                      |

### Help verification

Signed-in Chrome checks passed in all three environments using gravesite
**G-15 / record G-015**. The version badge showed the deployed revision and build
time. In **People and ownership**, a burial's initially blank Notes field was
changed to **UNSAVED Help verification - do not save**, without clicking Save.

Clicking **Help** opened the published
[User Guide](https://scpeterson.github.io/CemeteryMapping/user-guide.html) in a
separate tab. The guide heading and instructions appeared. Closing that tab
returned to the original environment URL, the same selected record and editing
tab, with the exact temporary note still present. Each temporary note was then
cleared and the editor canceled; no verification edit was saved. These were
signed-in desktop Chrome checks, not a new physical-phone offline verification.

The PR's focused automated checks also passed **23 Chromium header/draft tests**
and **8 Safari/iPhone Help tests**, including keyboard activation, no opener,
no save request, continued draft protection, read-only visibility and narrow/
desktop layouts. The production build and bundle budget passed.

### Final CI and deployment safeguards

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49584064011)
passed **all 12 jobs on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49584064011/job/152683243617)
reported **69 passed in 3.8 minutes without retries or flaky results**. DEV
was deployed after merge and successful PR checks; both TEST deployments waited
for the complete exact-merge CI result.

The hosted guarded release verified **237 runtime files**, observed **zero API
restarts**, and passed account/media preservation checks. The API continues to
run as the non-root `node` user; the runtime environment file remains mode
**0600**. Recovery files are retained at
`/srv/nhcemeteries/backups/20261215T160838Z-fdd066ab424d-c2de81e7`.
All **17 recorded local private-configuration fingerprints** matched after
deployment. Both local runtimes retained Auth0 protection.

No schema migration, business-data refresh or media replacement ran. The three
environments share the application revision; this verification does not establish
a new complete business-data/media parity audit. Existing security, synchronization
and alert settings were retained. See [ADR 0234](adr/0234-application-user-guide-help.md)
for Help behavior and [environment consistency](environment-consistency.md) for
runtime/data boundaries.

### PR #1018 merge, publication and final CI

[PR #1018](https://github.com/scpeterson/CemeteryMapping/pull/1018) merged on
December 15, 2026 at **11:36:56 a.m. Eastern (16:36:56 UTC)** as
**`af2e11f17b3dfa31ed685d5db9e591fc395b47fc`**. It fixes a gallery-test layout
race: lazy inspection content could move the gallery button during Safari's
click, preventing the gallery from opening. Tests now wait for the inspection
section's committed layout, assert the gallery dialog opened, and cover delayed
inspection loading for stored and generated thumbnails. Timeouts and retry
settings were not increased; application behavior and thumbnail generation are
unchanged.

The exact-merge [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/49591521891)
succeeded. Publication verification returned **HTTP 200** for the
[published ADR 0181 investigation](https://scpeterson.github.io/CemeteryMapping/adr/0181-parallel-ci.html#safari-gallery-readiness--december-15-2026)
and confirmed its section anchor, gallery-readiness explanation, controlled
42-pixel displacement reproduction, and stored/generated delayed-loading coverage.
A follow-up readback reconfirmed the same content.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49591524455)
passed **all 12 jobs on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49591524455/job/152710060098)
reported **73 passed in 2.8 minutes without retries or flaky results**. PR checks
also passed all 12 jobs, with **73 Safari/iPhone tests passed in 3.3 minutes
without retries**. Local validation passed **80 isolated Safari/iPhone stress
cases without retries** and **six Chromium gallery/orientation checks**.

This resolves the failure seen in
[PR #1017's post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49587189993),
which remains a failed run with **68 passed and one failed** in Safari/iPhone;
it was not rerun or relabeled as successful. The successful PR #1018 run is a
separate exact-commit verification of the fix.

PR #1018 changed test synchronization and its investigation documentation. It did
not redeploy DEV or either TEST environment, run migrations or refresh business
data/media. The application deployment remains **0.4.0 / `fdd066ab`**, as recorded
above; the later source merge and documentation publication are separate facts.

## December 14, 2026: recorded person status in Overview deployed

[PR #1005](https://github.com/scpeterson/CemeteryMapping/pull/1005) merged at
**3:14:25 p.m. Eastern (20:14:25 UTC)** as
**`e57ae7304006d27e638b68dd2017a7b51b016a6b`**, version **0.4.0**.
DEV and both TEST environments now run this revision. This supersedes the
application revision in the earlier security deployment record; its security
settings remain in effect.

| Environment | Build time (UTC)           | Verification                                                                     |
| ----------- | -------------------------- | -------------------------------------------------------------------------------- |
| DEV         | `2026-12-14T20:14:38.973Z` | Managed runtime healthy; anonymous identity 401; signed-in G-15 Overview passed. |
| Local TEST  | `2026-12-14T20:19:50.403Z` | Managed runtime healthy; anonymous identity 401; signed-in G-15 Overview passed. |
| Hosted TEST | `2026-12-14T20:19:59Z`     | Guarded release health/Auth0 checks passed; signed-in G-15 Overview passed.      |

The Overview heading is now **People associated with this grave**. In each
signed-in environment, G-15 (record G-015) displayed Lynnette as **Buried here**
and Arshad as **Pre-need inscription**, retaining their recorded dates. Labels
use the recorded burial/inscription classification, not the presence or absence
of a death date. Memorial-only entries retain their classification label and
missing classifications are explicitly unrecorded. The lightweight marker
Overview response also carries classification; a read-only live DEV query
verified the interred and pre-need values for TLC-HS-0578.

Local validation passed lint, TEST build, four repository tests, ten Overview
browser tests, a focused linked-marker classification check and the real
PostgreSQL integration test using temporary tables and rollback. Coverage
explicitly verifies that an interred entry without a death date and a pre-need
entry with a death date retain their recorded classifications. The initial PR
CI identified a missing classification column in the integration fixture; the
fixture was corrected and all applicable final-head checks passed before merge.

The exact-merge [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49382314159)
passed on **attempt 1**: **10 applicable jobs succeeded**, with documentation
validation correctly skipped for this application-only change. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49382314159/job/151984139962)
reported **61 passed in 2.4 minutes without retries or flaky results**. Both TEST
deployments waited for this final CI success; DEV was deployed after merge and
passing PR checks.

The hosted rollout verified **234 runtime files**, observed **zero API restarts**,
and passed account/media preservation checks. Recovery material is retained at
`/srv/nhcemeteries/backups/20261214T201959Z-e57ae7304006-9e9dd31a`.
Environment-specific private settings and accounts were preserved. No schema
migration, business-data synchronization or media replacement ran. The three
environments share the application revision; this deployment verification does
not claim a new full business-data/media parity audit.

### PR #1006 merge, publication and final CI

[PR #1006](https://github.com/scpeterson/CemeteryMapping/pull/1006) merged on
December 14, 2026 at **3:25:45 p.m. Eastern (20:25:45 UTC)** as
**`77e6eda18fcf3b4f6d69c828df7baacb78ce2d2f`**. This documentation-only merge
records PR #1005's deployment to DEV and both TEST environments; it did not
redeploy the application or change data or monitoring settings.

The exact-merge [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/49384638559)
succeeded. Publication verification confirmed the
[published deployment section](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-14-2026-recorded-person-status-in-overview-deployed)
was accessible, with its section anchor, all three environment build times,
updated Overview heading and final CI link present. A December 15 readback
reconfirmed the same published content.

The exact-merge [final post-merge CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/49384642012)
passed **all 11 jobs on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49384642012/job/151992376863)
reported **61 passed in 3.1 minutes without retries or flaky results**. The last
database-backed browser job spent extra time installing Chromium operating-system
dependencies, then completed successfully; no workflow rerun was needed. These
are full post-merge results; browser and database jobs were skipped as expected
in PR #1006's documentation-only checks.

## December 14, 2026: security follow-up deployment and isolated recovery

[PR #1000](https://github.com/scpeterson/CemeteryMapping/pull/1000) merged as
**`e3be2c130242bfad7c4ca45ebffa05ad5f2a9fb7`**. DEV, local TEST and hosted TEST
run this release with migration 529. Resource CSP is now enforced; hosted HSTS
is host-only `max-age=86400`, without includeSubDomains/preload. Local HTTP omits
HSTS. Actual public HTTP checks returned 200 with enforced resource CSP and no
report-only header. Auth0, Turnstile, map providers, same-origin/blob previews
and workers retain explicit allowances; production scripts have no unsafe-inline
or unsafe-eval permission. MFA configuration is unchanged and remains deferred.

| Environment | Build time (UTC)           |
| ----------- | -------------------------- |
| DEV         | `2026-12-14T14:55:00.729Z` |
| Local TEST  | `2026-12-14T14:54:19.764Z` |
| Hosted TEST | `2026-12-14T15:00:26Z`     |

The guarded hosted rollout verified all 234 runtime files, preserved accounts,
configuration and media, made no schema changes and observed zero API restarts.
Recovery material is retained under
`/srv/nhcemeteries/backups/20261214T150026Z-e3be2c130242-e08e7c01`.
Final parity passed for source/dependencies, schema, 83 business tables /
22,353 rows and 815 media files / 7,667,135,832 bytes. DEV remains authoritative;
accounts, credentials and operational history remain environment-specific.

All 11 PR checks and all 11
[post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/49314560519)
passed on attempt 1. Safari/iPhone reported **61 passed without retries**.
Actual nginx public/protected/error checks, blocked-script enforcement,
same-origin preview/framing checks, and the built offline-shell check passed.
The [Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/49314558276)
succeeded; security and alert guide readbacks returned HTTP 200 and included
PR #1000's content.

### Backup and isolated replacement-stack rehearsal

The normal December 14 daily backup completed at 03:38 UTC with exit code zero
and matching offsite verification. The on-host monitor reported no conditions.
This closes the pending normal-schedule outcome-file verification.

The latest encrypted daily snapshot was selected explicitly (03:30 UTC,
December 14). Its application/settings, database dump and roles were recovered
privately with the operator's explicit approval. Repository credentials stayed
on the server. All 83 restored business-table fingerprints and 22,353 rows matched
hosted TEST. A separate server-side `restic restore --verify` recovered the
complete media tree; all 815 recovered SHA-256/size entries matched existing
local media. Private APFS copies reconstructed the Mac rehearsal media and were
rehashed in full against the recovered inventory. A redundant partial direct
media stream was stopped after this verification; it was not counted as a
completed download.

A fresh compatible database and API image built from recovered source ran on an
internal-only Docker network with no published ports or live tunnel. The Auth0
phase returned health 200 and anonymous identity/map 401. A separate disposable
internal-only smoke phase served map/search data and a recovered photo whose
SHA-256 matched the restored file. Email and Access synchronization were disabled
in the recovery stack. Temporary containers/network were removed; private
recovered files and reports remain in the operator's protected evidence directory.

This establishes isolated application/database/settings/media recovery. The
additional private Linux host rehearsal below also verifies replacement-host
boot and service recovery. Neither rehearsal establishes provider Droplet-image
restoration, public tunnel/DNS cutover, independent password-vault retrieval or
successor access. Those limits must remain explicit in a disaster-recovery decision.

### Actual disposable replacement-host rehearsal

The operator approved one temporary DigitalOcean NYC1 Ubuntu 24.04 host with
2 vCPUs, 4 GB RAM and 80 GB disk, capped at $1 total. SSH was restricted to the
operator Mac and controlled source host. Application, API and database listeners
were loopback-only. No Cloudflare API/tunnel credentials, live tunnel, outbound
mail/sync workers or paid backup add-ons were installed. Fresh database credentials
and a separate least-privilege API role were used.

The host restored the selected snapshot's application version `8a55916`, database
and media. All 83 business-table fingerprints / 22,353 rows and all 815 media
SHA-256 values / 7,667,135,832 bytes matched before and after reboot. The recovered
runtime used Node 24.24.0 as UID 1000 and loaded 784 graves and 569 markers; a
restored photo was readable by that same runtime user.

The rehearsal identified two permission-normalization requirements when moving
private Mac artifacts to Linux: public frontend directories/files need 0755/0644
for nginx, and the restored media mount must map to API UID/GID 1000 with
0750 directories / 0640 files. Apply these only to the public artifact and media
mount, never blanket-chmod private settings or backups. Configuration files
remained 0600 and the enclosing private recovery directory 0700.

A real reboot changed the host boot ID and all three services recovered
automatically in about 25 seconds using `unless-stopped`. Frontend and health
returned 200; anonymous identity and cemetery-map access returned 401. The firewall
remained active, application ports remained loopback-only and no systemd units
were failed. No live service, Access/MFA policy, business row or original backup
was changed. Private evidence and the recovered Mac copy were retained; the
source-host staging copy and task-scoped transfer key were removed. The temporary
Droplet was destroyed on December 14; DigitalOcean inventory confirmed its absence
and retained the original live TEST host. Estimated usage was about $0.13, below
the approved $1 cap; this is an estimate, not a verified invoice amount.

### External monitoring, access lifecycle and credential maintenance

One included DigitalOcean HTTPS Uptime check monitors the existing public
`/request-access` page every 60 seconds from **USA East and USA West only**.
All four original regions were up at initial verification. On December 18,
2026, we removed Europe and Asia East to focus alerts on US availability.
DigitalOcean confirmed both US regions were up after the change. The
60-second interval, 10-second timeout and five-minute alert threshold
remained unchanged.

The operator verified the administrator, backup and retained owner security
contacts, leaving billing unchanged. The operational rule uses probe success
below 1 for five minutes, with four-hour unresolved reminders. A labelled
synthetic condition (success above 0) fired while the site stayed up; the normal
threshold and rule name were then restored. The saved email channel contains
both verified operational recipients. Delivery to the backup address was confirmed for the first synthetic event.
The primary-only retry also fired, and the operator confirmed Gmail receipt.
Its forced condition was stopped and its temporary rule and channel were deleted
with explicit approval, preserving normal monitoring. These confirmations cover
both destinations across the bounded tests; they do not assert that the original
single combined event reached both inboxes. Check/alert configuration
alone is not proof of delivery to both inboxes. A final joint test used the retained
two-recipient channel; the operator reported that neither inbox received that
final event or recovery message. Readback confirmed both addresses remain in the
saved channel, but same-event delivery to both recipients is not verified and
was still a follow-up at that point. The [subsequent combined-alert investigation](#december-14-combined-digitalocean-alert-investigation) below closes both-inbox acceptance with a fresh firing event. After restoring the normal rule, DigitalOcean showed no
active alerts.

The controlled ordinary user completed fresh gateway/application login before
deactivation. Saving inactive removed the email from the managed group; the
application denied identity and cemetery data, and Cloudflare's policy tester
explicitly marked the identity blocked. A fresh OTP attempt produced no email,
as the operator confirmed. Cloudflare intentionally shows the generic sent-code
message for blocked users; it is not evidence that a code was issued. Reactivation
restored the original role, identity and cemetery membership and synchronization
caught up. Fresh post-reactivation gateway and application login passed at the enforced
release, showing the expected 772 cemetery-scoped records. Map imagery and the
retained one-page deed PDF rendered. The real public Turnstile widget loaded and
reported Success without an agent challenge click or access-request submission.
No other account, role or Access/MFA policy changed. Group removal is not a
claim of revoking an already-issued Access cookie: immediate record protection
was verified at application authorization, and fresh gateway admission was
verified separately.

Both API tokens were verified active. Access synchronization expires March 10,
2027 at 11:59 p.m. Eastern; Email Sending expires March 11 at 11:59 p.m. Eastern.
A device-local Codex reminder is active for March 3 at 9 a.m. Eastern. Preserve
least-privilege permissions and approved IP restrictions, update all protected
consumers and the approved vault, then verify sync and both email workflows
before revoking the prior token. No immediate token rotation was needed.

### December 14 combined DigitalOcean alert investigation

The earlier final combined test had no confirmed firing instance or inbox receipt.
Investigation confirmed the saved rule was enabled, targeted the correct Uptime
check and shared channel, and the actual probe-success series remained at 1.
A repeat synthetic `probe_success > 0` test initially showed no active instance;
a delayed instance then appeared under the subsequently restored rule name and
`< 1` threshold, still carrying the earlier trigger value 1. Rule edits and their
successful readback therefore did not establish that alert evaluation or incident
recovery had completed. The available UI evidence cannot conclusively reconstruct
the provider's internal evaluation/notification history for the original missing
message; it does not establish a Gmail or Comcast filtering problem.

The corrective verification used a fresh uniquely labeled rule,
`TEST ONLY - fresh combined delivery 20261214`
(`767a685a-a660-4a13-8315-b1cf7b6d4e3b`), for the same Uptime check,
`do.uptime.probe_success > 0` over one minute, and the unchanged shared
administrator-and-backup channel. DigitalOcean showed its own active instance
with trigger value 1 and threshold `> 0`. The operator explicitly confirmed the
**same labeled alert arrived in both inboxes**. No contact, credential or mail
filter change was required. This closes shared-channel delivery acceptance;
the original message's exact internal non-delivery cause remains unproven.

The temporary rule was disabled, then permanently deleted with explicit operator
approval. Provider readback confirmed only the normal retained rule remained:
`CemeteryMapping TEST unavailable for 5 minutes`, probe success `< 1` over five
minutes, four-hour unresolved reminders, the original check and shared channel.
Final **All Alerts → Active** readback showed **No active alerts**. The site stayed
available throughout. Use a unique bounded test, wait for its actual firing
instance, confirm both inboxes, then verify both normal configuration and cleared
incident state; do not treat a save or an empty early alert list as delivery or
recovery evidence.

### PR #1002 merge, publication and final CI

[PR #1002](https://github.com/scpeterson/CemeteryMapping/pull/1002) merged on
December 14, 2026 at **2:24:57 p.m. Eastern (19:24:57 UTC)** as
**`ebc22359f238b86150c1a174c57fd163eb28028c`**. This documentation-only merge
records the combined-alert investigation and acceptance procedure; it did not
redeploy the application or change data or monitoring settings.

The exact-merge [final CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/49372250296)
completed successfully: **all 11 jobs passed on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49372250296/job/151948071924)
reported **61 passed in 2.3 minutes, without retries or flaky results**. Browser
jobs were skipped as expected in the documentation-only PR checks and ran in the
full post-merge CI suite; these results describe that final suite.

The exact-merge [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/49372247975)
also succeeded. Publication readback verified successful HTTP responses from
both the [deployment investigation section](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-14-combined-digitalocean-alert-investigation)
and the [operational acceptance procedure](https://scpeterson.github.io/CemeteryMapping/operational-alerts.html#independent-digitalocean-outage-alert-acceptance).
The published content includes the same-event receipt confirmation for both
inboxes, temporary-rule cleanup and normal-monitoring restoration. The target
section anchor and guide cross-link were present and accessible.

### PR #1003 merge, publication and final CI

[PR #1003](https://github.com/scpeterson/CemeteryMapping/pull/1003) merged on
December 14, 2026 at **2:34:48 p.m. Eastern (19:34:48 UTC)** as
**`f6f35fbb795182ea61df1aabd3800ac7f9481f67`**. This documentation-only merge
records PR #1002's merge, publication verification and final CI results. It did
not redeploy the application or change business data or monitoring settings.

The exact-merge [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/49374261439)
succeeded. Publication readback returned HTTP 200 for the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#pr-1002-merge-publication-and-final-ci),
verified its section anchor, merge commit and CI link, and confirmed the published
Safari/iPhone result text. The documentation was accessible with the added content.

The exact-merge [final post-merge CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/49374264373)
passed **all 11 jobs on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/49374264373/job/151955297706)
reported **61 passed in 2.3 minutes, without retries or flaky results**. The
longer overall run came from slow Ubuntu package-mirror downloads while fixture
shard 3 installed Chromium operating-system dependencies. Installation eventually
completed, its tests and cleanup passed, and the aggregate check succeeded;
no workflow rerun was needed. These are full post-merge CI results; browser and
database jobs were skipped as expected in the documentation-only PR checks.

## December 12, 2026: DEV package refresh deployment

Deploy [PR #994](https://github.com/scpeterson/CemeteryMapping/pull/994) merge
**`ec6494c07e482a7c1f6ef67802b0eae869258721`** to DEV only. Runtime version is
**0.4.0**, built **2026-12-12T14:25:56.413Z (9:25:56 AM EST)** with Node 24.24.0.
The DEV build and lockfile dependency installation passed. The API and frontend
run under the managed LaunchAgent at their existing ports, **3001 / 5173**.

Because the previous checkout shared dependencies with local TEST, DEV now uses
its own checkout at `$HOME/.codex/worktrees/deploy-dev-ec6494/CemeteryMapping`.
Preserve this directory while its LaunchAgent is installed. Run DEV
`local:runtime` commands there; the old checkout's DEV agent is stopped.
The original checkout's ignored `.runtime/dev/active-deployment.json` points to
the active checkout and private verification report. Preserve DEV's original
Auth0 profile, frontend configuration and database override; the existing media
directory is linked rather than copied. See the
[operating and rollback procedure](environment-consistency.md#isolated-dev-checkout-december-12-2026).

Verification at **14:26:58 UTC (9:26:58 AM EST)** confirmed:

- Health is **ok**, environment **DEV**, database **cemetery_mapping_dev**;
  commit and build time match the prepared release. Anonymous `/api/me` returns **401**.
- Signed-in Chrome displays the expected release, **3 cemeteries / 784 results**.
  Selecting G-1 zooms the rendered map and loads record/ownership details.
  Its primary photo opens successfully at original size and closes normally.
- Local TEST health remains **ok** with its original commit and build time;
  its processes were not restarted. Hosted TEST was not redeployed.
- No schema migration, business-data synchronization or media replacement ran.
  This is a DEV deployment verification, not a new three-environment parity audit.

PR #994's [post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48984721920)
passed **all 11 jobs on attempt 1**. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48984721920/job/150665517217)
verified Playwright **1.66.0 / Node 24.24.0**, then passed **55 tests (30 Safari /
25 iPhone)** in **3.0 minutes**, without test retries, flaky results or job reruns.
Its [Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48984720964)
succeeded. Public readback returned **HTTP 200** and expected updated content for
`hosted-test.html`, `release-status.html`, `adr/0181-parallel-ci.html` and
`adr/0225-package-reliability-and-incremental-map-updates.html`.
The deferred physical-phone acceptance check remains outstanding.

## December 12, 2026: compatible package refresh

Update Lucide React **1.85.0 → 1.91.0**, exactly pinned MapLibre GL
**6.21.0 → 6.22.0**, Playwright **1.65.2 → 1.66.0**, ESLint
**10.16.0 → 10.17.0**, and Node 24 types **24.19.4 → 24.19.5**.
The lockfile includes the corresponding ESLint scope/type dependency changes.
Keep TypeScript **6.0.3**: typescript-eslint 8.75.0 requires TypeScript below
6.1, so the TypeScript 7 upgrade remains deferred. Node types stay on major 24
to match the supported runtime.

The Safari/iPhone image moves together with Playwright to
`mcr.microsoft.com/playwright:v1.66.0-noble`, pinned to the registry-verified
manifest digest
`sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe`.
Keep the Node 24.24.0 preflight, two workers, existing assertions and zero retries.
The test inventory remains **55 tests: 30 Safari and 25 iPhone**.

MapLibre supplies upstream rendering and bounds fixes; optional new fog/terrain
features are not enabled. Existing application workflows and both ExcelJS
importers are retained. No new retry behavior is enabled from Playwright 1.66.
The full npm audit on December 12 reports **zero vulnerabilities**.

Local verification passes lint, server/script tests, deployment-tool tests
(with the expected unavailable-restic skip), the TEST build, the production
bundle budget, actionlint and documentation checks. A clean isolated WebKit run
passes **55/55 tests without retries**; targeted Chromium map/header coverage
passes **22/22**. An earlier overlapping local runner invocation disturbed trace
artifacts; the clean runs use sequential fixture servers. Final CI evidence is
recorded in [PR #994](https://github.com/scpeterson/CemeteryMapping/pull/994)
before merge. This source refresh does not deploy
application runtimes or alter environment data. The physical-phone acceptance
check remains deferred.

## Safari/iPhone CI container and timing verification

The Safari/iPhone CI job now uses the official Playwright **1.65.2 noble** image,
pinned by tag and immutable manifest digest, with Node 24.24.0 selected inside the
container. Baked browsers and Linux libraries replace the per-run WebKit/APT
installation. A version preflight rejects image/installed-package/lockfile drift.
See [ADR 0181](adr/0181-parallel-ci.md#safariiphone-container-update--december-11-2026)
for the exact digest, maintenance and rollback procedure.

Local validation confirmed the exact same **55 tests (30 Safari, 25 iPhone)** by
project, file, line and title. The WebKit config, two workers, assertions and retry
policy are unchanged. Failure traces and seven-day artifact retention remain.
Five focused tests passed for version mismatch rejection and the existing
fail-closed CI gate; targeted lint and workflow syntax validation passed.

The exact-parent baseline is
[PR #992's Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48843182295/job/150188483314):
**16m02s whole job**, including **13m32s** dependency installation and **2m19s**
test command time. The earlier
[PR #991 baseline](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834539799/job/150157708525)
took **15.2 minutes**, including **12.2 minutes** installation. Its browser cache
hit, but Linux package downloads still fetched **176 MB in 11m41s**.

### Measured GitHub verification

[PR #993](https://github.com/scpeterson/CemeteryMapping/pull/993) exercised the
real pinned image on GitHub. The two container job logs each confirmed the same
**30 Safari + 25 iPhone tests passed without retries or flaky results**. The
preflight confirmed the baked image/package version and selected Node runtime.

| Measurement                                                                                                                      | Dependency setup / container initialization        | Test command | Whole Safari/iPhone job |
| -------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ------------ | ----------------------- |
| [Exact-parent baseline, PR #992](https://github.com/scpeterson/CemeteryMapping/actions/runs/48843182295/job/150188483314)        | 13m32s WebKit/Linux dependency installation        | 2m19s        | 16m02s                  |
| [First container run, `b2c6aff`](https://github.com/scpeterson/CemeteryMapping/actions/runs/48847423742/job/150203641287)        | 27s container initialization, including image pull | 3m13s        | 3m58s                   |
| [Node-aligned container run, `27f842f`](https://github.com/scpeterson/CemeteryMapping/actions/runs/48848695391/job/150208178119) | 36s container initialization, including image pull | 2m38s        | 3m34s                   |

Whole-job measurements include checkout, Node/package setup, preflight, tests and
cleanup. The Node-aligned job was **12m28s / approximately 78% shorter** than the
16m02s baseline; the gain came from removing dependency installation, not from
reducing coverage. Test execution still varied between runs.

The first container measurement used the existing floating Node 24 selection,
which resolved to **24.22.3**, also used by the baseline. That exposed a mismatch
with the repository's **>=24.24.0 <25** engine requirement. The final workflow
pins this job to **24.24.0**; the preflight and its negative tests now enforce the
minimum and major. Other CI jobs retain their existing configuration.

The [first complete container workflow](https://github.com/scpeterson/CemeteryMapping/actions/runs/48847423742)
passed **all 11 jobs on attempt 1** in **5m06s**. These are observed samples:
registry pulls, runner scheduling and other jobs (including unchanged Chromium
OS-dependency installation) still influence end-to-end workflow time. The full
required CI gate remains mandatory before merge; main pushes still run full
application validation, including documentation-only merges.

Local validation also passed targeted lint, checksum-verified actionlint,
Jekyll and changed-documentation checks. Maintenance and rollback are documented
in ADR 0181. Application runtime, data and hosted alert configuration are
unchanged by this CI-only migration.

## December 11, 2026: PR #991 merge, publication and final CI verified

[PR #991](https://github.com/scpeterson/CemeteryMapping/pull/991) merged at
**17:17:13 UTC** as **`870cd1bfce13ba94420dabf13861d25dbc49f079`**, after all
applicable documentation PR checks passed. It recorded the four dependency
merges and their completed post-merge verification.

The [Pages publication run](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834536934)
succeeded for that exact merge commit. Public readback confirmed **HTTP 200** and
PR #991's updated dependency versions, merge/CI evidence and Safari/iPhone results
in the [deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-11-2026-dependency-pr-merges-and-final-ci-verification)
and [release status](https://scpeterson.github.io/CemeteryMapping/release-status.html).
The deployment section anchor was also verified; publication success alone was
not used as evidence of public accessibility.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834539799)
passed **all 11 jobs on attempt 1**, with no failed or pending checks. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834539799/job/150157708525)
reported **55 passed (2.7 minutes)**, with **no individual test retries or flaky
results**. No workflow rerun was needed. These are documentation maintenance
results; deployed application release `306a796`, active host alerts, business
data, media and existing follow-up scope remain as previously recorded.

## December 11, 2026: dependency PR merges and final CI verification

The remaining dependency PRs merged sequentially after their branches were
updated against current `main` and all required PR checks passed. Branch
protection's up-to-date requirement remained enabled throughout.

| PR                                                             | Dependency update                    | Merge time (UTC, December 11) | Merge commit                                                                                               |
| -------------------------------------------------------------- | ------------------------------------ | ----------------------------- | ---------------------------------------------------------------------------------------------------------- |
| [#984](https://github.com/scpeterson/CemeteryMapping/pull/984) | `globals` 17.14.0 → 17.15.0          | 16:19:18                      | [`e7a1b41`](https://github.com/scpeterson/CemeteryMapping/commit/e7a1b41961e2f748f4ef4966f0d74cdb7e0ab1e3) |
| [#983](https://github.com/scpeterson/CemeteryMapping/pull/983) | Vite 8.3.8 → 8.4.2                   | 16:24:41                      | [`592595e`](https://github.com/scpeterson/CemeteryMapping/commit/592595e9966da6b87c2294ac327d2287d4b8ae6d) |
| [#986](https://github.com/scpeterson/CemeteryMapping/pull/986) | `@vitejs/plugin-react` 6.3.0 → 6.3.1 | 16:31:08                      | [`f73147a`](https://github.com/scpeterson/CemeteryMapping/commit/f73147a7b7d5dee92009853eb80e25922c30abd6) |
| [#987](https://github.com/scpeterson/CemeteryMapping/pull/987) | `typescript-eslint` 8.74.0 → 8.75.0  | 16:37:50                      | [`233fc59`](https://github.com/scpeterson/CemeteryMapping/commit/233fc5971186a1e045d539dcb389fd57ef105fa4) |

### Final post-merge CI

Each linked run targets its PR's exact merge commit and completed successfully
on **attempt 1**. Each has **10 successful jobs** and one expected
**Documentation build and validation** skip because the dependency-only changes
did not modify documentation. No failed or pending checks remained.

| PR   | Final post-merge CI                                                                             | Safari/iPhone job result                                                                                          |
| ---- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| #984 | [48823607808 — success](https://github.com/scpeterson/CemeteryMapping/actions/runs/48823607808) | [55 passed, 2.5 minutes](https://github.com/scpeterson/CemeteryMapping/actions/runs/48823607808/job/150118941413) |
| #983 | [48824637197 — success](https://github.com/scpeterson/CemeteryMapping/actions/runs/48824637197) | [55 passed, 2.4 minutes](https://github.com/scpeterson/CemeteryMapping/actions/runs/48824637197/job/150122519385) |
| #986 | [48825866039 — success](https://github.com/scpeterson/CemeteryMapping/actions/runs/48825866039) | [55 passed, 3.3 minutes](https://github.com/scpeterson/CemeteryMapping/actions/runs/48825866039/job/150126881848) |
| #987 | [48827117123 — success](https://github.com/scpeterson/CemeteryMapping/actions/runs/48827117123) | [55 passed, 2.6 minutes](https://github.com/scpeterson/CemeteryMapping/actions/runs/48827117123/job/150131354923) |

All four Safari/iPhone job logs confirmed **55 passed without individual test
retries or flaky results**. No post-merge workflow rerun was needed.

These merges update repository development/build dependencies. The deployed
application release remains `306a796`; a runtime rollout is a separate action.
Hosted operational alert delivery/scheduling, business data and media were
unchanged. Existing recovery and physical-phone follow-up scope remains as
previously documented.

## Cloudflare operational email alerts

On December 11, the operator selected Cloudflare Email Service HTTPS delivery for
hosted TEST operational alerts to the system administrator and backup recipient.
`alerts.nhcemeteries.org` was activated with six scoped DNS records; Cloudflare
reported sending enabled and DNS configured. The account remains on verified-
destinations-only sending; no paid upgrade or Access-policy changes were made.

### PR #989 merge, publication and final CI verification

[PR #989](https://github.com/scpeterson/CemeteryMapping/pull/989) merged on
**December 11, 2026 at 15:12:20 UTC** as
**`6db22e27bfcadc42c86e3a9e775b9036229f54c6`**, after all applicable
documentation PR checks passed. It recorded PR #988's completed verification.

The [Pages publication run](https://github.com/scpeterson/CemeteryMapping/actions/runs/48810856805)
succeeded for that exact commit. Public readback returned **HTTP 200** for the
[deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#pr-988-merge-publication-and-final-ci-verification)
and [release status](https://scpeterson.github.io/CemeteryMapping/release-status.html),
confirming PR #989's new PR #988 merge/publication/CI content and the deployment
record's section anchor. Accessibility was checked independently of the
publication job result.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48810859160)
passed **all 11 jobs on attempt 1**, with no failed or pending checks. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48810859160/job/150073624122)
reported **55 passed (2.6 minutes)**, with **no individual test retries or flaky
results**. Its longer elapsed job time came from setup; WebKit tests started at
**15:35:23 UTC** and the passing test summary was logged at **15:38:00 UTC**.
No workflow rerun was needed. This documentation change did not alter application
runtime `306a796`, operational alert delivery/scheduling, business data or media.

### PR #988 merge, publication and final CI verification

[PR #988](https://github.com/scpeterson/CemeteryMapping/pull/988) merged on
**December 11, 2026 at 15:01:33 UTC** as
**`cc6d03bd7c3f44c7e2fd99cb2158693d8e524dd8`**, after all 11 final PR-head
checks passed. This merged the operational monitor and documentation; it did not
replace the application runtime release `306a796`.

The [Pages publication run](https://github.com/scpeterson/CemeteryMapping/actions/runs/48808797038)
completed successfully for that exact merge commit. Public readback on
December 11 returned **HTTP 200** and confirmed the updated content in the
[deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#cloudflare-operational-email-alerts),
[operational alert guide](https://scpeterson.github.io/CemeteryMapping/operational-alerts.html),
[ADR 0230](https://scpeterson.github.io/CemeteryMapping/adr/0230-opt-in-operational-alerts.html)
and [release status](https://scpeterson.github.io/CemeteryMapping/release-status.html).
Readback included activation, both-inbox receipt, automatic scheduling and
provider/credential setup guidance; a successful publication job alone was not
used as accessibility evidence.

The [final post-merge CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/48808798390)
completed **successfully on attempt 1**, with **all 11 jobs passed** and no
failed or pending checks. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48808798390/job/150066411062)
reported **55 passed (3.3 minutes)**, with **no individual test retries or flaky
results**. No workflow rerun was needed. The later-finishing Chromium shards
and aggregate gate also completed successfully.

### Delivery verification and activation

The operator verified both destination addresses and installed a separate sending
token directly on hosted TEST. Configuration/token ownership is root with mode
**0600**; the credential directory is **0700**. No token was printed or committed,
and the existing Access synchronization token was unchanged.

The installed monitor from PR #988's tested implementation `acd999b` sent
**[CemeteryMapping TEST] Synthetic delivery test: delivery** from
`test@alerts.nhcemeteries.org`. Cloudflare accepted **two recipients**, initially
reporting **zero immediately delivered / two queued**. The operator subsequently
confirmed the test arrived in **both recipient inboxes**. Queued acceptance alone
was not used as receipt evidence.

At **2026-12-11T14:53:33Z**, the first real monitor run returned
`deliveryEnabled: true`, **zero active conditions**, and `messageSent: false`.
A dedicated root cron entry runs every **five minutes**. The first automatic
cron run at **14:55:02 UTC** also reported zero conditions and no email; the
private log contained both the manual and scheduled successful run. The backup wrapper now
records its original daily command outcome without changing the daily backup
schedule, retention executable, credentials or policy. The private alert log has
seven daily rotations, verified with logrotate's non-mutating debug check.
An explicit `su root root` directive accommodates Ubuntu's log-directory group
permissions. No real disk, backup or account failure was induced.

The next normal daily backup's outcome-file update remains a scheduled follow-up;
no extra backup/retention cycle was triggered for this activation. Independent
host-down monitoring and replacement-host recovery remain separate readiness
work. Token expiry has no advance warning in this monitor: record the actual
expiry privately and rotate at least one week before it.

Recovery material and sanitized evidence are retained on the host under
`/srv/nhcemeteries/backups/20261211-cloudflare-alert-activation` (private).
The installed monitor SHA-256 is
`dcc4a41379488c36b76b07dcdfe3706204be4c6669e5f28943c105d5bc09eb01`.
Rollback disables only alert delivery/cron, preserving normal backups and Access
synchronization. See the [secure setup and recipient policy](operational-alerts.md).
Application release `306a796`, business data and media are unchanged by this
host-level monitor integration; DEV/local TEST alert schedules were not enabled.

Deployment validation passed **5 Node tests** and **55 Python tests (one existing
restic-dependent skip)**, including **18 alert-monitor tests**. Coverage includes
TLS, redirect refusal, secret validation, errors, bounded responses, partial
acceptance, suppression, retry/deduplication/recovery, thresholds and preservation
of the backup exit code. Both the final PR-head and exact merged-commit CI
passed all 11 jobs; final post-merge results are recorded above.

## December 10, 2026: browser security headers deployed and alerting prepared

[PR #981](https://github.com/scpeterson/CemeteryMapping/pull/981) merged as
**`306a7963b5c1145e921bd16794b8d36b92ad06ec`**. DEV, local TEST and hosted TEST
run that same **0.4.0** release with migration **528**. No schema migration,
Access-policy change or account-role change was needed.

| Environment | Build time (UTC)           | HTTP verification                                                                          |
| ----------- | -------------------------- | ------------------------------------------------------------------------------------------ |
| DEV         | `2026-12-10T22:01:57.160Z` | Health ok; new framing/CSP/permissions headers; local HSTS omitted; anonymous identity 401 |
| Local TEST  | `2026-12-10T22:01:57.194Z` | Health ok; same staged headers; local HSTS omitted; anonymous identity 401                 |
| Hosted TEST | `2026-12-10T22:07:44Z`     | Health ok; public HTTPS/header checks passed; HSTS max-age=300; anonymous identity 401     |

### Header and deployment checks

Same-origin framing/base-URL protections are enforced. Resource restrictions use
**CSP report-only** while Auth0, Turnstile, map providers, blob previews and
workers are reviewed. Camera and GPS remain available from self; unused
microphone/payment/USB capabilities are disabled. Existing nosniff, referrer and
hosted no-store controls remain. HSTS is **host only, five minutes**, without
includeSubDomains or preload. Local HTTP does not send HSTS.

The guarded hosted release backed up the database, application/settings and
media under `/srv/nhcemeteries/backups/20261210T220744Z-306a7963b5c1-5c15ca53`.
Candidate startup, nginx configuration, protected settings, all **230 runtime-file
hashes**, account/media preservation and public health passed. There were no
schema changes and the new API had **zero crash restarts**. Credentials and full
hosted backups stayed on the host. Node 24.24.0, nginx 1.30.9, cloudflared
2026.12.0 and kernel 6.8.0-155 were retained.

### Application and data verification

Signed-in DEV and local TEST each showed **784 results** at the deployed release.
Local TEST's retained signed deed opened in the native PDF viewer as **one page**;
the same-origin framing policy preserved that preview. Local TEST renewed its
previously approved Auth0 application consent. After Chrome was restored, hosted
TEST also showed the exact deployed SHA/build and **784 results** in the existing
signed-in administrator session. G-1’s retained **Deed Signed_Irlbacher.pdf**
rendered as **one page** at 67% zoom in the native PDF viewer. The public
`/request-access` form rendered the real Turnstile widget with **Success!**
without an agent click on the challenge. No access request was submitted, and
no business or account edits were made. This verifies compatibility of the new
headers with the existing signed-in session, PDF preview and widget rendering;
it does not establish a fresh managed-group-only login or revocation check.

Read-only comparison passed for application source/dependencies, schema,
**83 business tables / 22,350 rows** and **815 media files / 7,667,135,832 bytes**
in all three environments. DEV remains authoritative for business data; each
environment retains its own users, credentials, access and operational history.
The phone marker **TEST-PHONE-20261208**, initial inspection and existing deed
media were retained. The physical-phone acceptance check remains deferred.
Evidence is in ignored local `db/backups/20261210-browser-hardening` and
`db/backups/20261210-browser-hardening-parity` directories.

### MFA and alert activation boundaries

Browser review verified enrolled administrator MFA in Cloudflare dashboard,
GitHub, DigitalOcean and Auth0. The operator completed DigitalOcean authenticator
enrollment directly and the enabled state was read back. No authentication,
enrollment or recovery secrets were collected. **Cloudflare Access independent
MFA is not activated**; its separate enrollment/recovery and override review must
precede enforcement. Existing approved-user scope and recovery allowance remain.

Operational alert code and secure SMTP setup instructions are prepared with
**delivery disabled**. No provider, SMTP credential, monitor cron or inbox receipt
is verified. No alert emails were sent. Read-only hosted probes before and after
deployment reported **no conditions**; these are probe results, not delivered-alert
or full recovery evidence. The installed backup schedule/retention workflow was
not replaced. See [browser policy and MFA](browser-security.md),
[email alert setup](operational-alerts.md), [ADR 0229](adr/0229-staged-browser-security-headers.md)
and [ADR 0230](adr/0230-opt-in-operational-alerts.md).

### Validation and CI

Local checks passed **970 server/script tests**, **49 Python deployment tests
(one existing skip)**, **5 Node deployment tests**, real pinned-nginx header
checks on public/protected/error responses, **19 targeted Chromium regressions**,
**6 new Safari/iPhone header tests**, built offline-shell reload, lint, TEST build,
Jekyll build and rendered documentation checks. Browser tests prove cross-origin
framing is rejected, same-origin previews work and an unlisted resource both
loads and emits a report-only CSP violation.

The [final PR-head CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48655005192)
and [post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48657895310)
passed **all 11 jobs**. Both Safari/iPhone jobs reported **55 passed without
individual retries or flaky results**. The initial PR run exposed a Linux
public-fixture permission issue in the new nginx test; commit `296cc0f` corrected
it before the final PR-head and merged-commit checks passed. One final PR fixture
shard spent extra time installing Chromium OS dependencies; required checks were
not bypassed. Post-merge CI passed on attempt 1.

## December 10, 2026: PR #979 publication and final CI verified

The deployment-documentation update
[PR #979](https://github.com/scpeterson/CemeteryMapping/pull/979) merged as
**`c183c94a591ca0feb5f28db8c9e8826398faf17b`** on December 10, 2026 at
**21:00:13 UTC (4:00:13 PM EST)**, after all applicable PR checks passed.
The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48646354415)
for that exact merge commit succeeded.

Anonymous publication readback returned **HTTP 200** for both changed pages:
the [hosted deployment guide](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-10-2026-pr-978-publication-and-final-ci-verified)
and [release-status summary](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-10-2026-pr-978-publication-and-final-ci-verified).
Both pages contained PR #979's record of PR #978's merge, publication and final
CI results; their new section anchors were also verified.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48646357491)
passed **all 11 jobs on attempt 1** for that merge commit, including all four
Chromium fixture shards, database-backed browser tests, database/Docker startup,
lint/unit/build, documentation validation and the aggregate gate. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48646357491/job/149509562664)
reported **49 passed (2.6 minutes)**, with **no individual test retries, flaky
results, or workflow/job reruns**. No failed or pending checks remained.

PR #979 changed documentation only. This publication did not redeploy the
application, change data or Access policies, or complete physical-phone
acceptance. The verified application release remains **0.4.0 / `46ded80`**
in DEV, local TEST and hosted TEST, and the deferred phone fixture remains
retained in all three environments.

## December 10, 2026: PR #978 publication and final CI verified

The security-maintenance deployment documentation
[PR #978](https://github.com/scpeterson/CemeteryMapping/pull/978) merged as
**`18038c73564dd1157473545def9f3dd0a8e79969`** on December 10, 2026 at
**15:51:53 UTC (10:51:53 AM EST)**, after all applicable PR checks passed.
The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48585448755)
for that exact merge commit succeeded.

Anonymous publication readback returned **HTTP 200** for all six changed pages
and confirmed PR #978's content: the
[hosted deployment record](https://scpeterson.github.io/CemeteryMapping/hosted-test.html#december-10-2026-runtime-security-maintenance-and-access-cleanup),
[release status](https://scpeterson.github.io/CemeteryMapping/release-status.html),
[environment consistency](https://scpeterson.github.io/CemeteryMapping/environment-consistency.html),
[Cloudflare Access synchronization guide](https://scpeterson.github.io/CemeteryMapping/cloudflare-access-sync.html),
[ADR 0227](https://scpeterson.github.io/CemeteryMapping/adr/0227-cloudflare-access-synchronization.html)
and [ADR 0228](https://scpeterson.github.io/CemeteryMapping/adr/0228-runtime-and-host-security-maintenance.html).
The deployment-record section anchor was also verified.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48585462191)
passed **all 11 jobs on attempt 1** for that merge commit, including all four
Chromium fixture shards, database-backed browser tests, database/Docker startup,
lint/unit/build, documentation validation and the aggregate gate. The
[Safari/iPhone job](https://github.com/scpeterson/CemeteryMapping/actions/runs/48585462191/job/149290671391)
reported **49 passed (2.6 minutes)**, with **no individual test retries, flaky
results, or workflow/job reruns**. No failed or pending checks remained.

PR #978 changed documentation only. Its publication did not redeploy the
application, change data or Access policies, or complete the deferred
physical-phone verification. The verified application release remains
**0.4.0 / `46ded80`** in DEV, local TEST and hosted TEST; the preceding deployment
record retains its runtime, parity and verification scope.

## December 10, 2026: runtime security maintenance and Access cleanup

[PR #977](https://github.com/scpeterson/CemeteryMapping/pull/977) merged as
**`46ded8099fcdc4a459180ba0cf34b221682e3e83`**. DEV, local TEST and hosted TEST
now run that same **0.4.0** release with migration **528**. Node is **24.24.0**
in all three API processes; hosted nginx is **1.30.9** and cloudflared is
**2026.12.0**, using the reviewed digest-pinned images.

| Environment | Build time (UTC)           | Runtime verification                                                   |
| ----------- | -------------------------- | ---------------------------------------------------------------------- |
| DEV         | `2026-12-10T15:32:48.448Z` | Node 24.24.0; health ok; anonymous identity request 401                |
| Local TEST  | `2026-12-10T15:32:48.483Z` | Node 24.24.0; health ok; anonymous identity request 401                |
| Hosted TEST | `2026-12-10T15:38:17Z`     | Node 24.24.0; nginx 1.30.9; health ok; candidate/release checks passed |

### Host maintenance and recovery

Applied **61 Ubuntu 24.04 package updates**, preserving existing configuration,
then rebooted from kernel **6.8.0-151** into **6.8.0-155-generic**. SSH socket
activation and Docker restart policies were checked beforehand. SSH, Docker,
the database, API, nginx and tunnel recovered automatically. The database became
healthy, no failed systemd units remained, no updates were pending and the
reboot-required flag cleared. No major Ubuntu release upgrade was performed.
Package inventories, upgrade logs, SSH configuration backup and credential-free
recovery/runtime reports stay on the host under
`/srv/nhcemeteries/backups/20261210-security-maintenance`.

The guarded application release backed up the database, application/settings and
media to `/srv/nhcemeteries/backups/20261210T153817Z-46ded8099fcd-293a68a3`.
Candidate startup, all **228 runtime-file hashes**, protected settings,
account/media preservation, nginx configuration, health and public-page checks
passed; there were no schema changes and the new API had zero crash restarts.
Credentials and full database backups remain on the host.

### Connector and Access transition

The patched temporary connector reached **four ready connections** before the
primary was recreated. The new primary also reached four ready connections;
public request-access checks returned **HTTP 200** before and after removing the
temporary replica. Token ownership/mode remained **UID 65532 / 0400**. One
Python-urllib public-page probe returned HTTP 403; subsequent curl checks and
signed-in Chrome verification succeeded. Edge protection was unchanged.

The managed **CemeteryMapping TEST approved users** group matched all **four
active application accounts** before and after cleanup. Removed the **three
ordinary-user manual email allowances** from the existing TEST Allow policy,
keeping its managed-group Include rule and the separate administrator recovery
email. Saved-policy readback confirmed those exact remaining alternatives.
Cloudflare's policy tester allowed **all three last-seen identities** it could
evaluate: the administrator and two ordinary users. The fourth active account
was verified in group readback but had no last-seen identity in that tester.
Application users, roles and account activity flags were not changed.

Hosted synchronization remains **enabled, caught up and without errors**; the
synthetic verification account remains inactive and absent from the group.
DEV/local TEST retain disabled gateway synchronization and their own Auth0
configuration. Existing gateway sessions can persist until refresh. This cleanup
verified policy evaluation and group membership; it did not repeat a fresh
ordinary-user OTP/Auth0 login or a real-user deactivation/re-login test.

### Final application, data and CI verification

Signed-in Chrome checks passed in **all three environments**, showing the same
release and **784 results**. Hosted Admin → Users displayed Cloudflare access
synced. Local TEST renewed its previously approved Auth0 application consent.
The known external Allegheny County parcel-layer warning remains.

Read-only parity checks passed for application source/dependencies, schema,
**83 business tables / 22,350 rows** and **815 media files / 7,667,135,832 bytes**.
DEV remains the business-data source of truth. The reviewed phone marker
**TEST-PHONE-20261208** and initial inspection are retained in all three
business-data sets. Each environment retains its own accounts, credentials,
access records and operational/audit history. Evidence is in the ignored local
`db/backups/20261210-security-final-parity` directory; a separate post-reboot
parity check also passed before the runtime release.

Local validation passed **967 server/script tests**, **5 Node deployment tests**,
**37 Python deployment tests (one existing skip)**, the TEST build and rendered
documentation/link validation. `npm audit` reported **zero vulnerabilities**.
[PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48577171625)
and [post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48581622431)
both passed **all 11 jobs on attempt 1**. Both Safari/iPhone jobs reported
**49 passed without individual test retries or workflow/job reruns**; the PR job
spent extra time downloading WebKit operating-system dependencies.
[PR #977's Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48581620520)
succeeded, and the published ADR 0228 returned HTTP 200 with the new runtime pins.
See [ADR 0228](adr/0228-runtime-and-host-security-maintenance.md).

The deferred physical-phone offline/photo/reconnect acceptance check remains
separate; this maintenance did not perform it or remove its fixture.

## December 10, 2026: baa797b deployment and Cloudflare Access activation

Hosted TEST was upgraded from `942655f77f649a343af4a5b7910bd11c66a952c5` to
**0.4.0 / `baa797b9c72ee468cdeb45135562b436ebd8e1a3`**, built
**`2026-12-10T13:38:35Z`**. The selected main revision's
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48435443376)
passed before deployment. This release includes the Cloudflare synchronization
implementation from [PR #972](https://github.com/scpeterson/CemeteryMapping/pull/972)
and the setup/verification documentation through PR #974.

### Migration and guarded deployment

The release preparation gate stopped at pending migration
**528-cloudflare-access-sync**. A full database backup was restored into a separate
rehearsal database on the host. Migration validation, update, rollback of 528 and
reapply passed there before live application. Comparison of **95 pre-existing
tables** on rehearsal and live application confirmed only `databasechangelog`
changed; migration 528 added the one-row durable synchronization outbox. Existing
business, account and media-link rows were preserved. Rehearsal resources were
removed after verification; credential-bearing backups stayed on the host.

The normal deployment then validated database, application/settings and media
recovery backups, built the API image without cache, and passed candidate
startup before API/web cutover. Release verification passed exact API health and
build metadata, **228 runtime-file hashes**, protected settings, account/media
preservation, origin anonymous API rejection and public HTTPS request-form
health. It reported **zero API crash restarts**. The **815-file /
7,667,135,832-byte** media inventory was preserved. Database and tunnel remained
running during code cutover. The later activation used a separate planned API
container recreation to load its environment change.

### Cloudflare activation and live flow verification

The protected runtime file was checked at mode **0600**, initially with sync
**disabled**. The token could read the exact dedicated group
`CemeteryMapping TEST approved users`. Read-only dashboard inspection confirmed
that the TEST application's existing Allow policy already referenced that group
alongside the existing manual email allowances. Policy rules, administrator
allowances and public request-form exceptions were left unchanged. A protected
before-state group snapshot was saved on the host.

After code deployment, `CLOUDFLARE_ACCESS_SYNC_ENABLED=true` was set and the API
container was recreated. Initial live synchronization succeeded at
**`2026-12-10T13:47:28.399Z`**, matching **four active application accounts**.

A clearly labeled synthetic access request/account exercised the deployed
validation/repositories, live PostgreSQL transactions, running production worker
and real Cloudflare API readback. No manual group edit or retry was needed for
these account transitions:

| Phase                | Managed-group readback                      | Authorization check after JWT-validation boundary |
| -------------------- | ------------------------------------------- | ------------------------------------------------- |
| Pending request      | Email absent; no application account yet    | Denied                                            |
| Approved active user | Email added automatically; group count 5    | Allowed                                           |
| Deactivated          | Email removed automatically; group count 4  | Denied                                            |
| Reactivated          | Email restored automatically; group count 5 | Allowed                                           |
| Final fixture state  | Inactive; email absent; group count 4       | Denied                                            |

The authorization checks invoked the deployed middleware with a synthetic
subject **after** its JWT-validation boundary; they did not mint a real Auth0
token or authenticate the synthetic identity through the gateway. Production JWT
validation was not changed. No Auth0 identity, invitation or email provisioning
was performed for the synthetic account. Four succeeded synchronization System
events were recorded between **13:47:48Z and 13:48:02Z**. Pre-existing account
fingerprints and final managed-group membership were preserved.

The inactive disposable user **`0f02d7f2-67fb-4c26-ba17-f44a74e59b63`** and its
approved synthetic request **`14d45331-cca0-4cd2-85b7-6d0ed6d0f16b`** retain their
normal audit history. They are hosted TEST operational verification records,
not real applicants. They introduce no active access; do not copy them into DEV
as business data.

### Fresh signed-in browser verification and limits

In a clean Chrome Incognito session, an existing approved account completed a
fresh Cloudflare one-time-code login. The user entered the existing Auth0
password directly in the browser; the password, code, token and session
credentials were not saved in the evidence. Subsequent browser readback verified:

- The profile email matched the user-supplied account, with **Power user** access
  to **Trinity Lutheran Church Cemetery**.
- The header showed **TEST v0.4.0**, exact commit `baa797b` and the expected build.
- **772 scoped results** loaded. G-1 / G-001 overview, burial/ownership details,
  linked-marker photo availability and the primary-photo button loaded.
- Profile and record inspection did not save any business or account edits.

That account retains an independent manual Cloudflare allowance. Its fresh login
therefore **does not independently prove managed-group-only gateway admission or
revocation**. The synthetic trial separately proves live group add/remove/re-add
and application authorization decisions. Existing Cloudflare sessions can also
persist until refresh; immediate session revocation was not tested or claimed.
A group-only fresh gateway admission/denial trial remains a separate acceptance
check if required; no manual allowances were removed during this deployment.

The external **Allegheny County parcel-boundary layer** warning remained after
one browser retry. Cemetery search, records and photo availability remained
accessible. This is an outstanding external-layer observation, not a successful
parcel-layer check; no fix was included in this deployment.

At the final **`2026-12-10T14:04:13Z`** health check, hosted TEST reported **ok** at
the exact release. Synchronization was **enabled / synced**, with **0 retry
attempts**, a latest successful periodic reconciliation at **14:03:03Z**, group
membership matching all four active accounts, and the synthetic fixture inactive.
The retained physical-phone marker and pending physical-phone acceptance were
unchanged. DEV and local TEST were not deployed or resynchronized.

### Recovery and private evidence

- Release/database/settings/media recovery:
  `/srv/nhcemeteries/backups/20261210T133835Z-baa797b9c72e-10207a05`.
- Migration rehearsal/live snapshots, protected group/configuration before-state,
  activation log and sanitized verification summary:
  `/srv/nhcemeteries/backups/20261210-cloudflare-access-schema/summary.json`
  and sibling files. Keep credential-bearing sibling files on the host.
- Sanitized local summary:
  `db/backups/20261210-cloudflare-access-sync/summary.json` (ignored/private;
  not part of the published documentation).

To disable synchronization, set the enabled flag to `false` in protected
`runtime.env` and recreate the API container as described in the
[setup and rollback runbook](cloudflare-access-sync.md). Restore the reviewed
policy/group before-state only if needed; retain operator access. Keep migration
528 while the new API is running. Application rollback alone does not require
removing this additive migration or discarding the durable queue.

## December 7, 2026: 6c17e50 TEST deployment and signed-in verification

Hosted TEST advanced from `3e1ef68` to merged main commit
**`6c17e5095af40967269515259063822d7bff492e`**, version **0.4.0**, built
**`2026-12-07T15:40:37Z`**, deploying
[PR #954](https://github.com/scpeterson/CemeteryMapping/pull/954).
[Exact merged-commit CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47855808124)
passed, including the required Linux Safari/iPhone WebKit job, before deployment.
See [ADR 0225](adr/0225-package-reliability-and-incremental-map-updates.md) for the
package, connection-guidance, incremental-map and short-phone search changes.

The earlier deployment that day activated
[PR #953](https://github.com/scpeterson/CemeteryMapping/pull/953) at
`3e1ef6817204c38661e742a8fecf7160959095c5`, built `2026-12-07T14:40:49Z`,
removing the Control action. Signed-in administrator inspection confirmed its
absence while Admin remained available. The collector source, styles and saved
browser data remain retained under
[ADR 0224](adr/0224-retire-control-point-ui.md).

The standard selected-ref command deployed the exact merged revision:

```sh
umask 022
npm run deploy:test -- --ref 6c17e5095af40967269515259063822d7bff492e
```

Validated database, application/settings and media backups preceded an uncached
API image build and candidate startup checks. API/web cut over while the database
and tunnel remained running. Final health matched TEST, `cemetery_mapping_test`,
version, full SHA and build time. The deployer verified **225 runtime files**,
**zero API restarts**, account/media preservation, protected settings and anonymous
API rejection. No schema migration, data sync, identity linking or access-policy
change was performed.

- API image: `sha256:711bd368622c95a92b70d95a5ac794dd113f3972111e98235c72db500d377b0d`.
- Recovery directory: `/srv/nhcemeteries/backups/20261207T154037Z-6c17e5095af4-22579d1c`.
- Deployment report: `/srv/nhcemeteries/staging/20261207T154037Z-6c17e5095af4-22579d1c/verification.json`.

Additional live runtime checks confirmed **Auth0 React 2.31.0**, **MapLibre 6.21.0**
and **Sharp 0.35.6**. ExcelJS, ESLint and cross-spawn were absent from the production
API installation; native Sharp generated an image successfully. Release assets
contained the connection guidance and incremental updater, and the deployed
source included the mobile search scrolling fix. The earlier clean
production-only install audit reported zero findings; the retained ExcelJS
operator dependencies still have six moderate package findings outside the API
image. No fresh registry audit was run inside the live container.

The initial post-deployment browser attempt had no accessible Chrome window.
The user subsequently restored Chrome, and the following checks completed on
**December 7** in the existing signed-in administrator session after a hard
refresh of `https://test.nhcemeteries.org/`:

| Live signed-in check           | Observed result                                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Release and header             | Exact `6c17e50` SHA/build shown; signed-in workspace and Admin available; Control absent.                                                                      |
| Reports dialog                 | Approved report list loaded; Escape closed the dialog and returned focus to Reports.                                                                           |
| Record selection and map modes | Selecting G-1 opened record G-001 and highlighted it; selection persisted between Geographic and Diagram modes. Clicking G-2 directly on the map opened G-002. |
| Status filters                 | Turning Occupied off changed 784 results to 110 and hid occupied polygons; reset restored 784 results and the selected highlight.                              |
| Photos                         | G-1's linked-marker thumbnail loaded; opening it displayed the full-size original; Escape returned focus to the photo opener.                                  |
| Cemetery scope                 | Trinity scope loaded 772 results; returning to All cemeteries restored 784 results.                                                                            |
| Cemetery rules                 | Trinity's Exhibit B, effective 2025-10-20, loaded; Escape returned focus to Cemetery rules.                                                                    |

All cemeteries, original status filters and Geographic mode were restored. No
records were created, edited or deleted. These checks used an existing session;
they did not repeat fresh sign-out/sign-in, provisioning, failure injection or a
save that exercises incremental record updates. Those update/error paths have
automated regression coverage; synthetic benchmark timings are not live-device
performance measurements. Mobile search has automated WebKit coverage, not a new
physical-phone observation. **Physical-phone offline/reconnect remains deferred.**

This record establishes hosted TEST deployment and signed-in verification only.
It does not promote DEV, local TEST, STAGE or PROD. Merging a documentation-only
follow-up publishes this evidence without redeploying the application.

## December 7, 2026: linked administrator sign-ins verified

Hosted TEST retains its existing password-based Auth0 primary and application
subject mapping. With explicit approval, the verified Google identity was linked
to that primary in the TEST tenant. Its existing Auth0 admin role and application
administrator UUID, role, active status and cemetery memberships were preserved.
Only local TEST needed a subject-mapping update to use that same primary.

After the Cloudflare email gateway, fresh Google and password sign-ins each
loaded the authorized records and administration workspaces. An authenticated
provisioning lookup returned the retained password primary; its unsaved draft
was discarded without creating or saving an application user. Temporary
`update:users` access was removed, with fresh tokens confirming only
`read:users` / `create:users`. Origin health remains **0.4.0 / `6e83814`**, and
anonymous `/api/me` remains **HTTP 401**.

See the [combined identity verification record](release-status.md#december-7-2026-auth0-identities-linked-and-fresh-sign-ins-verified)
for DEV and local TEST checks and private recovery evidence. The December 4 live
Turnstile replay result below remains scoped to one accepted submission and one
rejected sequential replay. **Physical-phone offline/reconnect remains deferred.**

## December 4, 2026: live Turnstile single-use verification

On the existing **0.4.0 / `6e83814`** deployment, the public request-access form's
real managed Turnstile widget completed automatically. One labeled synthetic
request submitted through the normal UI returned **HTTP 202 Accepted**. Chrome
DevTools **Resend** replayed the exact POST and consumed token more than five
seconds later; the application returned **HTTP 403 Forbidden**, with its normal
verification-failed message. No widget/configuration bypass or test key was used.

Independent database readback found exactly one synthetic request. Audited
cleanup rejected it, retaining its history, and confirmed zero pending requests
and zero application accounts for the test alias. Tokens and secrets were not
retained. This closes the earlier live sequential token-replay verification gap;
it does not claim concurrency/load coverage. Auth0 provisioning/identity work
has its own remaining scope in the
[combined follow-up](release-status.md#december-4-2026-live-turnstile-replay-and-local-test-provisioning).
**Physical-phone offline/reconnect remains deferred.**

## December 4, 2026: 6e83814 deployment and fix verification

Hosted TEST advanced from `706fa06` to main commit
**`6e838149e9dbe94b83eab43ceb870d501149404c`**, version **0.4.0**, built
**`2026-12-04T16:33:35Z`**, after exact main CI and Pages passed. This deploys
[PR #950](https://github.com/scpeterson/CemeteryMapping/pull/950); no migration,
data sync or account/access configuration change was performed.

The standard deployer validated database, application/settings and media recovery
files, built the committed API Dockerfile without cache, verified candidate
startup, and activated API/web while leaving the database and tunnel running.
Exact health identity, **225 runtime files**, **zero API restarts**, protected
settings, account/media preservation and anonymous API rejection passed.
The image is
`sha256:248aea3b778b3558505cafb5cf45284fce9d054cdbe89a9460037a4ce697ca7c`.
Recovery files are under
`/srv/nhcemeteries/backups/20261204T163335Z-6e838149e9db-a65af1d7`;
the corresponding staging directory contains `verification.json`.

Fresh password-based admin sign-in loaded the authorized workspace and exact
frontend revision/build. The unmapped Google identity was denied before
switching to the existing mapped password identity; no account mappings or
memberships were changed. Creating a disposable gravesite at the formerly
failing section-A location allocated **`TLC-GPS-0579` / A-0579**, preserving
earlier identifiers, including retained deleted `TLC-GPS-0578`.

A clearly marked synthetic ownership event was saved for **This gravesite**.
**Remove connection** succeeded, and independent database readback confirmed
the acting administrator's UUID in `deleted_by`, one attributed soft-delete audit,
and the event retained immediately after unlinking. Audited cleanup then retired
only the synthetic gravesite, event and new party. Final readback confirmed
**zero active synthetic gravesites, events, rights or parties**, with rows and
history retained. A separate final origin probe confirmed exact revision health
and anonymous `/api/me` **HTTP 401**.

The earlier creation-collision and unlink UUID defects are now deployed and
verified as fixed. Full PDF extraction/invitation flows were not repeated; their
earlier results and remaining configuration/mapping gaps retain their scope.
Live Turnstile replay remains unverified and **physical-phone offline/reconnect
remains deferred**. Private local copies of deployment and live-fix evidence are
under `db/backups/20261204-6e83814-hosted/`.
[Combined DEV and TEST verification](release-status.md#december-4-2026-6e83814-deployed-and-gravesite-fixes-verified)

## December 4, 2026: live workflow verification follow-up

Fresh Cloudflare email-gateway access and a fresh Auth0 password-based sign-in
loaded the authorized hosted TEST records/admin workspace on **0.4.0 / `706fa06`**.
Missing, malformed and forged bearer tokens were rejected with **HTTP 401**.
A synthetic deed was uploaded, extracted, reviewed and saved to one disposable
gravesite; saved owner/address/date and timeline details were read back.
The test records were soft-deleted with audit context after the ownership unlink
UI exposed a UUID actor-field defect. Another creation attempt exposed a
cemetery-wide identifier collision. No genuine ownership or account mappings
were changed and no application fix was deployed.

The user-approved invitation alias was created in Auth0 and the application
reported an invitation email sent. No active application account or membership
was granted. The user confirmed mailbox receipt, completed password setup
personally, and reported that reopening the same setup link returned
invalid/already used. DEV and local TEST also passed synthetic deed
extraction/review/save/readback and cleanup; both local invitation actions
reported that Auth0 provisioning is not configured. Local configuration and the exact
verification matrix are recorded in the
[combined follow-up](release-status.md#december-4-2026-live-authentication-deed-and-invitation-verification).
Live Turnstile single-use/replay and physical-phone offline/reconnect are not
claimed as passed; the physical-phone test remains deferred.

## December 4, 2026: 706fa06 deployment

Hosted TEST advanced from `c580706` to version **0.4.0** at main commit
**`706fa067caf1449d8e834b98678bcb25da120fbd`**, built
**`2026-12-04T14:54:58Z`**. This is a v0.4.0-based main deployment; the published
`v0.4.0` tag remains at `977d2d3`. The selected revision's
[main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47356540506)
and [Pages build](https://github.com/scpeterson/CemeteryMapping/actions/runs/47356539243)
passed before deployment. It includes the dependency updates and restored
historical deployment records from PRs #914, #916, #920 and #944–#947.

The standard deployer validated database, application/settings and media backups,
built the committed API Dockerfile without cache, and verified candidate startup
before switching the API and frontend. Liquibase validated the existing schema
through **527**; no migration or data synchronization was performed. The database
and tunnel remained running during application cutover.

Live health matched the exact commit/build and healthy `cemetery_mapping_test`
database. Verification covered **225 runtime files**, **zero API restarts**,
account/media preservation, unchanged private settings, the served frontend,
public HTTPS request-access **HTTP 200**, and anonymous `/api/me` **HTTP 401**.
An independent post-deployment origin readback confirmed the revision and denial.

The private recovery set is
`backups/20261204T145458Z-706fa067caf1-1554899f` under the hosted application
root. The corresponding staging directory contains `verification.json`.
[DEV and both TEST deployment checks](release-status.md#december-4-2026-706fa06-deployed-to-dev-and-test)

Fresh signed-in Auth0, deed extraction/saving, invitation/token flows and physical
phone offline/reconnect checks were not repeated in this rollout. Existing
historical browser checks retain their original scope.

## December 1, 2026: v0.4.0 release deployment

[Release v0.4.0](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.4.0)
was published from annotated tag `v0.4.0` at
**`977d2d3c6545bac3e14069e1d0c52f909dc8254e`** after
[PR #939](https://github.com/scpeterson/CemeteryMapping/pull/939) and
[exact main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46683930282)
passed. The release includes shared deeds, reviewed ownership extraction, scoped
policies and burial/pre-need workflows, with version-matched **What's new** notes.

### Hosted TEST v0.4.0 checks and recovery

The standard deployer selected `--ref v0.4.0` and advanced hosted TEST from
`817232b` to the tagged commit, built **`2026-12-01T16:00:17Z`**. Database,
application/settings and media backups validated before cutover. Candidate and
live health matched **0.4.0**, the exact commit/build and the healthy
`cemetery_mapping_test` database. Verification covered **223 runtime files**,
**zero API restarts**, account/media preservation, private settings, HTTPS and
anonymous private API rejection. The deployed container reported Poppler
**22.12.0** and English Tesseract data available.

The API image is
`sha256:85f0a66b88729a751cf6a51fa51d64630cd83fb215a33f04465dfa56eb3bd60f`.
Private recovery files are under
`/srv/nhcemeteries/backups/20261201T160017Z-977d2d3c6545-fd18d293`;
the matching staging directory retains `verification.json`.

### DEV and local TEST v0.4.0 checks and recovery

Both managed local runtimes activated the same tagged commit and reported
**0.4.0**, healthy databases and **HTTP 401** for anonymous identity requests.
DEV build time is **`2026-12-01T15:50:38.973Z`**; local TEST build time is
**`2026-12-01T15:50:39.089Z`**. Local TEST's built assets include the new
version-matched release notes. Native PDF tools and English OCR data are
available locally.

Validated database dumps and prior private runtime/configuration metadata are
retained under `db/backups/20261201-release-040-dev/` and
`db/backups/20261201-release-040-test/`. All **91 recorded table fingerprints**
matched before and after activation in each environment; private runtime profiles
were unchanged. The snapshots exclude `spatial_ref_sys`, `audit_events`,
`system_events` and `user_activity_events`. Each recovery directory includes
before/after fingerprints and `verification.json`; prior local TEST release
artifacts remain retained by the runtime manager.

### v0.4.0 schema and verification limits

DEV and local TEST Liquibase status reported current, and hosted deployment
validated the existing schema. The required baseline remains changelog **523**
with restricted API grants. **No migrations, database tags, data repairs or
business-data synchronization were performed in this rollout.**

These are release identity, deployment and preservation checks. This rollout did
not repeat signed-in G-1/G-2 PDF previews or save a deed-extracted ownership
draft. Fresh Access/Auth0 login, invitation delivery, live token replay and
disconnected offline synchronization remain pending as documented in the release
notes. The public API health URL is Access-protected; anonymous external requests
redirect to authentication. Exact health identity was verified on the host.

## December 1, 2026: deed-assisted ownership deployment

Hosted TEST advanced from `760c05e` to main commit
**`817232b1a24dc6a9c3d12cde6fb87a18477eeff2`** (version **0.3.0**), built at
**`2026-12-01T14:32:25Z`**. [PR #937](https://github.com/scpeterson/CemeteryMapping/pull/937)
adds optional deed extraction into an editable ownership draft alongside manual
entry. [Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46667528769)
passed on the exact merged revision before deployment.

### Deployment checks for 817232b

The standard deployer validated database, application/settings and media backups
before cutover. Candidate and live checks passed for the exact commit/build,
Auth0 configuration, private environment permissions and healthy
`cemetery_mapping_test` database. Verification covered **223 runtime files**,
**zero API restarts** during verification, HTTPS availability, anonymous private
API rejection, and account/media preservation. **No schema migration was needed
or applied.** Only the API and web services were replaced; the database and
tunnel remained running.

The deployed API container also reported Poppler **22.12.0** (`pdfinfo`,
`pdftotext`, `pdftoppm`) and Tesseract's **eng** language data available for local
PDF extraction and OCR.

Private recovery files are under
`/srv/nhcemeteries/backups/20261201T143225Z-817232b1a24d-8811d658`.
The deployment report is retained at
`/srv/nhcemeteries/staging/20261201T143225Z-817232b1a24d-8811d658/verification.json`.
The API image is
`sha256:6db6e67f193996cd25d14fb51f3e32b6038addb218318b0ea5123082801d1e4e`.

### Deed-review validation and scope

Before merge, validation included **948 server tests**, database-backed deed
review permissions and non-writing checks, desktop/mobile browser regressions,
and Docker startup with the native PDF/OCR tools. A real scanned deed was
reviewed on **DEV**: suggestions populated an editable draft, unresolved surname
and effective-date fields required review, and the draft was discarded without
saving ownership.

These workflow checks were performed before deployment. This hosted TEST
operation verified deployment health and tool availability; it did **not**
repeat signed-in deed extraction, save an ownership draft, or reopen the shared
G-1/G-2 deed in the browser. The earlier dated shared-deed browser results below
remain historical evidence. Local TEST was not rebuilt or verified in this
operation. [Operator instructions](operator-workflows.md#enter-ownership-from-an-uploaded-deed)
explain review, correction and explicit save.

## November 30, 2026: 3d21ae7 deployment

Hosted TEST advanced from `56d2448` to main commit
**`3d21ae7942063ae23ed20e114dff609d3fc608a6`** (version **0.3.0**), built at
**`2026-11-30T20:52:29Z`**. The intervening
[PR #935](https://github.com/scpeterson/CemeteryMapping/pull/935) documents the
previous TEST deployment and shared-deed recheck.
[Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46509737379)
passed before deployment.

### Deployment checks for 3d21ae7

The standard deployer validated database, application/settings and media backups
before cutover. Candidate startup, private configuration permissions, Auth0 and
database health passed. Live health confirmed the exact commit/build and a
healthy `cemetery_mapping_test` database. Verification covered **219 runtime
files**, **zero API restarts** during verification, and account/media
preservation. The schema was current; **no migrations were applied**.

The private recovery set is
`/srv/nhcemeteries/backups/20261130T205229Z-3d21ae794206-b5caec6e`.
The matching staging directory retains `verification.json` with the release
identity, image digest and preservation results. This deployment covered
**hosted TEST only**; local TEST was not rebuilt.

### Shared-deed checks after 3d21ae7 deployment

A full reload in signed-in Chrome confirmed **3d21ae7**, built
**2026-11-30T20:52:29Z**, in the TEST version control. Under **People and
ownership → Gravesite deeds**, both Trinity **G-1** (**G-001**) and **G-2**
(**G-002**) retained `Deed Signed_Irlbacher.pdf`, showed **Deed on file**, and
displayed **Applies to: G-001, G-002**.

**View** successfully opened and rendered the one-page PDF from each gravesite.
Both previews showed the deed's G1/G2 title and plot description and offered
**Download PDF**. No records were changed: the existing deed and both links
remain on TEST. This browser check did not upload, unlink or relink documents,
edit ownership or exceptions, or compare downloaded bytes.
[Release-status record](release-status.md#november-30-2026-3d21ae7-deployed-and-shared-deed-rechecked)

## November 30, 2026: 56d2448 deployment

Hosted TEST advanced from `19e2c67` to main commit
**`56d244894a5c98d6cd564d16b86933266bac755f`** (version **0.3.0**), built at
**`2026-11-30T20:34:09Z`**. The intervening change records the earlier shared-deed
deployment and browser verification in
[PR #934](https://github.com/scpeterson/CemeteryMapping/pull/934).
[Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46506521655)
passed before deployment.

### Deployment checks for 56d2448

The standard deployer validated database, application/settings and media backups
before cutover. The newly prepared media recovery archive included the retained
Irlbacher deed. Candidate startup, private configuration permissions, Auth0 and
database health passed. Live health reported the exact revision/build and a
healthy `cemetery_mapping_test` database. Verification covered **219 runtime
files**, **zero API restarts** during verification, and account/media
preservation. The schema remained current; **no migrations were applied**.

The private recovery set is
`/srv/nhcemeteries/backups/20261130T203409Z-56d244894a5c-84555db7`.
The corresponding staging directory retains `verification.json`, including the
release identity, image digest and preservation results. This deployment
covered **hosted TEST only**; local TEST was not rebuilt.

### Shared-deed checks after 56d2448 deployment

Signed-in Chrome was fully reloaded and confirmed **56d2448**, built
**2026-11-30T20:34:09Z**, in the TEST version control. In **People and ownership
→ Gravesite deeds**, both Trinity **G-1** (**G-001**) and **G-2** (**G-002**)
still listed `Deed Signed_Irlbacher.pdf`, showed **Deed on file**, and displayed
**Applies to: G-001, G-002**.

**View** from each gravesite opened and rendered the same one-page PDF in the
preview. Its visible title and plot description identified G1 and G2. Both
previews offered **Download PDF**. This was a read-only browser check: no
uploads, link changes, ownership edits or exception edits were made. Downloads
were not compared byte for byte, and live unlink/relink was not exercised.
The existing deed and both associations remain on TEST.
[Release-status record](release-status.md#november-30-2026-56d2448-deployed-and-shared-deed-rechecked)

## November 30, 2026: shared-deed deployment

Hosted TEST advanced from the observed running revision `7da3b2d` to main commit
**`19e2c67105ac087754c5ddf32291121505f4b84e`** (version **0.3.0**), built at
**`2026-11-30T20:03:16Z`**. This includes the shared-deed workflow from
[PR #933](https://github.com/scpeterson/CemeteryMapping/pull/933), the scanner
PDF header fix from [PR #932](https://github.com/scpeterson/CemeteryMapping/pull/932),
and the ownership-tab deed controls and PDF preview from
[PR #931](https://github.com/scpeterson/CemeteryMapping/pull/931).

### Deployment verification

The standard deployer validated database, application/settings and media
backups, then verified the candidate before switching API/web. The live release
reported healthy against `cemetery_mapping_test` on the exact commit and build
time. Verification covered **219 runtime files**, recorded **zero API restarts**
during verification, and confirmed account and media preservation. The schema
was current; **no migrations were applied**.

The private recovery set is
`/srv/nhcemeteries/backups/20261130T200316Z-19e2c67105ac-3a1a22f3`.
The corresponding staging directory retains `verification.json` with the
release identity, image digest, health result and preservation checks.
This deployment covered **hosted TEST only**; it did not rebuild local TEST.

### Shared-deed browser verification

Signed-in Chrome on hosted TEST confirmed the deployed release and completed
the following workflow in **People and ownership → Gravesite deeds**:

- TEST initially had no available deed PDFs. The administrator uploaded
  `Deed Signed_Irlbacher.pdf` once to Trinity **G-1** (stored ID **G-001**).
- On **G-2** (stored ID **G-002**), **Link existing deed** offered that document
  with G-001 as its existing association. **Link to this gravesite** succeeded
  and displayed **Applies to: G-001, G-002**.
- **View** opened the one-page PDF in the preview from **each gravesite**. The
  rendered document identified plots G1 and G2. The preview's **Download PDF**
  control was present; this verification did not compare downloaded file bytes.
- After a full browser reload, G-1 still displayed both associations and its
  PDF preview opened successfully, confirming the shared link persisted.

The real deed and both associations were retained on TEST as requested. These
actions did not edit ownership records or approved exceptions. Unlink/relink
and permission boundaries were covered by the PR's automated database/browser
tests; they were not exercised against these retained TEST associations.
[Release-status record](release-status.md#november-30-2026-shared-deeds-deployed-and-verified-on-hosted-test)

## November 28, 2026: d60ff76 deployment

Hosted TEST advanced from `d85e36f` to main commit
**`d60ff76bc0bdae288fc9297f58cb62cae6d58428`** (version **0.3.0**), built at
**`2026-11-28T14:31:52Z`**. The deployer validated database, settings, and
media backups and reported a healthy `cemetery_mapping_test` database,
**219 verified runtime files**, **zero API restarts** during verification,
and account and media preservation. The schema was already current.

Signed-in Chrome verified G-72's PDF upload and byte-for-byte download,
automatic **Deed on file** status in both views, and the saved values in both
exception forms. The synthetic attachment was soft-deleted after verification.
[Combined TEST browser verification](release-status.md#g-72-deed-and-exception-verification-on-d60ff76)

The private recovery set is `backups/20261128T143152Z-d60ff76bc0bd-ac343e67`
on the hosted TEST server.

## November 27, 2026: d85e36f deployment

Hosted TEST advanced from `079eaa3` to main commit
**`d85e36f54cf21cac9c189f9578d999edc5d22f64`** (version **0.3.0**), built at
**`2026-11-27T19:23:27Z`**. The deployer validated database, settings, and media
backups and reported a healthy `cemetery_mapping_test` database, **219 verified
runtime files**, **zero API restarts** during verification, and account and
media preservation. The schema was already current.

Signed-in Chrome verified G-72's PDF upload and byte-for-byte download,
automatic **Deed on file** status in both views, and the saved values in both
exception forms. The synthetic attachment was soft-deleted after verification.
[Combined TEST browser verification](release-status.md#g-72-deed-and-exception-verification-on-d85e36f)

The private recovery set is `backups/20261127T192327Z-d85e36f54cf2-e1c5dd53`
on the hosted TEST server.

## November 27, 2026: 079eaa3 deployment

Hosted TEST advanced from `f85bcfd` to main commit
**`079eaa3688aa619fc378e9b1d7da166c8ed9a75e`** (version **0.3.0**), built at
**`2026-11-27T16:33:13Z`**. The deployer validated backups, confirmed that the
schema was current, and verified a healthy `cemetery_mapping_test` database,
**217 runtime files**, **zero API restarts** during verification, and account
and media preservation.

Signed-in Chrome showed G-72's approved burial and flush-marker limits on the
Overview. An authorized admin opened both forms and verified the saved
values and deed reference. The forms were left unsaved.
[Combined TEST browser verification](release-status.md#g-72-overview-and-edit-forms-on-079eaa3)

The private recovery set is `backups/20261127T163313Z-079eaa3688aa-66ed442b`
under the hosted application root.

## November 27, 2026: f85bcfd deployment

Hosted TEST advanced from `39fe172` to main commit
**`f85bcfd1907b2e474127a66c55f838d01ae71900`** (version **0.3.0**), built at
**`2026-11-27T16:22:52Z`**. The deployer validated backups, confirmed that the
schema was current, and verified a healthy `cemetery_mapping_test` database,
**217 runtime files**, **zero API restarts** during verification, and account
and media preservation.

Signed-in Chrome showed G-72's approved limits on the Overview and let an
authorized admin open both prefilled edit forms. The forms were left unsaved.
[Combined TEST browser verification](release-status.md#g-72-overview-and-edit-forms-on-f85bcfd)

The private recovery set is `backups/20261127T162252Z-f85bcfd1907b-2230c54b`
under the hosted application root.

## November 27, 2026: 39fe172 deployment

Hosted TEST advanced from `bec999b` to main commit
**`39fe17262f2b0dd30c4fc50f3f704271f15a1a37`** (version **0.3.0**), built at
**`2026-11-27T16:06:48Z`**. The deployer validated backups and confirmed the
schema was current before cutover. The origin reported the exact revision
and a healthy `cemetery_mapping_test` database. Verification covered **217
runtime files**, recorded **zero API restarts** during verification, and
confirmed account and media preservation.

Signed-in Chrome showed both G-72 deed exceptions on the gravesite Overview.
An authorized admin opened both edit forms directly from the Overview and
confirmed the saved values and written approval reference. The forms were
left unsaved. [Combined TEST browser verification](release-status.md#g-72-overview-and-admin-edit-verification)

The private recovery set is `backups/20261127T160648Z-39fe17262f2b-70c48505`
under the hosted application root. The release report is in the corresponding
staging directory.

## November 27, 2026: 812f5af deployment

Hosted TEST advanced from `8aaddef` to main commit
**`812f5af3a689acc90112fab931338b3c9c51fc30`** (version **0.3.0**), built at
**`2026-11-27T15:11:38Z`**. The deployer validated the database backup,
rehearsed Liquibase changeset **526** on an isolated database copy, and applied
it before cutover. The rehearsal exercised adding and updating exceptions and
rejecting stale and unauthorized changes.

The hosted origin reported the exact revision and a healthy
`cemetery_mapping_test` database. Verification covered **217 runtime files**,
recorded **zero API restarts**, and confirmed account and media preservation.
Signed-in Chrome showed G-72's Council-approved deed limits in **Admin →
Policies → Gravesite exceptions**.
[Combined browser verification](release-status.md#g-72-signed-in-verification)

The private schema backup is `backups/20261127-hosted-test-919-schema` and the
application recovery set is `backups/20261127T151138Z-812f5af3a689-8435b41a`
under the hosted application root.

## November 24, 2026: d2d01cc deployment

Hosted TEST advanced from `8ea222b` to main commit
**`d2d01cc81eb9bea3093ec92b183d8ec2cb22fdb4`** (version **0.3.0**), built at
**`2026-11-24T21:59:31Z`**. The deployer validated backups of the TEST database,
application settings, and media before switching the API and frontend. The
schema was already current.

The origin reported the exact commit and a healthy `cemetery_mapping_test`
database. Verification checked **216 runtime files**, recorded **zero API
restarts**, and confirmed account and media preservation. The public HTTPS
request-access page returned **HTTP 200**.

The private recovery set is `backups/20261124T215931Z-d2d01cc81eb9-78bd2fa0`
under the hosted application root. The release report is in the corresponding
staging directory. [Combined TEST verification](release-status.md#november-24-2026-d2d01cc-deployed-to-local-and-hosted-test)

## November 24, 2026: 8ea222b deployment

Hosted TEST advanced from `ee464fa` to main commit
**`8ea222b320b1dc4656b3812b3101014e39e6c80f`** (version **0.3.0**), built at
**`2026-11-24T21:27:29Z`**. The deployer validated backups of the TEST
database, application settings, and media before switching the API and
frontend. The schema was already current.

The origin reported the exact commit and a healthy `cemetery_mapping_test`
database. Verification checked **216 runtime files**, recorded **zero API
restarts**, and confirmed account and media preservation. The public HTTPS
request-access page returned **HTTP 200**.

The private recovery set is `backups/20261124T212729Z-8ea222b320b1-79efda70`
under the hosted application root. The release report is in the corresponding
staging directory. [Combined TEST verification](release-status.md#november-24-2026-8ea222b-deployed-to-local-and-hosted-test)

## November 24, 2026: ee464fa deployment

Hosted TEST advanced from `f98e86a` to main commit
**`ee464fa20c8d0600e74a985e61bd5d1ba08d6b47`** (version **0.3.0**), built at
**`2026-11-24T21:08:10Z`**. The deployer validated backups of the TEST database,
application settings, and media before switching the API and frontend. The
schema was already current, and the database and tunnel stayed running.

The origin reported healthy TEST on `cemetery_mapping_test` and returned the
exact commit and build time. Verification checked **216 runtime files**,
recorded **zero API restarts**, and confirmed account and media preservation.
The public HTTPS request-access page returned **HTTP 200**.

The private recovery set is `backups/20261124T210810Z-ee464fa20c8d-dd3f8212`
under the hosted application root. The release report is in the corresponding
staging directory. [Combined TEST verification](release-status.md#november-24-2026-ee464fa-deployed-to-local-and-hosted-test)

## November 24, 2026: f98e86a deployment

The release advanced hosted TEST from `aa4b0b7` to
**`f98e86a2d045f19142ae4fd553212fc14b849f63`** (version **0.3.0**), built at
**`2026-11-24T17:01:07Z`**. The exact commit passed
[main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/45441361249).
Liquibase validated the existing schema. The deployer backed up the database,
application/settings and media, verified the candidate API, then switched API
and web while the database and tunnel stayed running.

The origin reported healthy TEST on `cemetery_mapping_test` with the expected
revision and build time. The served frontend matched the release manifest.
Verification checked **216 runtime source files**, **zero API restarts**, and
preservation of accounts, media and protected settings. The public HTTPS
request-access page returned **200**. Anonymous identity and original/preview
media requests returned **401** at the hosted origin.

The deployed Linux API image generated a **480 × 360 JPEG preview** from an
existing **9,086,251-byte** original. The preview was **53,152 bytes**, matching
the local TEST smoke result. The follow-up signed-in Chrome check rendered
**IMG_6678.jpeg** for **TLC-HS-0573** in hosted TEST and returned **200** for
its thumbnail request. The combined browser record lists gallery transfer sizes,
median first-open and reopen timings, and the measurement method for both TEST
environments. [Signed-in gallery verification](release-status.md#signed-in-gallery-verification)

The private hosted recovery set is
`backups/20261124T170107Z-f98e86a2d045-d6b4dc31` under the hosted application
root. The release report is in the corresponding staging directory.
The [combined TEST verification](release-status.md#november-24-2026-f98e86a-deployed-to-local-and-hosted-test)
records local recovery and post-cutover parity.

## November 23, 2026: G-0001 shared-boundary placement

The owner confirmed moving **G-0001** north onto the shared east–west boundary
between **G-1 and G-2**, **0.3 feet east along the boundary from its western
corner**. Stored plot IDs are `G-001` and `G-002`. DEV, local TEST and hosted TEST
received the same geometry: longitude **-80.07968915608267**, latitude
**40.60137031730726**. This is an owner-requested correction, not a survey claim.

Full database backups were validated before mutation. Each target passed a
rollback rehearsal before the guarded one-row update. The shared boundary and
old marker position were checked against the captured before-state. Audit and
native constraints remained enabled. The timestamp trigger was temporarily
suspended inside the transaction to store the same update time across targets,
then restored and independently verified enabled.

Independent saved-state verification completed **2026-11-24T00:29:51Z**
(November 23, **7:29:51 p.m. EST**):

- All three environments measured **0.3 feet** from the western junction and
  **zero distance** from the shared boundary, with identical marker geometry.
- Only marker geometry, latitude, longitude and update timestamp changed.
  Grave polygons and existing marker/grave/burial links remain unchanged;
  this move did not add or remove a relationship.
- Other marker details, all other marker records, existing audit history and
  **16 protected tables** were preserved. Each database received **one
  attributed marker-update audit event** recording the owner's placement request.
- DEV and both TEST APIs remained healthy. No application code, release identity,
  migration or user/access configuration changed.

Private local recovery directory: `db/backups/20261123-g0001-boundary-move/`.
Private hosted recovery directory:
`/srv/nhcemeteries/backups/20261123-g0001-boundary-move/`.
The retained artifacts include validated pre-move dumps, before-state geometry,
guarded SQL, rehearsal/apply evidence and saved-state verification; the local
`verification.json` is the consolidated result. No private artifacts are in Git.
Use a reviewed coordinate-only forward correction for later evidence, retaining
relationships and audit history; a full restore must account for subsequent TEST
edits and each environment's users. Fresh interactive browser checks were not
part of this verification. See the [release-status summary](release-status.md#november-23-2026-g-0001-shared-boundary-placement-verified).

## November 23, 2026: stale inspection-photo association correction

User-authorized correction soft-deleted the stale **TLC-HS-0573 / IMG_6677.jpeg**
inspection-photo association in **DEV, local TEST and hosted TEST**. The photo
and marker-photo link were already soft-deleted on November 12 with the reason
“Replacing incorrect photo,” while their October 21, 2026 inspection association
remained active. This was the single known exception retained during the sync
below.

Each database received a validated full backup and a rollback rehearsal before
its guarded one-row update. The association remains stored with its ID, marker,
media, inspection, face, phase and creation details preserved. Only `deleted_at`
and `updated_at` changed, identically across the three environments, to
**2026-11-23T19:47:47.838474Z** (2:47:47 p.m. EST). Audit triggers stayed enabled,
and each database received **one attributed soft-delete audit event** with the
user-authorized correction reason. Existing association audit history was retained.

Independent verification completed **2026-11-23T19:49:02Z** (2:49:02 p.m. EST):

- The retained soft-deleted association rows match across all three environments.
- Original association details and photo/link/inspection history are preserved;
  all other photo contexts are unchanged.
- The original photo file remains present and its SHA-256 matches the pre-fix
  value in local and hosted storage.
- **Zero active photo-link inconsistencies** remain under the checked active
  media/link, inspection and face-reference rules in any environment.
- DEV and both TEST APIs report healthy database connectivity.

No application release, migration, user/access setting or environment
configuration changed. This targeted data correction resolves the sync's known
exception; it does not claim a general data-quality audit or fresh interactive
sign-in, invitation, Turnstile or offline-field verification.

Protected local recovery directory: `db/backups/20261123-stale-photo-context/`.
Protected hosted recovery directory:
`/srv/nhcemeteries/backups/20261123-stale-photo-context/`.
They retain pre-fix database backups and before-state evidence; the guarded SQL,
rehearsal/apply logs and verification results are retained locally, with hosted
SQL/apply evidence also on the host. The local `verification.json` records the
independent three-environment result. Private artifacts are outside Git.

For recovery, retain the existing deleted photo/link state and inspection
history. Reversing this correction would reactivate the stale association and
reintroduce the inconsistency; any reviewed recovery should account for later
edits and preserve each environment's users and audit history. See the
[combined verification record](release-status.md#november-23-2026-stale-inspection-photo-association-resolved).

## November 23, 2026: DEV-authoritative data and media sync

Following the code deployment below, user-authorized reconciliation made DEV
authoritative for local and hosted TEST business records and media. Verification
completed **2026-11-23T19:41:54Z** (2:41:54 p.m. EST): all **22,113 full rows in
78 business tables** match across the three environments, including canonical
IDs, timestamps, nested JSON, deleted/history records and exact EWKB geometry
bytes. Final independent snapshots found zero business-table differences. A
hosted JSON-only follow-up copied DEV's numeric representation for 393 marker
records (for example, `90.0` rather than `90`), making full-row text hashes match
as well as the underlying values. It passed rollback rehearsal before commit.
The 78-table import excludes the protected tables below and the extension-owned
`spatial_ref_sys` catalog; all **8,500** catalog rows also matched unchanged.
This narrower counting boundary differs from the older November 11 totals.

### Backups, rehearsal and preservation

- Full database dumps for DEV and both TEST environments were taken and validated
  before mutation. Local media received an APFS clone backup; hosted media received
  a hard-link snapshot, with new files published separately so old backup bytes
  remained unchanged. Configuration backups and hashes were retained.
- Both TEST transactions passed rollback and committed rehearsals on isolated
  restores. Live application used final target backups and before-state assertions,
  verified all **167 native foreign keys**, kept audit triggers active, and restored
  suspended non-audit triggers. Independent final checks confirmed original
  trigger state, user/access records and existing audit history were preserved.
- The **12 protected tables** were `app_users`, `app_user_activity`,
  `app_user_cemetery_access`, `access_requests`, `field_operations`, `audit_events`,
  `system_events`, `databasechangelog`, `databasechangeloglock`, `app_roles`,
  `audit_retention_policies` and `system_event_retention_policies`. Existing TEST
  identities, memberships, access settings, receipts, migration metadata and
  configuration were retained. Referenced DEV user IDs already existed in each
  target, so no identity or permission remapping was needed.
- Existing audit rows remain intact. The business imports appended **6,818 audit
  events in local TEST** and **423 in hosted TEST**, with the explicit authorized
  sync reason. DEV's data and media independently verified unchanged.

### Media and application verification

All **789 originals**, totaling **7,651,886,763 bytes**, match by size and SHA-256.
Hosted TEST received **34 files** totaling **325,818,358 bytes**. Its one extra
TEST-only file was moved to `quarantined-media` in the protected backup directory;
all pre-existing file bytes remain in the verified `media-before` snapshot.
Local DEV and TEST already shared their media directory, so no local publication
was required. The running hosted API user (UID **1000**) can read all 789 files.

Both TEST APIs are healthy; anonymous map requests return **401**, and hosted
HTTPS request-access returns **200**. Restricted runtime reads match DEV's
**692 active burials, 568 markers and 761 media assets**. Local TEST remains on
ports **5174/3003**; DEV's running services and data were preserved. Hosted API/web
were paused for the main sync and restarted, with a further API restart for the
numeric-format follow-up. The database and tunnel were left running.

This operation changed no application code, release metadata or schema version.
Hosted TEST remains v0.3.0 at `f4debd575c74e9b96dcb2205e60b514077697566`, built
`2026-11-23T19:06:14Z`, schema **523**. PostgreSQL remains **18.6** everywhere;
DEV/local TEST retain PostGIS/topology **3.6.4**, while hosted TEST retains
**3.7.0** and legacy TIGER **3.6.4**. Environment-specific accounts, operational
history, migration execution metadata and extension versions remain separate.

At sync time, DEV's **one active photo context without an active media link** was
preserved exactly. The initial isolated check exposed it, and the sync then
required the same exception set with no additions; its inspection/face references
remain valid. This was a pre-existing source-data issue. The later
[targeted correction](#november-23-2026-stale-inspection-photo-association-correction)
resolved it in DEV and both TEST environments.
No fresh interactive login, invitation delivery, real Turnstile submission,
physical offline field validation or STAGE/PRODUCTION deployment is claimed.

### Recovery evidence

Protected local directory: `db/backups/20261123-dev-test-sync/`.
Protected hosted directory: `/srv/nhcemeteries/backups/20261123-dev-test-sync/`.
They retain validated database dumps, media/configuration snapshots, source and
target before-state records, rehearsal/apply logs, exact geometry/JSON checks and
final comparisons. The local `sync-verification.json` is the consolidated result.
No dumps, records, credentials or other private evidence are included in Git.

The hosted `database-before.dump` and `database-final-before.dump` precede the
business sync; `database-before-json-format.dump` already includes that sync and
precedes only the numeric-format follow-up. Preserve subsequent TEST edits and
the target's user/access state during recovery. Shared local media and hard-linked
hosted backups require care: never edit backup-linked file bytes in place.

See the [combined release-status record](release-status.md#november-23-2026-dev-data-and-media-synced-to-both-test-environments)
for the complete parity boundary and verification scope.

## November 23, 2026: main revision deployment and migration 523

Deployed CI-verified main commit
**`f4debd575c74e9b96dcb2205e60b514077697566`**
([PR #894](https://github.com/scpeterson/CemeteryMapping/pull/894)) using
`npm run deploy:test -- --ref f4debd575c74e9b96dcb2205e60b514077697566`.
The previous hosted revision was `f08cc5987ad4dde6b5bd53153c1b2c1acff045e0`.
Version remains **0.3.0**, with build time **2026-11-23T19:06:14Z**
(November 23, 2:06:14 p.m. EST). This deploys a main revision rather than the
immutable v0.3.0 tag.

Before code deployment, migration **523-non-interred-inscription-capacity**
passed an isolated restore of a validated live database dump, apply, rollback,
reapply and Liquibase validation. After applying 523 to live TEST, all **89
original public tables**, excluding Liquibase metadata, retained their row
counts and content fingerprints, matching the rehearsal preservation result.
No cemetery records were edited by the migration. Restricted API grants were
refreshed using existing host credentials; the rehearsal database was removed.

The code deployment applied no further migrations. It validated schema status,
backed up database/application/settings/media, built the committed Dockerfile
and verified the candidate before switching API/web. Database and tunnel stayed
running. Final results:

- API health reports TEST, `cemetery_mapping_test`, and the exact version/SHA/build.
- Release manifest hashes match; **215** `server/` and `shared/` runtime files
  also match inside the API container.
- Auth0 and restricted database access remain active. The runtime user is `node`,
  its environment file is mode **0600**, and API restart count is **zero**.
- Accounts, media inventory and protected settings passed preservation checks;
  runtime configuration changed only for release identity.
- Nginx configuration validation passed, the served request-access frontend
  matched the release hash, and its public HTTPS URL returned **200**.
- Anonymous `/api/me` and cemetery-map requests returned **401**.

Private pre-migration dump, migration logs and preservation evidence remain in
`/srv/nhcemeteries/staging/schema523-20261123`. The deployment report is retained
in `staging/20261123T190614Z-f4debd575c74-831b2aef`, with recovery material under
`/srv/nhcemeteries/backups/20261123T190614Z-f4debd575c74-831b2aef`.
These paths identify protected host evidence, not repository artifacts.
The code-cutover database backup already includes migration 523; reverting code
does not revert it. Review subsequent TEST writes before any schema rollback or
restore, using the separately retained pre-migration material where appropriate.

Local TEST was independently upgraded through migrations 521–523 and started on
ports **5174** (built frontend) and **3003** (API), preserving DEV's existing
services. Its six burial integration checks passed. See the
[combined verification record](release-status.md#november-23-2026-local-and-hosted-test-deployment-verified)
for local backup, service lifetime and authentication verification limits.
No new interactive hosted login, invitation delivery, real Turnstile submission,
physical offline field validation or STAGE/PRODUCTION deployment was verified.

## Availability and cost

The accepted setup keeps hosted TEST available independently of the developer's
Mac. No scheduled shutdown or automatic snapshot-and-recreate workflow is
currently configured.

DigitalOcean's bundled-plan CPU Droplets continue to incur compute charges when
powered off; billing ends when the Droplet is destroyed. Stopping Docker services
or scheduling a nightly shutdown therefore does not reduce those charges. See
[DigitalOcean's billing rules](https://docs.digitalocean.com/products/droplets/details/pricing/).

Two possible cost reductions remain options, not adopted operating procedures:

- For frequent testing, measure CPU, memory, and disk usage to assess whether a
  smaller continuously running Droplet can support the API and PostgreSQL/PostGIS.
- For long gaps between testing, retain a snapshot and destroy the Droplet, then
  create a replacement from that snapshot when testing resumes. Snapshot storage
  remains billable, as do any other retained paid resources. DigitalOcean lists
  Droplet snapshots at $0.06 per GB per month as of September 28, 2026; verify
  [current snapshot pricing](https://docs.digitalocean.com/products/snapshots/details/)
  before estimating savings. This requires a restore and verification period
  before testers can use the site again.

Before adopting snapshot-and-recreate, verify a restore procedure that preserves
the current TEST database, uploaded media, deployment settings, and credentials.
Keep a logical database backup and a separate copy of media outside the Droplet;
shut down cleanly before taking the final snapshot, and confirm that the snapshot
will be retained when deleting the server. Account for any separately attached
storage. On recreation, restore the Cloudflare Tunnel connection and verify
database health, Access protection, Auth0 login, map records, and photos using the
checks below. Update ADR 0073 and this runbook if the availability model or server
sizing changes.

## Deployment files

Place a selected source revision and a TEST frontend build in
`/srv/nhcemeteries/app`. Run Compose from `deploy/test` in that directory.
Include the `shared/` source directory in the release archive alongside `server/`.
The API imports shared normalization modules at runtime; the Dockerfile and its
allowlist in `deploy/test/Dockerfile.dockerignore` must both include `shared/`.
Missing shared modules can prevent the API from starting.

Create `.env` containing distinct, fresh `POSTGRES_PASSWORD` and
`CEMETERY_API_PASSWORD` secrets and `runtime.env` containing
`AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `GIT_SHA`, and `BUILD_TIME`. Restrict both files
to the host administrator. Optional Auth0 Management API credentials must be
scoped to the TEST tenant. Never copy a DEV database password to the host.

### Cloudflare Access synchronization setup

Follow the [hosted TEST token, Access group, activation and verification checklist](cloudflare-access-sync.md#one-time-hosted-test-setup)
for the optional approved-user synchronization added in PR #972. It covers the
exact dedicated group name, account-scoped token permissions, protected runtime
file, initial disabled configuration, migration 528 and API recreation, followed
by fresh sign-in and approval/deactivation/reactivation checks. Retain separate
administrator access and review all active accounts before enabling. Hosted TEST
was activated and verified on December 10; see the [deployment results](#december-10-2026-baa797b-deployment-and-cloudflare-access-activation).
The checklist still applies to a new environment; merging documentation alone
does not activate an integration.

### GeoNames location search

Birth and death location searches require the backend's GeoNames configuration.
Add this setting to the host's protected `deploy/test/runtime.env`:

```env
GEONAMES_USERNAME=cemetery_app_geoname
```

The account must have its email confirmed and **Free Web Services** enabled on
the [GeoNames account page](https://www.geonames.org/manageaccount). Registration
alone is insufficient. See [account setup and troubleshooting](https://github.com/scpeterson/CemeteryMapping/blob/main/README.md#birth-and-death-location-setup-geonames).

After editing the file, run the following from the host's `deploy/test` directory
to load the changed container environment:

```bash
docker compose up -d --no-deps --force-recreate api
```

A plain container restart does not load changes to `runtime.env`. No frontend
rebuild is needed. Ensure outbound HTTPS to `secure.geonames.org` is available,
then verify a `Pittsburgh` search in the burial editor with a power-user or admin
account. Select a result and save the burial to verify the complete workflow.

### Hosted frontend configuration

Keep the hosted SPA's `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`,
`VITE_AUTH0_AUDIENCE`, and `VITE_AUTH0_SCOPE` in ignored
`deploy/test/frontend.env`. Build in a subshell with
`(set -a; . deploy/test/frontend.env; set +a; npm run build:test)` so hosted
values override the local TEST SPA configuration in `.env.test.local` without
changing DEV. Add only `https://test.nhcemeteries.org` to the hosted TEST SPA's
allowed callback URLs, logout URLs, and web origins.
The API must use `AUTH_MODE=auth0`; Compose enforces this setting.

Use a dedicated TEST Auth0 tenant, never the DEV tenant. The hosted SPA uses
only its hosted origin. Local interactive TEST needs its own SPA client in the
TEST tenant with localhost callbacks; automated tests continue using their
explicit test authentication configuration. STAGE and PROD each require their
own tenant, audience, clients, users, credentials, database, and media storage
before deployment. Do not copy authentication settings between environments.

When switching identity tenants, back up the database and deployment settings,
disable inherited `app_users` mappings, then deploy the new frontend domain,
client ID, audience, and matching API issuer/audience together. Verify each new
TEST identity before linking its subject and reactivating approved access.
Existing DEV passwords and role assignments are not migrated automatically.

Create the database first with `docker compose up -d db`, restore an approved
custom-format dump using `pg_restore --no-owner --no-privileges`, and copy the
matching media to `/srv/nhcemeteries/media` (owned by UID 1000). Ensure the
required schema changeset exists, then run
`docker compose exec -T db sh /usr/local/bin/configure-api-role.sh`
before starting `docker compose up -d api web`.
For the initial restore, use an empty database created from `template0`; the
image’s preinstalled PostGIS/tiger objects can conflict with a complete dump.
The restore is only for initial deployment, never a routine code update.

### Upgrade an existing deployment to restricted API credentials

Back up first. Add a new, distinct `CEMETERY_API_PASSWORD` to the administrator-only
`.env` file. Run `docker compose up -d db` to load the new environment and mounted
role setup script (this preserves the database volume). Run the role setup command
above, then rebuild/recreate the API with `docker compose up -d --build api`.
The API now connects as `cemetery_api`; `cemetery_app` remains the administrative
account for migrations, restores, and backups. Never supply its password to the API.
Run the role setup script again after every migration or restore to grant access to
new application tables. It is repeatable and does not change application records.
No default grants are used, so newly created tables remain inaccessible until this
explicit step. Verify map reads, an authorized edit, photo access, and audit events
after switching credentials. Other hosted environments must use the same separation.

Configure the Cloudflare tunnel route to `http://127.0.0.1:8080`, with a final
404 catch-all. Protect the entire hostname with Access before adding its DNS
route. Store the connector token in ignored `tunnel-token`; make it readable
only by the cloudflared container user (UID/GID 65532, mode 0400), with
`/srv/nhcemeteries` restricted to the host administrator (mode 0700).
Start it with `docker compose --profile tunnel up -d tunnel`.

## Updating the cloudflared connector

The `nhcemeteries-test` connector runs in Docker on the TEST host. Updating a
Mac installation does not update this container. Docker updates require pulling
and recreating the container, as described in
[Cloudflare's update guide](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/update-cloudflared/).
The Compose file pins cloudflared 2026.12.1 by digest, retaining the
[eMudhra certificate security update](https://blog.cloudflare.com/emudhra-certificate-compromise/).

For future upgrades, review and update the pinned image first. On the TEST host,
from `/srv/nhcemeteries/app/deploy/test`, start a temporary replica with the new
image and the existing token file. Keep the token owned by UID/GID 65532 with
mode 0400, including when copying it during application releases. Do not print
the token or put it in arguments:

```sh
docker compose --profile tunnel pull tunnel
docker run -d --name nhcemeteries-test-tunnel-upgrade --restart unless-stopped \
  --network host -v "$PWD/tunnel-token:/run/secrets/tunnel-token:ro" \
  cloudflare/cloudflared:2026.12.1@sha256:f982e967f083fdb1c6da08954f21e839e117c269f914ec84bfb364f944788cc7 \
  tunnel --no-autoupdate --metrics 127.0.0.1:20246 run \
  --token-file /run/secrets/tunnel-token
curl -fsS http://127.0.0.1:20246/ready
```

Wait for four ready connections before replacing the original connector. Both
replicas reach the same loopback origin and use the existing remotely managed
routes. With the temporary replica connected:

```sh
docker compose --profile tunnel up -d --no-deps --force-recreate tunnel
curl -fsS http://127.0.0.1:20241/ready
docker compose exec -T tunnel cloudflared --version
curl -fsS -o /dev/null https://test.nhcemeteries.org/request-access
docker stop --time 40 nhcemeteries-test-tunnel-upgrade
docker rm nhcemeteries-test-tunnel-upgrade
curl -fsS http://127.0.0.1:20241/ready
```

Remove the temporary replica only after the new primary has four ready
connections and the public page succeeds. If the primary fails, keep the patched
replica running while correcting the primary. A replica on the same host covers
the connector restart; it does not provide host redundancy. Existing long-lived
connections may need to reconnect when their connector stops.

The primary metrics/readiness listener binds only to `127.0.0.1:20241`. Compose
allows 40 seconds for shutdown so cloudflared can use its 30-second grace period.
The current origin is `http://127.0.0.1:8080`, so it has no HTTPS origin certificate
to replace. If HTTPS origins are introduced, check their certificate chains
before trust-store upgrades and retain certificate verification. Application
code releases leave the tunnel service running; connector upgrades are separate.

## Verification and updates

Install `deploy/test/backup.sh` as `/usr/local/sbin/nhcemeteries-test-backup`
together with the Python retention manager as described in the
[encrypted backup and retention runbook](backup-retention.md). The daily job
creates a validated custom-format database dump and encrypted Spaces backup.
Local dumps older than 14 days are removed only after verified offsite readback.
Provider snapshots supplement logical backups; both remain in the same provider
account. Keep the encryption password separately from the host.

- `docker compose ps` must show healthy database and running application services.
- Check `http://127.0.0.1:8080/api/health` from the host and confirm TEST metadata.
- Direct external access to ports 5432, 3001, and 8080 must be blocked.
- An unauthenticated browser can load `/request-access` and its `/assets/*` files
  and POST `/api/access-requests`. All other application paths remain behind
  Cloudflare Access. Verify the approved email can sign in and another email cannot.
- Auth0 login must return to the TEST hostname and resolve to an active
  `app_users` record with the intended role.
- Check a map record and protected photo through the public hostname.
- Record `docker image inspect` repository digests with the release metadata.

Before updates, make a logical database backup and retain the current release
and matching media. Build a new release without altering persisted data. Apply
reviewed migrations deliberately, then check health and browser access. Code
rollback does not undo database migrations; use their reviewed rollback or
forward-fix procedure. Changesets 461–472 have empty rollback actions and require
pre-migration backup recovery or a reviewed forward fix; Liquibase rollback alone
does not restore their data. Rehearse recovery on an isolated copy and account for
subsequent TEST edits before restoring a backup. See [rollback and backup recovery](https://github.com/scpeterson/CemeteryMapping/blob/main/db/README.md#rollback-and-backup-recovery).
Never use `docker compose down -v` on this host.

## Tester access and DEV data refreshes

Send potential testers `https://test.nhcemeteries.org/request-access`. A global
Admin reviews requests under **Admin → Users**. To permit Trinity editing, select
**Power user** and assign **Trinity Lutheran Church Cemetery** before saving.
Read-only testers also require a cemetery assignment. Every non-admin account
requires an assignment on creation and update; system admins remain exempt.
The tester edits the hosted TEST copy, not DEV or the future production database.
Configure [Cloudflare Access synchronization](cloudflare-access-sync.md) to add
approved active users automatically, or add the email to the existing allowlist
while synchronization is disabled;
application approval does not yet synchronize that list.

As verified on September 29, 2026, hosted TEST has Auth0 account provisioning
enabled with a TEST-only Management API client scoped to `read:users` and
`create:users`. Its credentials and database connection are configured in the
host's protected `runtime.env`, along with `AUTH0_PASSWORD_RESET_CLIENT_ID` for
the hosted TEST SPA. Admin → Users can find or create an approved tester's
Auth0 identity when the Auth0 user ID is left blank. See
[Requesting and Approving Access](access-requests.md) for the full workflow.
Password-setup email configuration is enabled, but delivery has not yet been
verified with a real tester. Confirm receipt and successful password setup with
the first tester; finding an existing identity does not resend the invitation.

Public routing exceptions must be limited to `/request-access`,
`/request-access/`, `/assets/*`, and `/api/access-requests`. The submission endpoint
has an Nginx per-visitor limit and a second API process limit. The origin listens
only on loopback; the visitor header used by Nginx is supplied by Cloudflare.
Do not open `/api/*` or `/media/*` publicly. Hosted TEST implements these exceptions
with the **North Hills TEST public request resources** Access application and a
reusable Bypass policy; the original whole-host allowlist remains in place.
Because Access path destinations also match descendants, Nginx rejects unused
subpaths beneath the form and submission endpoint.

A code deployment preserves TEST users, cemetery assignments, access requests,
and cemetery edits, except for changes explicitly made by reviewed migrations.
A DEV cemetery-data refresh is a separate, deliberate operation: replacement
cemetery records may overwrite tester edits. A full DEV database restore would
also overwrite TEST's `app_users`, `app_user_cemetery_access`, and `access_requests`.
Auth0 TEST identities live outside PostgreSQL and survive, but their application
access would be lost or replaced with incorrect DEV identity mappings.

There is not yet an automated refresh that preserves TEST identities. Before any
refresh, back up the complete TEST database and media, retain TEST-specific users,
roles, active flags, cemetery assignments, access requests and their audit history,
and verify cemetery IDs still match the assignments after replacement. Use a
reviewed data-only refresh or a tested preservation/restore procedure; do not run
a whole-database DEV restore as a routine release. Verify the same TEST accounts
can sign in with the same cemetery permissions before reopening the site.

### Resolving the September 2026 Mashey prerequisite

The older hosted TEST snapshot stored Mary's surname as `Mashey/Gollmar` with an
empty maiden name. Her existing burial and marker link were present; migration
415 correctly refused to split the graves because it expected `Mashey` and
`Gollmar` in separate fields. The failed transaction changed no cemetery data.

Migration 417 normalizes only that known imported name, matching the approved DEV
record. The root changelog deliberately includes 417 **before** the unchanged 415
changeset. Already-split databases are left alone, and environments without the
Trinity source are skipped. Unexpected or conflicting records still stop with a
prerequisite error; do not mark 415 executed or bypass its assertions.

Back up TEST, rehearse the full changelog against a copy, then run the normal
root changelog update. Verify Mary in B-0103A north of Amos in B-0103, their fixed
shared marker, unchanged neighboring graves and personal dates, and unchanged
TEST users, assignments, requests, photos, and roles. Rerun API grants and confirm
Liquibase reports no pending changes. This targeted repair is not a DEV database
refresh and does not replace TEST identity mappings.

Completed on September 29, 2026 after merging
[PR #589](https://github.com/scpeterson/CemeteryMapping/pull/589): the full
changelog was rehearsed against an isolated copy, a fresh hosted backup was
taken, and migrations 417 and 415 were applied to TEST. Verification confirmed
Mary in B-0103A, Amos in B-0103, their shared marker links, and preservation of
TEST users, assignments, access requests, photos, and unrelated cemetery data.
API grants were reapplied, the API health check passed, and Liquibase reported
no pending changes at that verification. No DEV cemetery-data refresh was run.

## September 30, 2026 DEV data refresh

At the owner's request, hosted TEST cemetery data and media were replaced from a
consistent DEV snapshot, discarding TEST cemetery edits. The source revision was
`f95df46` (PR #598), with migrations 418–422 already applied in DEV. The restored
TEST database now includes those migration records and the final lot placements;
these migrations were not rerun over the restored snapshot.

This was a data/media refresh, not a code deployment. At that refresh, API/frontend
release metadata remained `d82e8e5`, built September 29. The October 10 security
deployment below supersedes that code-release status. TEST Auth0 configuration, the
Cloudflare gateway, and protected runtime settings were retained.

Before cutover, a separate database was restored from `template0` using
`--no-owner --no-privileges`. TEST users, cemetery assignments, access requests,
audit history, system events, and retention settings were preserved. DEV identity
mappings were disabled before reinstating the exact TEST records; no DEV identity
was granted active TEST access. Every foreign key was checked explicitly after
preservation, and restricted API grants were refreshed. The media copy was staged
and checksum-compared before switching paths.

During a brief API/web stop, a final TEST backup and fresh access-record export
were taken. The databases and media directories were swapped, then API and web
containers were recreated to bind the refreshed media directory. The prior TEST
database and media remain available for rollback, alongside validated database
backups. Account-specific backup locations are recorded in the private operations
repository; they contain private data and must stay outside Git.

Verification on September 30 by Codex confirmed:

- Counts and full row-content hashes match DEV for all 70 domain tables checked.
- All 498 active media references resolve, and the API can read their files.
- Both active TEST users, the cemetery assignment, and both access requests were
  preserved exactly, including roles, active flags, identity subjects, and timestamps.
- The recent lots are present; TLC-HS-0138 and TLC-HS-0139 remain strictly inside B-1.
- Database health passes and the API remains in Auth0 mode using restricted credentials.
- The public request page returns 200; unauthenticated origin map access returns
  401 and Cloudflare redirects protected map requests to its access check.

No fresh interactive Auth0 sign-in or real invitation-email delivery was tested
in this refresh. Existing identity mappings and runtime settings were verified;
confirm those interactive workflows with an approved tester when available.
This one-time preservation/rehearsal procedure does not establish an automated
refresh workflow. Continue to follow the review and backup requirements above.

## Access-request abuse protection

Use [ADR 0088](adr/0088-access-request-abuse-protection.md) and the
[access-request guide](access-requests.md) for the verification contract and limits.
Migration 438 adds only the creation-time index on `access_requests`. It creates
no new table, so existing API table grants continue to apply.

Keep `TURNSTILE_SECRET` and `TURNSTILE_HOSTNAMES=test.nhcemeteries.org` in the
existing protected `deploy/test/runtime.env` (mode 0600). Store the public
`VITE_TURNSTILE_SITE_KEY` and `VITE_TURNSTILE_REQUIRED=true`, together with the
existing TEST Auth0 frontend settings, in ignored `deploy/test/frontend.env`.
Never substitute the public site key for the private secret. A dummy-token
Siteverify probe reporting `invalid-input-response`, without `invalid-input-secret`,
validates the secret; it does not validate the full form flow. Keep secrets out of
command arguments, output, source archives, and issue reports.

Build the frontend from those settings. Preserve database, media, Auth0 settings,
tunnel credentials, and gateway policies. Keep the loopback listeners and
`ACCESS_REQUEST_TRUST_PROXY=loopback`; Nginx must overwrite the visitor header.
If a Content Security Policy is introduced, permit the widget's scripts/frames
from `https://challenges.cloudflare.com` and test it before release.

### Repeatable deployment command

From the repository checkout, run:

```sh
umask 022
npm run deploy:test
```

For a named release, select its immutable tag or full 40-character commit SHA:

```sh
umask 022
npm run deploy:test -- --ref v0.2.0 --prepare-only
npm run deploy:test -- --ref v0.2.0
```

The example tag is usable only after its release is published. `--prepare-only`
performs backups and candidate validation without switching live services. The
subsequent deployment rebuilds and validates the same selected source revision;
it is not promotion of the previously built image. Each build has its own time.
The fetched reference must belong to `origin/main`; version tags must match
their package version. Branch names, abbreviated SHAs and arbitrary Git revision
expressions are rejected. CI must pass for the resolved commit, not a newer main
commit. Candidate and final health check the selected version/SHA/build identity.
Do not use an older tag as a database rollback: schema compatibility still needs
review, and the existing schema validation and recovery safeguards remain active.

Use the standard source-file creation mask so the release archive is readable by
the schema validator and candidate runtime. A restrictive inherited mask caused
the [November 9 pre-cutover failures](#november-9-2026-refactoring-and-draft-recovery-release).
The release workflow separately protects hosted settings and secrets; do not
broaden their permissions to fix source readability.

This is an on-demand release command for the existing hosted TEST host only.
It fetches `origin/main` and, when supplied, the explicit release reference,
requires the selected commit's **Lint, build, and test** check to have passed,
and builds that revision from a clean Git archive. Local
changes, personal media, ignored files and local environment settings are not
part of the release. It does not deploy a feature branch or configure a schedule.

Prerequisites: Node.js 24/npm, Git, authenticated GitHub CLI (`gh`), Python 3.11+,
OpenSSH, and the existing TEST SSH key at
`~/.ssh/nhcemeteries_test_ed25519`. Override the key path with
`HOSTED_TEST_SSH_KEY`; the TEST target and server paths are fixed in the command.
The host needs Python 3.11+, Docker/Compose, curl, and the established protected TEST
settings. No GitHub deployment secrets or changes to Cloudflare are required.

To validate preparation and candidate startup without restarting the live app:

```sh
npm run deploy:test -- --prepare-only
```

Both modes build the frontend using the existing hosted public settings, remove
all environment files from the source archive, verify archive/file hashes after
transfer, and take validated database and application backups. Media recovery
archives are shared through hard links only when their inventory matches and
the retained archive's checksum passes; changed media creates a new snapshot.
Concurrent host deployments are rejected by a lock. A pending migration stops
preparation before cutover: rehearse and apply schema changes using the existing
migration procedure, configure API grants, and rerun the command. This command
never restores, seeds, or migrates the live database.

The API is rebuilt without cache from the committed Dockerfile. A separate
candidate runs its default Node user/command with the existing Auth0 and
restricted database configuration. Checks require ownership/readability of the
mode-0600 environment file and a database-backed TEST health response matching
the selected commit and build time. Candidate failures leave live services alone.

After preparation, the command briefly stops API/web, takes a final database
backup, and checks that media has not changed since its backup. It swaps source
folders while preserving host environment files and the tunnel token (including
UID/GID ownership and modes), recreates
API/web, validates Nginx,
checks release/runtime hashes and account/media preservation, checks anonymous
private-API denial and the public page over local HTTP and hosted HTTPS, and
requires healthy API metadata with zero restarts. Database and tunnel services
remain running. Failed cutover or verification restores the previous application,
settings, and image, then checks the old release's health. Database/media writes
are retained; no database rollback is performed. A failed rollback exits with an
error and retains the recovery materials for operator recovery.

The command prints the release's protected staging and backup paths beneath
`/srv/nhcemeteries/{staging,backups}/`. Read `commands.log`, `candidate.log` on
failure, `preparation.json` after a successful rehearsal, `verification.json`
after deployment, or `rollback.json` after recovery in the
staging folder. Prepare-only mode removes temporary environment files after the
candidate check and requires a fresh command run for deployment. Recovery images,
backups, media snapshots and staging files are retained; review disk usage and
remove obsolete releases explicitly rather than pruning recovery data during a
release. Keep a separate offsite backup as described above.

### Safe release procedure

The command above implements the routine code release steps below. Retain these
steps for rehearsed schema changes and manual recovery.

1. Record the selected source revision, frontend build, image digests, and migration
   scope. Back up the existing database and application/settings. Rehearse the
   selected changelog on an isolated database copy before changing live TEST.
2. Build and fully transfer the release archive before extracting it. Compare
   source/frontend hashes against the completed local release. Do not start
   deployment while the transfer is still running.
3. Preserve protected env files when overlaying source. The Dockerfile uses
   `COPY --chown=node:node server ./server` so private source directory modes do
   not prevent `USER node` from reading routes. Do not solve container read errors
   by making the host's server/database/secret trees broadly readable.
4. Build the API image and verify that the runtime user can import the shared
   module before recreating the service:

   ```sh
   docker compose run --rm --no-deps api node --input-type=module -e "await import('./shared/recordNormalization.mjs'); const {readFileSync} = await import('node:fs'); readFileSync('./db/env/test.env');"
   ```

   The Dockerfile assigns the copied `db/env/test.env` file to the Node runtime
   user, so a source file with mode 0600 remains readable inside the image.
   Preserve the host file's restricted permissions; this ownership change applies
   only to the image. The read check above must not print the file contents.

   CI also runs `npm run test:docker-startup` after migrations and restricted API
   account setup. To repeat locally, start/migrate TEST and run
   `APP_ENV=test npm run db:configure-api` first. The check builds the committed
   Dockerfile in an isolated context with a synthetic mode-0600 env file, verifies
   Node ownership and readability, and checks `/api/health` against the TEST
   database. Credentials stay in a separate private runtime file; no host port
   is published. Temporary containers, image tags, and files are cleaned up.

   A missing-module or permission error must be corrected in the release archive,
   build allowlist, or image ownership before proceeding. Apply only the reviewed,
   rehearsed migration scope.
   Make generated public `dist` directories traversable and files readable by
   Nginx (directories 0755, files 0644); this does not apply to protected settings.

5. Recreate the API after runtime settings change. If `dist` was replaced by a
   directory rename, force-recreate web to bind the new directory:

   ```sh
   cd /srv/nhcemeteries/app/deploy/test
   docker compose up -d --no-deps api
   docker compose up -d --no-deps --force-recreate web
   docker compose exec -T web nginx -t
   ```

   If changing only the mounted Nginx configuration, validate it and reload Nginx
   explicitly; `compose up` can leave an existing web container running with its
   old worker configuration. Keep database and tunnel services running.

6. Confirm healthy TEST metadata, the actual public form/assets, missing/forged
   token rejection without stored rows, anonymous private/admin endpoint denial,
   and a small controlled burst returning 429. Submit a synthetic request with a
   real token, verify replay rejection using a client that keeps tokens private,
   and reject the synthetic request without provisioning an account.
7. Record results and gaps. Remove disposable rehearsal databases and temporary
   credential files after verification; retain protected recovery backups.

### Operating and troubleshooting

- Check **Admin → Users → Access requests** and review pending requests. The queue
  warns at 80% of the 100-per-hour or 200-pending ceilings. Reviewed requests remain
  historical; rejecting one frees pending capacity, not the rolling-hour count.
- Watch Cloudflare rate-limit events, Nginx 429 counts and Turnstile Analytics.
  The [edge burst rule](#november-9-2026-cloudflare-burst-protection) supplements
  the origin controls. API visitor/global rate buckets
  reset on process restart; database capacity limits survive restart. Do not
  restart services to evade limits or create a database log/email per rejection.
- A 403 verification failure can mean a missing/expired/invalid token, wrong secret,
  action/hostname mismatch, or failed outbound Siteverify call. Check configuration
  and connectivity without logging secrets or tokens; preserve fail-closed behavior.
- A 429 can originate at Cloudflare, Nginx, the API attempt limiter, database lock contention,
  or queue/hourly capacity. Honor Retry-After when supplied. Nginx 429 responses
  currently lack that header. Investigate before increasing limits.
- For a 502 after release, inspect API startup and source ownership. For a blank
  public page, check asset hashes, browser errors, readable public assets, and the
  web container's directory mount before changing authentication or gateway rules.
- Prefer a forward fix that keeps verification enabled. Rolling back to a release
  before protection removes verification/capacity controls; if unavoidable,
  temporarily close public submission until a protected release is restored.
  Code rollback does not undo migration 438; the additive index can remain with
  older code. Do not restore a database over later TEST edits as routine rollback.

## October 10, 2026 security deployment

Recorded by Codex from the completed deployment and checks on October 10.
[PR #637](https://github.com/scpeterson/CemeteryMapping/pull/637) added protection
to main. A full current-main rehearsal stopped at the unrelated migration 428
Pfeiffer burial prerequisite; the running database was not changed by that failed
rehearsal. Do not bypass that assertion or mark the migration executed.

The reviewed security-only release in
[PR #638](https://github.com/scpeterson/CemeteryMapping/pull/638) backported the
protection onto the deployed `d82e8e5` code. Its merged source/build identifier is
`21d4e3c55462f443f27ff44437970e978551daa8`. The maintenance branch is
`codex/hosted-test-release`; its selected root adds migration 438 without bringing
in migrations 423–437. This is a reviewed backport, not an instruction to edit the
main changelog or skip failed data migrations in future releases.

Migration 438 was rehearsed and applied. Existing cemetery data, media, TEST
identities, and existing requests were retained. Full main/backport CI passed.
The container source-ownership fix is merged into the hosted branch in
[PR #639](https://github.com/scpeterson/CemeteryMapping/pull/639)
(`295c9b310071c990a12cdeff5a77de2a5ace19de`) and into main in
[PR #640](https://github.com/scpeterson/CemeteryMapping/pull/640). The host includes
that Dockerfile fix; observed API/frontend security build metadata remains
`21d4e3c`, so metadata alone does not identify the build-file follow-up.

Deployment initially exposed source-directory ownership and an incomplete-transfer
asset problem. Both were corrected; all 163 checked server/frontend files then
matched the completed release. API health and public form/assets passed;
anonymous private/admin routes returned 401; missing/forged tokens returned 403
without storing smoke requests; a controlled eight-request burst returned six
403s followed by two 429s. A fresh real Turnstile token submitted successfully;
the synthetic request was rejected and no access was granted.

Live replay validation remains pending because automatic approval review blocked
exporting the captured token as a credential. Automated tests cover replay
failure. Fresh Auth0 sign-in and real invitation delivery were not verified in
this release. Production was not deployed. Preserve the dated distinction between
passed checks and these remaining validation tasks.

## Cemetery assignment audit

After account-data restores or changes to onboarding, check the target application
database in a read-only transaction. Include inactive accounts; system admins are
exempt. Run through the documented database connection for that environment:

```sql
BEGIN READ ONLY;
SELECT u.email, u.display_name, u.role_name, u.is_active,
       count(a.cemetery_id) AS cemetery_assignments
FROM app_users u
LEFT JOIN app_user_cemetery_access a ON a.app_user_id = u.id
WHERE u.role_name <> 'admin'
GROUP BY u.id, u.email, u.display_name, u.role_name, u.is_active
HAVING count(a.cemetery_id) = 0
ORDER BY u.email;
ROLLBACK;
```

Zero rows means every non-admin account has at least one membership. Multiple
memberships are valid and must not be removed to satisfy this audit. Review
unassigned accounts with their administrator, including accounts whose final
membership was removed through Members; account creation/update validation does
not add a database constraint or backfill assignments. Use Admin → Users to add
the intended cemeteries and independently assign each role. Do not infer access
from free-text requests or use `app_users.role_name` to grant one role everywhere.

For each membership, inspect `app_user_cemetery_access.role_name` and `can_edit`;
normal UI writes set readers to false and power users/cemetery admins to true.
The preferred cemetery must remain an active assigned cemetery for non-admins.
The map opens the preferred assignment or falls back to an assignment, and its
header allows switching. An unassigned account has an empty map scope. System
admins open their preferred active cemetery or all cemeteries. These map choices
do not impose a privacy boundary on existing general record reads; scoped writes
and ownership visibility enforce target-cemetery permissions.

Read-only audit on October 17, 2026 found no unassigned non-admin accounts in local
DEV, local TEST, or hosted TEST. Local databases each contained one active admin;
hosted TEST contained one active admin and one active, assigned power user. This
is a dated account-data observation, not confirmation that PR #685 is deployed.
The single-assignment workflow used at that time was superseded by independent
memberships; the current audit above checks for missing memberships only.

## Passageway and recent map changes — release prerequisite

PR #744 merges migrations 502–504 and the passageway UI; preceding merged map
corrections are summarized in [Map Layout and Passageways](map-layout-and-passageways.md).
A merge or a successful DEV migration is not evidence of hosted deployment.
Inspect hosted migration status and apply every pending reviewed migration in
order, with a backup and environment-specific rehearsal; do not replay DEV
coordinates manually or mark pending migrations executed. The automated TEST
release does not apply migrations and refuses a database with pending changes.

Migrations 496–504 were subsequently rehearsed and applied to hosted TEST on
October 30; see [the dated verification record](#october-30-2026-main-release-and-migration-verification).
The procedure above remains required for future pending migrations.

The new API requires schema changeset `502-passageway-area-type`. Verify startup
and health after the separately authorized release, then confirm ten passageways,
individual gravesite deed support, blocked whole-passageway ownership and the
C-P03 expansion. Confirm all fixed monuments, existing grave/ownership assignments
and E/G gravesite-only behavior remain intact. Preserve the hosted deployment
record separately from the dated DEV evidence.

## October 30, 2026 main release and migration verification

Hosted TEST was deployed from `main` commit
`f6f01107e1c17e694bcdcb5dcd31f523b7766968`
([PR #770](https://github.com/scpeterson/CemeteryMapping/pull/770)), replacing
`2ddcb62faa8f3390d93ad99fc733c66caf3ed7a0`. The frontend/API build metadata is
`2026-10-30T23:20:28Z`. The exact commit's required CI gate passed before release.
This deployment supersedes earlier code-release metadata in this runbook.

At this October 30 release, hosted PostgreSQL remained **17.5 / PostGIS 3.5.2**
on its original image and volume. This historical state is superseded by the
November 5 hosted cluster upgrade documented in the
[PostgreSQL upgrade guide](postgresql-18-upgrade.md).
Existing hosted Auth0, restricted API credentials, frontend settings and tunnel
configuration were retained. The deployment did not copy local DEV/TEST data to
the host or apply any spatial-repair preview candidates.

### Pending migration rehearsal and application

The first `npm run deploy:test` attempt stopped before code cutover because the
hosted database was at migration 495. It left live services unchanged. Following
the release prerequisite above, a validated hosted database dump was restored to
an isolated container using the same PostgreSQL/PostGIS image, with no published
ports or access to the live volume. The full committed changelog applied the nine
pending migrations in order; none was skipped, manually replayed or marked run.

| Migrations | Reviewed scope                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------- |
| 496        | Retire thirteen defunct Section D temporary lots while retaining their outlines/history.        |
| 497–500    | Align the northern D row, number D-78 and shift the reviewed D lot groups around fixed markers. |
| 501        | Deflect the shared D/E corner while preserving the combined footprint.                          |
| 502        | Add passageway types, location references and individual-gravesite ownership constraints.       |
| 503        | Create ten reviewed passageways.                                                                |
| 504        | Shift the 32 southern C lots and expand C-P03 to their new northern edge.                       |

Rehearsal compared every non-extension public application table before and after.
Only `lots`, `sections`, `audit_events` and `databasechangelog` changed. All 808
graves and all existing lot UUIDs were preserved; total stored lots increased from
219 to 229. All other application table fingerprints matched. Existing spatial
findings remained present; migration success was not treated as a clean spatial
validation result.

Before live application, the application/settings and media were backed up. During
a brief API/web pause, a final database dump was validated and the live lots,
sections, cemetery, grave and headstone fingerprints were checked against the
rehearsed input. Migrations 496–504 then ran successfully. The same preservation
checks passed on the live database, with ten active passageways and no pending
changesets. Runtime API grants were refreshed using the existing password.
The previous code release was checked healthy before rerunning the normal release
command. PostgreSQL and the tunnel remained running during this maintenance.

### Code release verification

The subsequent `npm run deploy:test` completed its normal candidate/cutover
workflow. Verification confirmed:

- Candidate startup with Auth0 enabled, restricted database configuration and the
  default Node runtime user; the protected environment file was readable with
  mode `0600`.
- Database-backed TEST health matched the selected full commit and build time.
- All 167 deployed `server/` and `shared/` runtime files matched their release
  hashes; the API had zero restarts after cutover.
- Nginx configuration, local public frontend content and the hosted HTTPS public
  page passed. Anonymous `/api/me` and `/api/search` access returned 401.
- Account/access-request and media preservation checks passed. Protected settings
  were unchanged apart from release metadata; tunnel-token ownership was retained.

The deployed API image is
`sha256:46b0a518cbde3e2f3e8c6ac732c9aa2b090b8014dd4dd61f628722951db411f6`.

### Search and map smoke verification

A read-only smoke test ran the deployed repository code inside the API container,
using its existing `cemetery_api` credentials. It confirmed 808 stored graves,
785 map-visible active graves, ten passageways, exact search and grave-detail
reads. This was a backend smoke test, not an authenticated browser session.

Broad search (`a`) had a median of **220 ms** across five measured calls after two
warmups (observed range 218–226 ms). This is repository execution including
connection/transaction overhead; it excludes HTTP, Auth0 validation and browser
rendering. No comparable pre-release hosted baseline was collected, so these
numbers are not a hosted speedup claim or directly comparable with local timings.
The single checked-out backend reported `jit=on` again after search, confirming
that [the transaction-local JIT policy](adr/0195-search-transaction-local-jit.md)
did not change its subsequent session setting.

Fresh interactive TEST Auth0 sign-in, invitation delivery, Turnstile replay and
browser editing of passageways were not exercised by this release verification.
Existing validation gaps in older dated records are not implicitly closed by
these backend checks. Whole-passageway ownership rejection and E/G gravesite-only
behavior have automated coverage; no synthetic ownership or access records were
written to live TEST for this deployment.

### Retained recovery and evidence

Protected migration backups and before/after manifests are retained on the host
under `/srv/nhcemeteries/backups/20261030T231322Z-f6f01107e1c1-d296380c-schema`.
They include `rehearsal-report.json`, `live-migration-report.json`, rehearsal and pre-migration
database dumps, application/settings recovery material and the media snapshot.
The disposable rehearsal container and its own volume were removed after checks;
the live volume was retained.

The code-release recovery directory is
`/srv/nhcemeteries/backups/20261030T232028Z-f6f01107e1c1-96c502f8`;
its staging directory under `/srv/nhcemeteries/staging/` has the same release ID
and contains `verification.json` and protected command logs. Detailed plans,
credentials, raw records and backup contents are not published in this runbook.

Code rollback does not undo these data migrations, whose rollback actions are
empty. Use a reviewed forward correction or pre-migration backup recovery that
accounts for subsequent hosted edits. Retain both migration and code-release
recovery materials; do not use Liquibase rollback/reapply to infer data recovery.

## November 4, 2026 GeoNames configuration verification

GeoNames username configuration was added to the existing protected backend runtime environment, and only the API container was recreated to load it. The previous runtime environment was retained as a protected backup. API health passed, and search plus authority-record verification for Pittsburgh succeeded from inside the running TEST API container using `cemetery_app_geoname`.

This was a configuration-only change: it did not deploy the profile/membership feature (migration 509) or military-unit field (migration 510), refresh cemetery data, or verify a fresh interactive Auth0 login. The observed API revision was `5587072dd8581ff3ec1fe86569e5381f0d9a5838`, with build time `2026-11-04T13:53:46Z`. These observations supplement the older dated release records; check live migration status before the next feature release.

### Next profile and military-unit feature release

Migration 509 adds self-service profiles, account activity, and explicit cemetery membership roles. Migration 510 adds burial military units. They were applied and verified in local DEV on November 4 and November 5 respectively; that does not establish hosted TEST deployment. Use the normal reviewed migration rehearsal and release process, refresh the restricted API grants, and deploy the frontend and API together. Preserve TEST identities, memberships, contact/preference data, activity timestamps, access requests, audit history, and tester changes.

After deployment, verify **My profile**, **Admin → Users**, a mixed-role account across two cemeteries, and saving/displaying/clearing a **Military unit / organization**. Also repeat a GeoNames search and verification from the API container, and record health version metadata and the actual migration state. General record-read visibility retains its prior rules; cemetery roles do not introduce private tenant boundaries.

## CI validation paths

CI runs quick checks, serial database integration tests and four isolated browser
shards in parallel. Recognized documentation-only PRs build and validate the docs;
every main push still runs application validation. The required
`Lint, build, and test` aggregate remains the hosted deployment gate. See
[ADR 0181](adr/0181-parallel-ci.md) for classification, caches, isolation and recovery.

## SQL efficiency release, November 5, 2026

Hosted TEST now runs merged revision `ee0df929f92e8c50ff4c28078fb730278ea0d022`
(PR #787), with migrations 511–512 and private query monitoring active. PostgreSQL
18.6/PostGIS 3.6.4 and the existing volume remain in use. A fresh database-copy
rehearsal verified migration, rollback and reapplication; live application table
fingerprints were unchanged by migration. API/web were rebuilt and restarted
through the standard candidate/backup/recovery workflow after exact-revision CI.

Health/source integrity, Auth0/runtime settings, account/media preservation and
HTTPS passed, with zero API restarts. The deployed restricted role passed read-only
NHG review, report, search and selector checks; diagnostic access is denied and JIT
settings are restored after scoped queries. See the [implementation and monitoring
record](postgresql-18-upgrade.html#sql-efficiency-implementation-2026-11-05) and
[ADR 0196](adr/0196-measured-sql-efficiency.md). No spatial correction was included.

## November 6 DEV release before TEST promotion

The seven feature PRs #789–#795 and dependency PRs #796–#799 are merged. DEV runs
`9aec56d2b4bde06dde2491d530e78b30b12b32a6` with migrations through 516.
This records the earlier DEV deployment. The hosted TEST promotion completed later
the same day, as recorded below; it does not establish a later DEV revision.

Rehearse pending migrations, retain database/media recovery material, refresh API
role grants and deploy matched frontend/API through the existing release process.
Preserve TEST account/membership data, field receipts, staged sources, merge evidence
and maintenance schedules. Verify registered mixed-role accounts, conflict recovery,
private exports and task reminders, plus the built offline shell over HTTPS.
See [release status and checks](release-status.md#promotion-to-test) and
[current schema requirements](rebuild.md#current-schema-and-workspace-release).

## November 6, 2026 hosted TEST release

Hosted TEST was deployed at `8c01749e00129a88dcaa08bf9bedb518c5b22e6e`
([PR #808](https://github.com/scpeterson/CemeteryMapping/pull/808)). The frontend
build time is `2026-11-06T17:34:29Z` (12:34:29 PM EST); post-cutover health
reported the selected commit, environment `TEST`, and database
`cemetery_mapping_test`. This supersedes the November 5 code-release record above.
PostgreSQL 18.6/PostGIS 3.6.4 and the existing live volume remained in place.

### Deployed scope

- Feature PRs #789–#795: cemetery membership administration, concurrent-edit
  protection, encrypted field collection, cemetery onboarding/reviewed imports,
  deleted-record recovery and person merges, CSV/GeoJSON exports, and maintenance
  assignment/scheduling/reminders.
- Dependency PRs #796–#799: Vite 8.3.5, MapLibre GL 6.16.0, Lucide React 1.66.0,
  and ESLint 10.14.0. TypeScript remains 6.0.3. PR #273 was closed without merging;
  [PR #801](https://github.com/scpeterson/CemeteryMapping/pull/801) ignores
  TypeScript 7.x Dependabot updates.
- [PR #807](https://github.com/scpeterson/CemeteryMapping/pull/807): the
  “Markers without linked gravesites” quality metric excludes markers classified
  as plot markers by either marker type or scope.
- PR #808: generate the offline asset manifest from files actually emitted by the
  build, after final chunk naming. Deployment smoke testing found a missing
  vendor-map asset in the earlier manifest. Vite preview's HTML fallback had
  hidden the missing asset from the former browser regression; that regression
  now requires each manifest asset to return 200 with a non-HTML content type.

The first code cutover reached `dacb3a8958be80667d4d59f8365264bba69b6518`.
The missing offline asset was then reproduced, corrected through PR #808, and
redeployed through the same release process after exact-revision main CI passed.

### Schema rehearsal and preservation

The release prerequisite stopped the initial code deployment before cutover
because migrations 513–516 were pending. A validated hosted dump was restored
into a disposable PostgreSQL/PostGIS container with no published ports or live
volume access. The restore used a clean database created from `template0` to
avoid conflicts with schemas precreated by the PostGIS image.

| Migration | Scope                                                                        |
| --------- | ---------------------------------------------------------------------------- |
| 513       | Private field synchronization receipts and retry identity.                   |
| 514       | Staged cemetery import batches and review decisions.                         |
| 515       | Reviewed burial-merge evidence and guards on active burial references.       |
| 516       | Maintenance assignees, due/reminder dates, queue indexes and reminder reset. |

The full committed changelog passed rehearsal. Fingerprints of the original
columns in all 79 existing non-extension application tables matched before and
after; new schema objects and maintenance scheduling columns were expected.
API/web were briefly paused for a fresh final database backup and live migration.
The same preservation checks passed on live TEST, media was preserved, restricted
API grants were refreshed using the existing credentials, and Liquibase reported
no pending changes. The prior code was healthy again before normal code release.
No DEV restore, demo seeding, or environment reset was performed.

### Deployment and read-only verification

- The final main revision passed the required `Lint, build, and test` CI gate.
- Candidate startup passed with Auth0 enabled, restricted `cemetery_api`
  credentials, the Node runtime user, and the private environment file at mode
  `0600`.
- API/database health, all 196 deployed server/shared runtime hashes, local
  frontend integrity, public HTTPS, and rejection of anonymous private API access
  passed. The API had zero restarts after cutover.
- Account/access and media preservation checks passed. Protected host settings
  and tunnel-token ownership were retained.
- Read-only queries using the deployed restricted role passed across all three
  active cemeteries: membership lists, field marker selectors, maintenance queues,
  reminder summaries, and gravesite GeoJSON exports. The new receipt, import, and
  merge-evidence tables were readable, and the quality metric used its updated
  plot-marker exclusion. These reads do not establish write-workflow coverage.
- All 46 field-shell/manifest asset URLs checked at the origin returned 200;
  listed assets returned non-HTML content. The strengthened built offline reload
  regression passed locally and in CI. This automated result is separate from
  the pending disconnected hosted-browser check below.

### Interactive login, device persistence and synchronization

The user completed a fresh Cloudflare Access/application login in the TEST browser.
The field workspace then verified the account as Scott Peterson. Offline page
preparation completed with “Offline page loading is ready.”

Memorial Grove had no downloadable markers, so a separate Trinity Lutheran Church
Cemetery verification workspace downloaded `TLC-HS-0004`. Its existing marker
values were saved unchanged to queue a synchronization operation. A browser
reload with the network still available, followed by unlocking the encrypted
workspace, preserved the downloaded marker and the queued action.

After reconnecting the original account, authenticated synchronization reported
“Saved changes and photos are synchronized. Downloaded records were refreshed,”
and the queue showed zero pending actions with the marker operation marked
“Synchronized.” No photo was uploaded in this check. The unchanged-value save
exercised the write/receipt path and may update audit/version metadata; it did not
intentionally change marker content.

### Pending hosted offline reload test

**Still pending:** a real network-disconnected reload and a save made while offline,
followed by authenticated synchronization after reconnection. The user deferred
this step because they could not disconnect Wi-Fi. Do not treat the connected
reload or the automated CI offline test as completion of this hosted check.

The prepared Trinity device workspace was retained in the same browser profile.
When testing resumes:

1. Confirm the workspace is available and retain its temporary verification
   passphrase separately; no passphrase is stored in this documentation.
2. Disconnect the device from all networks and reload `/field/`. Confirm the
   field shell loads and displays its offline state.
3. Unlock the saved Trinity workspace and confirm downloaded marker `TLC-HS-0004`
   is available. Save its existing marker values unchanged on the device.
4. Reconnect, verify the original account, and synchronize. Confirm the queued
   action is acknowledged, the queue returns to zero, and the refreshed marker
   values remain unchanged. Record the actual outcome before closing this gap.

The same browser profile and intact site storage are required to resume this
workspace. Browser profile/site-data cleanup can remove local verification work.
Fresh photo capture/upload, identity-mismatch rejection, mixed-role access across
two cemeteries, conflict resolution, import approval, merge/recovery mutations,
and end-user task-reminder behavior were not exercised interactively in this
release check; prior CI coverage and read-only smoke results do not close those
interactive gaps.

### Recovery and evidence

Protected recovery material remains on the TEST host:

- Schema rehearsal/live migration:
  `/srv/nhcemeteries/backups/20261106T170231Z-dacb3a8958be-d3254a09-schema-retry1`,
  including validated rehearsal/final dumps, application/media recovery material,
  and `rehearsal-report.json` / `live-migration-report.json`.
- Final code release:
  `/srv/nhcemeteries/backups/20261106T173429Z-8c01749e0012-287cbef2`.
- Final release evidence:
  `/srv/nhcemeteries/staging/20261106T173429Z-8c01749e0012-287cbef2/verification.json`.

The final API image is
`sha256:1ec31702505ecd706e9092a2020d2792cb50e294dbba4b697476dd00c3bebda3`.
The disposable rehearsal container and its volume were removed. Retained backups
contain private data and must remain outside Git. This TEST deployment does not
establish a STAGE or PROD deployment.

## November 7, 2026 dependency and bundle release

Hosted TEST was deployed at `3c5609f685d30a0c3104dd91eab27bc827b4f2e2`,
superseding the November 6 code revision `8c01749`. Frontend build time was
`2026-11-07T14:55:41Z` (9:55:41 AM EST); post-cutover health verification completed
at `2026-11-07T14:58:02Z` (9:58:02 AM EST). These are deployment observations,
not a fresh interactive verification on the documentation update date.

### Dependency updates and bundle fix

| Dependency                  | Deployed version | Merged PR                                                      |
| --------------------------- | ---------------- | -------------------------------------------------------------- |
| `concurrently`              | 10.0.6           | [#802](https://github.com/scpeterson/CemeteryMapping/pull/802) |
| `lucide-react`              | 1.67.0           | [#803](https://github.com/scpeterson/CemeteryMapping/pull/803) |
| `@types/node`               | 26.6.6           | [#804](https://github.com/scpeterson/CemeteryMapping/pull/804) |
| `express-oauth2-jwt-bearer` | 1.11.0           | [#805](https://github.com/scpeterson/CemeteryMapping/pull/805) |
| `@auth0/auth0-react`        | 2.30.0           | [#806](https://github.com/scpeterson/CemeteryMapping/pull/806) |

The release lockfile was checked for all five versions; the running API's
installed JWT middleware was separately verified as 1.11.0. `@types/node` is a
build-time dependency, not an installed production runtime requirement.
TypeScript remains 6.0.3, with TypeScript 7.x Dependabot updates ignored.

PR #806 also consolidates shared permissions, task-reminder and record-search
modules into the existing `workspace-shared` chunk. This removes three small
chunks and repeated import overhead. Measured local production builds with the
upgraded Auth0 SDK reduced core JavaScript from **700.28 to 699.46 KiB gzip** and
all JavaScript from 729.11 to 728.20 KiB gzip (42 to 39 JavaScript chunks).
The core budget remains **700 KiB**; no budget allowance was increased. These
are local production-build measurements, not hosted TEST transfer-size timings.

### Deployment verification

- The selected main revision passed the required `Lint, build, and test` gate
  before deployment. PR validation also passed production bundle enforcement,
  all eight bundle-budget tests and the built offline field-shell regression.
- The normal backup/candidate/cutover workflow deployed matched frontend/API
  artifacts. Schema validation was up to date; no new migrations were required,
  and the schema remains through migration 516.
- Candidate startup verified Auth0 configuration, the restricted API database
  role, the Node runtime user and mode-`0600` environment-file permissions.
- Post-cutover health identified the exact selected commit, environment `TEST`
  and database `cemetery_mapping_test`. All 196 deployed server/shared runtime
  hashes matched; the API had zero restarts.
- Frontend integrity, public HTTPS and anonymous private-API rejection passed.
  Accounts/access records, media, protected settings and tunnel-token ownership
  were preserved; no database refresh, seeding or environment reset was done.
- All **43** checked field-shell/manifest asset URLs returned HTTP 200 at the
  origin; manifest assets returned non-HTML content. The lower count reflects
  the three consolidated JavaScript chunks, compared with 46 URLs on November 6.

### Offline verification remains pending

**Still pending:** a real network-disconnected reload of hosted TEST, a save made
while offline, and authenticated synchronization after reconnection. The user
previously deferred disconnection because Wi-Fi could not be turned off. This
release did not complete or repeat that test. Follow the
[pending hosted offline reload steps](#pending-hosted-offline-reload-test).

The November 6 user-assisted login, offline preparation, **connected**
reload/unlock and unchanged-value synchronization remain historical evidence for
that earlier release. Fresh interactive login and authenticated synchronization
were **not repeated after the November 7 Auth0/JWT updates**. Automated offline
regressions and successful asset requests do not close these live verification
gaps. The previously prepared browser workspace may be reused only if its browser
profile and site storage remain intact; its availability was not rechecked for
this deployment. No photo synchronization was performed.

### November 7 recovery material

Protected host recovery and verification files are retained at:

- Backup: `/srv/nhcemeteries/backups/20261107T145541Z-3c5609f685d3-06da2b92`.
- Release report:
  `/srv/nhcemeteries/staging/20261107T145541Z-3c5609f685d3-06da2b92/verification.json`.
- Dependency and asset smoke report:
  `/srv/nhcemeteries/staging/20261107T145541Z-3c5609f685d3-06da2b92/smoke-verification.json`.

The deployed API image is
`sha256:7ee9266da734149f8cf6c47425f5ae5b78232a27b6fb08347c26052ecfe2889e`.
Keep private recovery data outside Git. This record establishes hosted TEST
availability only; it does not establish a STAGE or PROD deployment.

## November 9, 2026 refactoring and draft recovery release

[PR #811](https://github.com/scpeterson/CemeteryMapping/pull/811) was deployed to
hosted TEST at commit `0b6d9c9a6bf5427e7c6f40b22cb8475f3c59d407`, replacing
`3c5609f685d30a0c3104dd91eab27bc827b4f2e2`. The release build time was
`2026-11-09T17:05:48Z` (12:05:48 PM EST); post-cutover health was verified at
`2026-11-09T17:08:22.540Z` (12:08:22 PM EST).

The release includes the inspection editor, detail fetching, CemeteryMap and
record-option refactors, debounced inspection recovery writes with lifecycle
flushing, and unsaved-draft comparisons moved from each edit to navigation/unload.
See [ADR 0205](adr/0205-debounced-inspection-recovery.md) and
[ADR 0206](adr/0206-draft-guard-navigation-comparison.md) for behavior, profiling
evidence and validation scope. The reviewed core JavaScript budget is now
**701 KiB gzip**; the November 7 section's 700 KiB figure is historical.

### Release preparation and cutover

- The exact merged main revision passed the required **Lint, build, and test**
  CI gate before deployment. The standard release command built a clean source
  archive using Node.js 24 and the existing hosted frontend settings.
- Initial attempts stopped before cutover because a restrictive local `umask`
  produced unreadable source files for the Liquibase validator and candidate
  Node process. The previous release stayed healthy. Rebuilding with `umask 022`
  allowed the unmodified deployment workflow to complete; hosted secrets retained
  their protected permissions. Do not loosen secret-file permissions to resolve
  source readability problems.
- Liquibase validation passed and schema status was up to date. No migrations,
  database refresh, restore or seeding ran. Database and tunnel containers stayed
  running while only API/web services switched to the new release.
- Validated database dumps, application/settings recovery material and a verified
  media snapshot were retained before cutover. The API image was built without
  cache and the isolated candidate passed startup, Auth0, restricted database-role,
  runtime-user and private environment-file checks before the switch.

### November 9 deployment verification

- Origin health reported `ok`, environment `TEST`, database
  `cemetery_mapping_test`, the exact selected commit and matching build time.
  All **196** deployed server/shared runtime hashes matched the release manifest;
  the API had **zero restarts** at verification.
- The API ran as `node` with a readable mode-`0600` private environment file and
  the restricted `cemetery_api` database role. Protected configuration, media,
  account/access records and tunnel-token ownership were preserved. Runtime
  metadata changed only as required to identify the new release.
- Before/after row counts and content fingerprints matched across **83 tables**.
  `audit_events` and `system_events` were excluded because operational logging
  and retention can change them. This comparison describes deployment-time data,
  before the later synthetic burst-protection verification request.
- All **44** field-shell/manifest asset URLs returned HTTP 200 at the origin.
  Non-page responses were non-HTML and matched deployed file hashes.
- Restricted-role, read-only application smoke checks covered **3 cemeteries**:
  map data, **3 grave details**, **2 headstone details**, **6 record-option
  queries** and **3 searches**. These exercised deployed repository/database reads,
  not a fresh authenticated browser session.
- Public HTTPS `/request-access` returned 200. Anonymous private API access was
  rejected with 401 at the origin and redirected to Cloudflare Access with 302
  through the public hostname. Frontend integrity and Nginx configuration checks
  passed.

Fresh interactive Access/Auth0 sign-in and a real disconnected offline
reload/save/reconnect synchronization test were **not performed for this
deployment**. The [pending hosted offline steps](#pending-hosted-offline-reload-test)
remain open; asset and read-only smoke checks do not close that gap. The later
[burst-protection verification](#november-9-2026-cloudflare-burst-protection)
separately exercised a real Turnstile-backed access request, without granting an
account.

### November 9 recovery material

Protected host artifacts for the successful release are retained at:

- Backup: `/srv/nhcemeteries/backups/20261109T170548Z-0b6d9c9a6bf5-f5e564b1`.
- Release report:
  `/srv/nhcemeteries/staging/20261109T170548Z-0b6d9c9a6bf5-f5e564b1/verification.json`.
- Asset, read-only smoke and data-preservation report:
  `/srv/nhcemeteries/staging/20261109T170548Z-0b6d9c9a6bf5-f5e564b1/smoke-verification.json`.

The deployed API image is
`sha256:118bd8addf55b4ef611f3844a754e8f1f145716382e686d8dfd9f462f63e096f`.
Keep recovery archives, settings, secrets and raw database records outside Git.
This record establishes hosted TEST deployment only; it does not establish a
STAGE or PROD deployment. Documentation-only PRs after this release do not change
the running API revision; check `/api/health` before planning another release.

## November 9, 2026 Cloudflare burst protection

The **Access request burst protection** rate-limiting rule is active in the
`nhcemeteries.org` Cloudflare zone. Its rule ID is
`5f40a4d3b1a549aba83d0962b23079c1`; inspect it under **Security → Security rules →
Rate limiting rules**, or use the
[rule dashboard](https://dash.cloudflare.com/05d74c95ee93c4804f7a05ca2c4c91fd/nhcemeteries.org/security/security-rules/rate-limiting-rules/5f40a4d3b1a549aba83d0962b23079c1).

| Setting                 | Saved value                                         |
| ----------------------- | --------------------------------------------------- |
| Match                   | `(http.request.uri.path eq "/api/access-requests")` |
| Counting characteristic | Client IP                                           |
| Threshold               | More than 5 requests in 10 seconds                  |
| Action                  | Block for 10 seconds                                |
| Status                  | Active                                              |

The Free-plan rule matches the exact path **across the zone**, including TEST;
it is not restricted to the TEST hostname or to POST requests. It does not match
`/request-access`, its assets, or other API paths. The rule uses the zone's one
available Free-plan rate-limiting rule. Edge counters are not an exact global
transaction limit: enforcement can lag the configured threshold. Keep the origin
limits as well. See [Cloudflare rate limiting](https://developers.cloudflare.com/waf/rate-limiting-rules/).

This change added only the edge rule. Cloudflare Access, Auth0, the Free Managed
Ruleset, HTTP DDoS protection and Browser Integrity Check were preserved. Bot
Fight Mode remained off. Turnstile's required server-side verification, exact
hostname/action checks, trusted loopback proxy handling, Nginx/API request limits
and database queue/hourly ceilings remain in place. No application deployment,
schema change, credential change, or account provisioning was performed.

### Hosted verification on November 9

- Reopened the saved rule and confirmed the exact expression, client-IP counter,
  threshold, period, block duration and Active status.
- Submitted one synthetic request through the public TEST form in Chrome with a
  real Turnstile token. The browser displayed the received/review message, and
  the database contained the corresponding pending request. The fixture was
  subsequently marked **rejected**, with an audit reason identifying the
  verification. It remains historical; no user account was created.
- Sent a bounded burst of 12 GET requests to the exact API path. GET cannot
  submit an access request and normally returns 404. Six responses were 404 and
  six were Cloudflare 429 rate-limit pages. After a 15-second cooldown, a new GET
  returned 404 without a Cloudflare rate-limit page. These observations verify
  edge blocking and recovery; they do not promise an exact sixth-request cutoff.
- Missing-token and forged-token POSTs both returned the application's 403
  verification error. Neither created an access-request record.
- The public form returned HTTP 200, anonymous `/api/me` still redirected to
  Cloudflare Access (302), and origin health remained `ok` in environment `TEST`.
- Running configuration still required Turnstile, included the exact TEST
  hostname, and trusted only the configured loopback proxy. No secrets or tokens
  were recorded in this runbook.

### Monitoring, retesting and recovery

Review **Security → Analytics → Events** for this rule ID and TEST hostname;
allow for analytics delay and sampling. Distinguish Cloudflare rate-limit pages
from origin 429 responses before changing limits. A successful browser request
alone does not establish that it was stored: verify the synthetic pending record,
then reject it without granting access. Never disable Turnstile to test success.

For a bounded retest, use GETs to the exact API path so burst probes cannot create
records. Allow the cooldown before checking recovery, and test an ordinary
Turnstile-backed form submission separately. Avoid flooding the live form or
using business records as fixtures.

If the edge rule causes legitimate-request failures, disable **only this named
rate-limiting rule** while investigating, retain its configuration, and preserve
all origin verification, rate limits, capacity controls and Access policies.
Recheck the public form, valid/invalid token handling and private-API protection.
The rule is managed in Cloudflare rather than the application checkout; a code
rollback does not remove it.

## November 10, 2026 versioned TEST deployment

Published annotated tag **`v0.2.0`** was deployed using the exact-release command,
resolving to `ed2266812b9bd852134c31c7c56a2a8cff3d57a1`. It replaced package
0.1.0 at `0b6d9c9a6bf5427e7c6f40b22cb8475f3c59d407`. The tag was not moved and
later documentation commits are not part of the deployed application.

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.0
```

The local build runtime was Node.js 24.22.2. The selected revision belonged to
`origin/main`, its package version matched the tag, and its exact-commit CI gate
had passed before deployment. The standard workflow built the tagged source with
existing hosted public settings, validated schema status, retained verified
database/application/media recovery material, built the committed API Dockerfile
without cache, and checked the isolated candidate before cutover. No migration,
database restore, refresh, seeding, database release tag, or configuration reset
was performed. Database and tunnel services stayed running.

The release build time is **`2026-11-10T13:51:40Z`** (8:51:40 AM EST);
post-cutover health was verified at **`2026-11-10T13:54:50.231Z`**
(8:54:50 AM EST).

### Verification results

- API health reported `ok`, version **0.2.0**, environment `TEST`, database
  `cemetery_mapping_test`, the exact tagged SHA and matching build time. Compiled
  frontend metadata in `workspace-shared-D4MKPDiY.js` matched the API's version,
  full SHA and build time. The environment-label exception below remains open.
- All **196** deployed server/shared runtime hashes matched. The API ran as
  `node`, used the restricted `cemetery_api` role, had a readable mode-`0600`
  private environment file, and had **zero restarts** at release verification.
- Schema validation passed with no pending migrations: **518 applied changesets**,
  through migration file **516**. No live schema or release-tag metadata changed.
- Before/after row counts and content fingerprints matched across **83 tables**.
  `audit_events` and `system_events` were excluded because operational logging and
  retention can change them. Account/access records, media inventory, protected
  settings and tunnel-token ownership also passed the standard preservation
  checks; runtime settings changed only in `GIT_SHA` and `BUILD_TIME`.
- All **44** field-shell/manifest URLs returned HTTP 200 at the origin. Non-page
  assets were non-HTML and matched deployed hashes. Restricted-role read-only
  checks covered map data across **3 cemeteries**, **3 grave details**, **2
  headstone details**, **6 record-option queries** and **3 searches**.
- Public HTTPS `/request-access` returned 200. Origin anonymous private API access
  returned 401; public `/api/me` redirected to Cloudflare Access with 302. Nginx
  configuration and frontend integrity passed the release checks.
- Hosted Auth0, required Turnstile verification, exact TEST hostname validation
  and trusted loopback proxy handling remained enabled. Missing-token and
  forged-token POSTs returned the application's 403 verification error and
  created **zero** access-request records. No account was provisioned.
- The existing Cloudflare edge burst protection remained effective: a bounded
  12-GET probe on `/api/access-requests` returned **4×404 and 8×429**, with 7
  responses identified as Cloudflare rate-limit pages. After 15 seconds, a new
  GET returned the normal 404 without a rate-limit page. These GETs cannot submit
  access requests. The observed count is not an exact global cutoff guarantee;
  the existing edge and origin limits were preserved without reconfiguration.

### Existing environment-label discrepancy and pending live checks

The compiled frontend environment label is **`DEV`**, while API environment is
correctly **`TEST`**. The retained previous 0.1.0 build also contains `DEV`, and
the unchanged hosted `frontend.env` does not set `VITE_APP_ENV`. The release
archive strips environment files before building, so the frontend falls back to
its default label rather than the tracked `.env.test` value. Version/SHA/build
identity matches; this is a separately verified pre-existing build-label issue.
Configuration was preserved as requested. Correcting the frontend environment
input needs a separate reviewed change; do not move the published tag or broaden
secret-file permissions to address it.

This discrepancy was subsequently resolved by
[v0.2.1](#november-10-2026-environment-label-and-version-badge-fix), without changing
hosted settings. The observations above remain the historical v0.2.0 evidence.

Fresh interactive Access/Auth0 sign-in, real invitation-email delivery, live
Turnstile token replay rejection, and a real disconnected offline
reload/save/reconnect synchronization test remain **pending**. No real
Turnstile-backed form submission was repeated for this deployment. Automated
checks, invalid-token rejection and asset/repository smoke checks do not close
these gaps. Retain the earlier dated browser evidence and follow the
[pending offline steps](#pending-hosted-offline-reload-test).

### November 10 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T135140Z-ed2266812b9b-c2c67afa`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T135140Z-ed2266812b9b-c2c67afa/verification.json`.
- Supplemental asset, identity, schema, protection and data-preservation report:
  `/srv/nhcemeteries/staging/20261110T135140Z-ed2266812b9b-c2c67afa/smoke-verification.json`.

The deployed API image is
`sha256:c719f59b1fa843bb310f03360992c38ea04e33be70b9e4e0244a86728e4360ea`.
Retain private recovery material outside Git. This establishes a TEST deployment
only, not a STAGE or PROD deployment; use `/api/health` to check running identity.

## November 10, 2026 environment label and version badge fix

[PR #818](https://github.com/scpeterson/CemeteryMapping/pull/818) fixes the missing
frontend-label fallback and displays the application version directly in the map
badge. Explicit `VITE_APP_ENV` overrides remain authoritative; otherwise Vite's
selected dev/test/stage/prod mode supplies DEV/TEST/STAGE/PROD, including sanitized
builds without environment files. The version is visible in every environment;
SHA, build time and API details remain in the tooltip. Phone badges stack the
label and version to avoid map-control overlap.

The fix was published as immutable annotated tag **`v0.2.1`**, commit
`4aaf0504a40a708a2359c0d6c69a1757bd27fb64`, after full PR and exact-merged-commit
CI passed without rerun. The original `v0.2.0` tag remains unchanged. TEST was
then deployed with:

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.1
```

Build time is **`2026-11-10T14:27:15Z`** (9:27:15 AM EST); final release health
was verified at **`2026-11-10T14:29:41.423Z`** (9:29:41 AM EST). This replaced
v0.2.0 at `ed2266812b9bd852134c31c7c56a2a8cff3d57a1` using the standard
backup/candidate/cutover workflow. Database and tunnel services stayed running;
no migration, database tag, restore, seeding or configuration change was needed.

### Fix and deployment verification

- Real builds of the actual environment module without environment files passed
  for all four modes, with explicit override and version/SHA/build checks. The
  focused 21-test browser suite passed; the final phone badge adjustment passed
  all 8 header regressions with non-overlap checks at 320, 390, 760, 768, 1280 and
  1920 pixels. Twelve existing protection/configuration tests, production build
  and unchanged bundle budgets, lint and documentation checks passed. Full PR
  and main CI also passed all browser shards and database/Docker checks.
- API health reported `ok`, **TEST**, version **0.2.1**, the exact tagged SHA and
  matching build time. All **198** server/shared runtime hashes matched (including
  the new shared environment helper/declaration), and the API had **zero restarts**.
- A fresh headless browser evaluated the deployed public metadata module
  `workspace-shared-lVvcbK4x.js`. Its runtime values were **TEST**, **0.2.1**,
  `4aaf0504a40a708a2359c0d6c69a1757bd27fb64` and `2026-11-10T14:27:15Z`, matching
  API metadata. This confirms resolution of the inherited DEV-label issue while
  hosted `VITE_APP_ENV` remains unset. The probe used the public request page via
  a temporary loopback-only SSH forward, blocked the widget script for this
  metadata-only check, submitted no form and then closed the browser/forward.
  It did not disable any hosted protection or establish a fresh authenticated
  login or real Turnstile submission.
- All **83** compared table fingerprints and row counts were unchanged, excluding
  operational `audit_events` and `system_events`. Standard account/access, media,
  protected-settings and tunnel-token ownership checks passed. The API still ran
  as `node` with the restricted `cemetery_api` role and mode-`0600` private env;
  runtime configuration changed only in `GIT_SHA` and `BUILD_TIME`.
- Schema remains **518 applied changesets through file 516**, with no pending
  migrations. All **44** field-shell/manifest URLs passed status, non-HTML asset
  and deployed-hash checks. Restricted-role read-only checks covered 3 cemeteries,
  3 grave details, 2 headstone details, 6 record-option queries and 3 searches.
- Public `/request-access` returned 200, origin anonymous private API access was
  rejected with 401, and public `/api/me` redirected to Cloudflare Access with 302.
  Required Turnstile, exact TEST hostname validation and trusted loopback proxy
  handling remained enabled. Missing/forged token POSTs returned application 403
  errors and created zero records.
- Existing edge burst protection/cooldown passed: 12 bounded GET probes returned
  4×404 and 8×429 (7 identified Cloudflare rate-limit pages); a new GET after 15
  seconds returned normal 404. No edge rule or origin limit was changed, and these
  GETs cannot submit an access request.

The frontend-label gap is now **resolved on TEST**. Fresh interactive
Access/Auth0 login, invitation delivery, live token replay, disconnected offline
reload/save/reconnect synchronization and a fresh real Turnstile-backed submission
remain pending. Building labels for STAGE/PROD does not establish deployments to
those environments. Historical records and pending verification scope remain intact.

### v0.2.1 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T142715Z-4aaf0504a40a-3d26dd7e`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T142715Z-4aaf0504a40a-3d26dd7e/verification.json`.
- Supplemental preservation/asset/security/metadata report:
  `/srv/nhcemeteries/staging/20261110T142715Z-4aaf0504a40a-3d26dd7e/smoke-verification.json`.
- Browser runtime metadata evidence:
  `/srv/nhcemeteries/staging/20261110T142715Z-4aaf0504a40a-3d26dd7e/browser-metadata-verification.json`.

The deployed API image is
`sha256:c356e33e971c557f289bf9e97773cac2734991e9f581f9048ccce8a54920f10a`.
Retain protected recovery material outside Git. Later documentation-only merges
do not change this running application revision.

## November 10, 2026 header placement release

Immutable annotated tag **`v0.2.2`**, commit
`4f3f0c2827750dc24621e4cff877c83c1d7aa199`, is deployed to TEST. It includes
[PR #820](https://github.com/scpeterson/CemeteryMapping/pull/820), which moves
environment/version information to the right of **Cemetery Map** in the header,
removes the map overlay and keeps the badge visible in phone Search and Details.
[PR #821](https://github.com/scpeterson/CemeteryMapping/pull/821) prepared the
release version and notes. Full PR and exact-merged-commit CI passed without
rerun before publication; previous tags were not moved.

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.2
```

The release replaced v0.2.1 at `4aaf0504a40a708a2359c0d6c69a1757bd27fb64`.
Build time is **`2026-11-10T15:08:18Z`** (10:08:18 AM EST); post-cutover health
was verified at **`2026-11-10T15:10:56.130Z`** (10:10:56 AM EST). The standard
workflow validated schema, retained database/application/media recovery material,
built the API image without cache, checked the isolated candidate and switched
API/web only. Database and tunnel services stayed running. No migration,
database tag, restore, seeding, account provisioning or configuration reset ran.

### v0.2.2 verification results

- API health reported `ok`, environment **TEST**, version **0.2.2**, the exact
  tagged SHA and matching build time. All **198** server/shared runtime hashes
  matched; the API ran as `node` with the restricted `cemetery_api` role and
  mode-`0600` private environment file, with **zero restarts** at verification.
- A fresh headless browser evaluated the deployed public metadata module
  `workspace-shared-Ba17O52O.js` and confirmed TEST, 0.2.2, the full tagged SHA and
  `2026-11-10T15:08:18Z`, matching API metadata. This metadata-only probe used the
  public request page through a temporary loopback SSH forward, blocked the
  widget script in its own context and submitted no form; the browser/forward
  were closed afterwards. Hosted protections were not disabled.
- Release browser regressions verified the badge beside the title and absent
  from the map at 320, 390, 760, 768, 1280 and 1920 pixels, plus visibility when
  the phone map is hidden in Search/Details. Auth/access-request regressions,
  production bundle enforcement, database/Docker and documentation checks passed.
  These are automated UI checks, not a new authenticated live-browser login.
- **83** before/after table counts and content fingerprints matched, excluding
  operational `audit_events` and `system_events`. Account/access records, media,
  protected settings and tunnel-token ownership passed preservation checks.
  Runtime configuration changed only in `GIT_SHA` and `BUILD_TIME`.
- Schema remains **518 applied changesets through file 516**, with no pending
  migrations. All **44** field-shell/manifest URLs passed HTTP status, non-HTML
  asset and hash checks. Restricted-role read-only smoke checks covered 3
  cemeteries, 3 grave details, 2 headstone details, 6 record-option queries and
  3 searches.
- Public `/request-access` returned 200, origin private API access rejected an
  anonymous request with 401, and public `/api/me` redirected to Cloudflare Access
  with 302. Auth0, required Turnstile, exact TEST hostname validation and trusted
  loopback proxy handling remained enabled. Missing/forged token POSTs returned
  application 403 errors and created **zero** access-request records.
- Existing burst protection/cooldown passed without changing edge or origin
  settings: 12 bounded GET probes returned 4×404 and 8×429, with 6 responses
  identified as Cloudflare rate-limit pages. After 15 seconds, a new GET returned
  normal 404 without a rate-limit page. GET probes cannot submit access requests;
  these observations do not promise an exact global cutoff.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline reload/save/reconnect synchronization and a fresh real Turnstile-backed
submission remain **pending**. Existing dated evidence remains intact; this TEST
release does not establish STAGE or PROD deployment. Refresh an already-open TEST
page to load the new header placement.

### v0.2.2 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T150818Z-4f3f0c282775-217fe980`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T150818Z-4f3f0c282775-217fe980/verification.json`.
- Supplemental preservation/asset/security/identity report:
  `/srv/nhcemeteries/staging/20261110T150818Z-4f3f0c282775-217fe980/smoke-verification.json`.
- Browser runtime metadata evidence:
  `/srv/nhcemeteries/staging/20261110T150818Z-4f3f0c282775-217fe980/browser-metadata-verification.json`.

The deployed API image is
`sha256:fcc4d45e58f7a390678a79b99f4823605cc58ced05f612aba90543d02b9fce3a`.
Keep private recovery material outside Git. Later documentation-only merges do
not change the deployed application commit or version tag.

## November 10, 2026 NHG location matcher release

Immutable annotated tag **`v0.2.3`**, commit
`7f0d31d92bc8da9901b3104caef55846ff0cea7e`, is deployed to TEST, replacing
v0.2.2 at `4f3f0c2827750dc24621e4cff877c83c1d7aa199`.
[PR #823](https://github.com/scpeterson/CemeteryMapping/pull/823) adds complete
NHG section/row/site matching for UNKNOWN readings without requiring a page
reference, preserving existing surname, page and nearby-page marker suggestions.
[PR #824](https://github.com/scpeterson/CemeteryMapping/pull/824) prepared the
release. Full [release PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42847692379)
and [exact-merged-commit CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42849123771)
passed without rerun before publishing the tag. Previous tags were not moved.

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.3
```

Build time is **`2026-11-10T16:01:38Z`** (11:01:38 AM EST); final health was
verified at **`2026-11-10T16:04:28.625Z`** (11:04:28 AM EST). The standard
workflow validated schema and source integrity, backed up database/application/
media, built the committed API Dockerfile without cache, checked an isolated
candidate and switched API/web only. Database and tunnel remained running.
No migration, database tag, data repair, refresh, restore, seeding or account
provisioning ran. Existing private/public settings and protections were preserved;
runtime configuration changed only in `GIT_SHA` and `BUILD_TIME`.

### v0.2.3 verification results

- **E-0567 is available for confirmation.** The deployed Readings repository,
  queried with page `230` and the latest default import batch using the restricted
  API role and database-enforced read-only connections, returns **E-0567**
  (`TLC-GPS-0567`, burial name `Illegible`) for **UNKNOWN (6E, 3, s)** under
  **Show more possible matches**. It also returns marker `TLC-HS-0567`.
  Both evidence arrays are empty and both saved-decision counts are **zero**.
  No link, rejection or field-check decision was submitted. Refresh TEST, filter
  Admin > Readings to page 230, find the final UNKNOWN reading and expand
  **Show more possible matches** to review it. This verifies the deployed
  repository response, not a fresh authenticated live-browser session.
- API health reported `ok`, TEST, version **0.2.3**, the full tagged SHA and
  matching build time. All **198** runtime server/shared hashes matched; API ran
  as `node` with restricted `cemetery_api`, private mode-`0600` environment file
  and **zero restarts** at verification.
- Compiled frontend metadata and a fresh browser evaluation of deployed public
  module `workspace-shared-B4lvuox8.js` agreed with the API on TEST, version, full
  SHA and build time. The public-request-page probe used a temporary loopback SSH
  forward, blocked the widget script only in its own browser context, submitted
  no form and closed browser/forward afterwards. Hosted protections stayed enabled.
- **83** before/after table counts and content fingerprints matched, excluding
  operational `audit_events` and `system_events`. Account/access records, media,
  protected settings and tunnel-token ownership passed preservation checks.
- Schema remains **518 applied changesets through migration file 516**, with
  no pending migrations. All **44** field-shell/manifest URLs passed HTTP,
  non-HTML asset and deployed-hash checks. Restricted-role read-only smoke checks
  covered 3 cemeteries, 3 grave details, 2 headstone details, 6 record-option
  queries and 3 searches. Release CI passed matcher database regressions,
  browser regressions, production bundle enforcement and documentation validation.
- Public `/request-access` returned 200; origin anonymous private API requests
  were rejected with 401; public `/api/me` redirected to Cloudflare Access with 302. Auth0, required Turnstile, TEST hostname validation and trusted loopback
  proxy settings remained enabled. Missing/forged token POSTs returned application
  403 errors and created **zero** access-request records.
- Existing burst protection/cooldown passed without configuration changes:
  12 bounded GET probes returned 4×404 and 8×429, with **7** identified Cloudflare
  rate-limit pages. After 15 seconds, a new GET returned normal 404 without a
  rate-limit page. These GET probes cannot create access requests and do not
  promise an exact global cutoff.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline reload/save/reconnect synchronization and a fresh real Turnstile-backed
submission remain **pending**. The E-0567 read-only check and public metadata
probe do not close these gaps. Historical evidence remains intact; this release
does not establish STAGE/PROD deployment.

### v0.2.3 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T160138Z-7f0d31d92bc8-95d760bd`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T160138Z-7f0d31d92bc8-95d760bd/verification.json`.
- Supplemental preservation/asset/security/identity report:
  `/srv/nhcemeteries/staging/20261110T160138Z-7f0d31d92bc8-95d760bd/smoke-verification.json`.
- Unconfirmed E-0567 evidence:
  `/srv/nhcemeteries/staging/20261110T160138Z-7f0d31d92bc8-95d760bd/reading-match-verification.json`.
- Browser runtime metadata evidence:
  `/srv/nhcemeteries/staging/20261110T160138Z-7f0d31d92bc8-95d760bd/browser-metadata-verification.json`.

The deployed API image is
`sha256:56310db09491138d39dbadd72f489bbaed0c3f285bb0462a4e0d5e677d7cd541`.
Retain private recovery material outside Git. Code rollback does not roll back
schema/data; later documentation-only merges do not change the deployed tag.

## November 10, 2026 NHG suggestion priority release

Immutable annotated tag **`v0.2.4`**, commit
`880650634483dc6709e67c9dd6bd8b746fe989a0`, is deployed to TEST, replacing
v0.2.3 at `7f0d31d92bc8da9901b3104caef55846ff0cea7e`.
[PR #826](https://github.com/scpeterson/CemeteryMapping/pull/826) prioritizes
exact NHG section/row/site matches in the main suggestions while retaining
existing candidates and review-completion behavior.
[PR #827](https://github.com/scpeterson/CemeteryMapping/pull/827) prepared the release.
The current [release PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42857136724)
and [exact-main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42858568950)
passed before tagging. The PR was reopened when checks were delayed; GitHub
superseded/cancelled its earlier run. No code correction was needed. Prior tags
were not moved.

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.4
```

Build time is **`2026-11-10T16:57:25Z`** (11:57:25 AM EST); final health was
verified at **`2026-11-10T17:00:18.918Z`** (12:00:18 PM EST). The workflow
validated source/settings/schema, backed up database/application/media, built
the tagged API Dockerfile without cache, checked an isolated candidate and
switched API/web only. Database and tunnel stayed running. No migration,
database tag, repair, refresh, restore, seeding or account provisioning ran.
Existing private/public configuration and protections were preserved; runtime
configuration changed only in `GIT_SHA` and `BUILD_TIME`.

### v0.2.4 verification results

- **E-0567 is first in the main suggestions.** The deployed Readings repository,
  queried with page `230` and the latest default import batch through restricted
  `cemetery_api` with database-enforced read-only connections, returns **E-0567**
  (`TLC-GPS-0567`) at **position 1** in **Possible existing matches** for
  **UNKNOWN (6E, 3, s)**. `exactNhgLocation` is true. Marker `TLC-HS-0567` is also
  returned. Both evidence arrays are empty and both saved-decision counts are
  **zero**. No confirmation was submitted. Refresh TEST and filter Admin >
  Readings to page 230 to review the final UNKNOWN reading without opening
  **Show more possible matches** for E-0567. This is deployed repository-response
  verification, not a fresh authenticated browser session.
- Regression coverage preserves all seven suggestions when E-0567 is promoted
  ahead of six higher-score candidates, stable order within priority groups,
  existing decisions and completed/pending review summaries. Promotion does not
  auto-confirm links or reopen completed readings. Full CI, browser regressions,
  production bundle enforcement and documentation validation passed.
- API health reported `ok`, TEST, **0.2.4**, the tagged SHA and matching build
  time. All **198** runtime hashes matched, with `node` runtime, restricted role,
  mode-`0600` private environment file and **zero API restarts** at verification.
- Compiled frontend identity and fresh public browser evaluation of
  `workspace-shared-DHbX1Zj7.js` matched the API's environment/version/SHA/build
  time. The probe used a temporary loopback SSH forward, blocked the widget
  script only in its own browser context, submitted no form and closed browser/
  forward afterwards; hosted protections stayed enabled.
- **83** before/after table counts and content fingerprints matched, excluding
  operational `audit_events` and `system_events`. Accounts/access records,
  media, protected settings and tunnel-token ownership passed preservation checks.
- Schema remains **518 applied changesets through migration file 516**, with
  no pending migrations. All **44** field-shell/manifest URLs passed status,
  non-HTML asset and deployed-hash checks. Restricted-role read-only checks
  covered 3 cemeteries, 3 grave details, 2 headstone details, 6 record-option
  queries and 3 searches.
- Public `/request-access` returned 200; origin anonymous private API requests
  returned 401; public `/api/me` redirected to Cloudflare Access with 302.
  Auth0, required Turnstile, TEST hostname validation and trusted loopback proxy
  settings remained enabled. Missing/forged token POSTs returned application
  403 errors and created **zero** access-request records.
- Unchanged burst protection/cooldown passed: 12 bounded GET probes returned
  4×404 and 8×429, with **6** identified Cloudflare rate-limit pages. After 15
  seconds a new GET returned normal 404 without a rate-limit page. GET probes
  cannot create access requests; this does not promise an exact global cutoff.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline reload/save/reconnect synchronization and a fresh real Turnstile-backed
submission remain **pending**. Read-only ranking and public metadata checks do
not close those gaps. Historical records retain their original scope; this
release does not establish STAGE/PROD deployment.

### v0.2.4 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T165725Z-880650634483-8fd322f7`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T165725Z-880650634483-8fd322f7/verification.json`.
- Supplemental preservation/asset/security/identity report:
  `/srv/nhcemeteries/staging/20261110T165725Z-880650634483-8fd322f7/smoke-verification.json`.
- E-0567 first-position/unconfirmed evidence:
  `/srv/nhcemeteries/staging/20261110T165725Z-880650634483-8fd322f7/reading-match-verification.json`.
- Browser metadata evidence:
  `/srv/nhcemeteries/staging/20261110T165725Z-880650634483-8fd322f7/browser-metadata-verification.json`.

Deployed API image:
`sha256:5fcf80240b28c780b30e8a1bb3fb3475573caaafbb566fa4e552f1f417c36a8e`.
Retain recovery material outside Git. Code rollback does not roll back schema/
data; later documentation-only merges do not change the deployed tag.

## November 10, 2026 E-0567 NHG link confirmations

Following the v0.2.4 deployment, the user explicitly authorized confirming the
NHG page **230** links for **E-0567** and marker **TLC-HS-0567** in TEST to match
DEV. Both TEST links were saved together at **`2026-11-10T17:17:32.810491Z`**
(12:17:32 PM EST), with **status `linked` and confidence `high`**.

The reading is **UNKNOWN (6E, 3, s)**, source line **51**, in the latest default
**North Hills Genealogists Trinity OCR** batch:

- Reading ID: `fb3ce1f5-48e9-4223-8543-8be3d9955ec0`.
- Batch ID: `d0b5ce4c-b2e4-4c08-b4d3-948b18335c92`.
- Gravesite record ID: `TLC-GPS-0567`; saved gravesite-link ID:
  `3c51f1aa-df85-45c6-ab5c-644712acaa11`.
- Marker record ID: `TLC-HS-0567`; saved marker-link ID:
  `3c998a95-d96f-405b-9f6d-0d8b46b86dd9`.

### Confirmation scope and audit

The prior read-only comparison found identical reading/batch IDs and source text
in DEV and TEST. DEV already held high-confidence linked decisions created
through the API by an administrator at **10:45:42 AM EST** (gravesite) and
**10:45:47 AM EST** (marker). TEST had no saved decisions for these targets.
Code deployments had preserved that environment-specific data difference;
they had not copied DEV's review decisions into TEST.

The TEST confirmation used the deployed restricted `cemetery_api` role and one
audited, repeatable-read transaction. Audit source was `codex`, with external
subject `codex:user-request` and an explicit user-requested confirmation reason.
DEV's reviewer identity and timestamps were not copied. The initial attempt
stopped on a transaction-isolation setup error and rolled back before writing;
the corrected attempt committed both links atomically.

The normal marker-link trigger refreshed this marker's NHG-derived inspection.
No unrelated reading, gravesite, marker or review decision was edited. Before/
after counts and content fingerprints across **83 public tables** matched for
unrelated records, excluding the two authorized target link rows, this marker's
NHG inspection, and operational `audit_events`/`system_events`.

### Saved-link verification and historical scope

A separate database-enforced read-only connection ran the deployed Readings
repository for page 230 and the latest default batch. It returned E-0567 in the
main suggestions with exactly one gravesite evidence record and one evidence
record for TLC-HS-0567. Both were `linked`, confidence `high`, with the saved
timestamp above. No additional confirmation was submitted during verification.

The v0.2.3/v0.2.4 deployment entries and retained reports correctly describe the
links as **unconfirmed at their earlier verification times**. They remain intact
as historical evidence; this later authorized data action supersedes that state.
TEST remains on immutable **v0.2.4** at
`880650634483dc6709e67c9dd6bd8b746fe989a0`. No release, migration, database tag,
configuration/protection change or DEV data change was performed for this action.
Fresh authenticated live login, invitation delivery, token replay, disconnected
offline synchronization and a fresh real Turnstile-backed submission remain
pending; this saved-link verification does not close those gaps.

## November 10, 2026 DEV-authoritative NHG link reconciliation

The user designated DEV as authoritative for the NHG link decisions compared
between DEV and TEST. At **`2026-11-10T21:20:53.187Z`** (4:20:53 PM EST), a
post-commit read-only check verified **4,961 TEST decisions**, matching DEV on
reading/target, status, confidence and notes after resolving two equivalent
reading IDs. The operation **inserted 545 decisions, updated 24, and deleted
none**. The inserted decisions comprise **104 linked** and **441 rejected**
decisions. Of the 24 conflicts, 23 changed from TEST rejected to DEV linked and
one changed from TEST linked to DEV rejected. E-0567 and TLC-HS-0567 remain
high-confidence linked; their earlier confirmation history was preserved.

### Identity-aware comparison

The initial UUID-only comparison reported 547 DEV-only decisions, two TEST-only
marker confirmations and 24 conflicts. Preflight stopped before writing because
two DEV reading UUIDs were absent from TEST. Investigation found equivalent
readings with identical import batch, page, line, name, section/row/site and raw
source text but different locally generated reading UUIDs:

| Reading                                      | DEV reading UUID                       | Existing TEST reading UUID             |
| -------------------------------------------- | -------------------------------------- | -------------------------------------- |
| JANCOSKO/KRIZOVANY, page 199, line 9, C/2/15 | `fcb28694-b396-4b12-81dd-b091725e1b6f` | `fb890763-ad0e-4005-b0f1-977df57f1de8` |
| WEBER, page 221, line 7, D/2/1               | `9f0e9092-fb62-4cca-b49d-1828d3134992` | `0746a810-ba3b-4a40-a4cb-1f57d726d24d` |

The corrected plan mapped DEV decisions to those existing TEST readings. The
TLC-HS-0188 and TLC-HS-0440 confirmations consequently already matched DEV and
were retained, with no deletion or duplicate reading created. This refines the
initial comparison rather than treating internal UUID differences as lost work.

### Preservation, audit and verification

- A protected full TEST database dump was created and validated with
  `pg_restore --list` before mutation. Fresh DEV/TEST inventories and both the
  original and mapped plans were retained alongside it.
- The deployed restricted `cemetery_api` role performed the changes in one
  repeatable-read transaction, locking the two NHG link tables. The transaction
  required TEST decisions to equal the planning snapshot and all referenced
  readings/targets to exist in the same cemetery. Audit source was `codex`,
  external subject `codex:user-request`, with a DEV-authoritative reconciliation
  reason and recovery identifier.
- Existing equal decisions retained TEST's reviewer/timestamp provenance.
  Inserted/changed decisions record this reconciliation; DEV's original review
  metadata is preserved in the protected source plan rather than impersonating
  the original reviewer or backdating TEST actions.
- Before/after counts and content fingerprints matched across **81 unrelated
  public tables**. The two intentionally reconciled link tables were verified
  against DEV separately. Operational audit/system logs and automatically
  derived NHG inspections for **102 affected markers** were excluded from the
  unrelated-record comparison. Manually edited inspections were included and
  preserved. Normal inspection refresh triggers remained enabled.
- A separate database-enforced read-only connection verified **zero semantic
  link differences** after commit, and both E-0567 links remained `linked` /
  `high`. A fresh DEV inventory exactly matched the original DEV snapshot;
  DEV was not modified.

Scope was NHG link decisions and their normal derived inspection refreshes, not
a whole-database replacement. The separately observed raw-reading text differences
for HIEBER (page 198) and EADIE (page 207) were not copied. No other reading text,
accounts, media, configuration, protections, schema or application code changed.
TEST remains on immutable v0.2.4; pending live login, invitation, token replay,
offline synchronization and real Turnstile-submission checks remain pending.
Earlier deployment and E-0567 confirmation records retain their historical scope.

### Reconciliation recovery evidence

Protected directory:
`/srv/nhcemeteries/backups/20261110T211733Z-nhg-dev-reconciliation`.
It contains `database-before.dump`, `reconciliation-plan.json`,
`reconciliation-plan-mapped.json` and `verification.json`. Keep these private
artifacts outside Git. The dump is recovery evidence, not an instruction to
restore the whole TEST database over subsequent work; use the retained row-level
before state for a reviewed targeted correction if recovery becomes necessary.

## November 10, 2026 HIEBER and EADIE reading-text reconciliation

The user authorized reconciling the two remaining reading-text differences in
TEST using DEV as authoritative. Both readings were updated together at
**`2026-11-10T21:25:26.140981Z`** (4:25:26 PM EST); separate read-only verification
passed at **`2026-11-10T21:25:28.243Z`** (4:25:28 PM EST).

| Reading | Page | Reading UUID                           | Raw text correction from TEST to DEV                            |
| ------- | ---- | -------------------------------------- | --------------------------------------------------------------- |
| HIEBER  | 198  | `7c85d323-acef-499c-8430-2069320018bd` | `Separa·te flag holder` → `Separate flag holder`                |
| EADIE   | 207  | `14790575-fc7d-4ce9-a7c7-9e7569c0e655` | `in plot • with Hilda G. Eadie` → `in plot with Hilda G. Eadie` |

For each reading, the only differing fields before reconciliation were
`raw_text`, `source_entry` and `updated_at`. TEST's `source_entry` contained
heading/descriptor metadata while DEV's was `{}`. The authorized reconciliation
copied **`raw_text` and `source_entry`** exactly from DEV, with a new TEST
`updated_at`; it did not copy DEV's modification timestamp. Every other reading
field was preserved, including the inscription, parsed coordinates/years,
confidence, status and existing notes. No facts or observations were rebuilt.

### Execution and verification

- A full TEST database dump was created and validated with `pg_restore --list`
  before changes. The exact DEV source and TEST before-state were retained in
  protected recovery material.
- The deployed restricted `cemetery_api` role updated the two readings in one
  audited repeatable-read transaction. Row locks and exact before-state checks
  prevented overwriting intervening edits. Audit source was `codex`, external
  subject `codex:user-request`, with an explicit DEV-authoritative HIEBER/EADIE
  reconciliation reason and recovery identifier. Exactly **two reading-update
  audit events** were verified.
- Before/after counts and content fingerprints across **83 public tables**
  matched for unrelated records. Exclusions were only the two authorized reading
  rows, their automatically derived NHG inspections and operational audit/system
  logs. All saved NHG links, other readings, source facts/observations and
  manually edited inspections were included and preserved.
- Normal refresh triggers remained enabled and refreshed **two NHG-derived
  inspections for two linked markers**. No manually edited inspection changed.
- A separate database-enforced read-only connection verified that both saved
  readings match DEV in every field except their new TEST update timestamps:
  **zero remaining reading-content differences**. A fresh DEV inventory matched
  its source snapshot exactly; DEV was not modified.

This completes the reading-text work explicitly excluded from the earlier
link-only reconciliation. That earlier record and its verification reports remain
intact as historical evidence. No application code, version, schema, accounts,
media, configuration or protections changed; TEST remains on immutable v0.2.4.
Pending live login, invitation delivery, token replay, disconnected offline
synchronization and a fresh real Turnstile submission remain pending.

### Reading-text recovery evidence

Protected directory:
`/srv/nhcemeteries/backups/20261110T212345Z-nhg-reading-text-reconciliation`.
It contains validated `database-before.dump`, `reconciliation-plan.json` with
both source/before readings, and `verification.json`. Keep private artifacts
outside Git. Use the retained two-row before-state for any reviewed targeted
recovery; do not restore the whole database over subsequent work.

## November 10, 2026 remaining NHG reading, fact and observation reconciliation

The user authorized applying the remaining NHG differences in TEST with DEV as
authoritative. A fresh comparison identified **2 readings, 21 source facts and
2 observations** requiring updates. Seven source facts were promoted in DEV but
still staged in TEST; their associated burial date fields were reconciled as
part of applying those promotions consistently. Post-commit database-enforced
read-only verification passed at **`2026-11-10T21:37:18.409Z`** (4:37:18 PM EST).

### Applied changes

- **GILLEN, page 197:** changed `Arthur l. Gillen` to `Arthur J. Gillen` in
  `raw_text` and `inscription_text`, and matched DEV's empty `source_entry`.
- **MARSCHY, page 228:** matched DEV's empty `source_entry`; the reading text
  itself was unchanged.
- **21 source facts:** aligned 18 review/promotion decisions (11 reviewed and
  7 promoted, previously staged in TEST), including the seven promoted burial
  references. Corrected three supporting `raw_text` fields: two HAGUE facts on
  page 201 removed the stray `I'` after `LCR`, and EADIE's page-207 fact removed
  the stray bullet. Other fact fields were preserved.
- **2 MARSCHY observations, page 228:** changed the gap and plot-marker
  observations from staged to reviewed, preserving their text.

The seven promotion targets were active burials in the same cemetery as their
readings, and DEV's death dates agreed with the promoted fact dates. TEST's
`death_date` / `death_date_text` fields were matched to DEV as follows; all other
burial fields, including notes, were preserved:

| Burial                    | Previous TEST date/date text      | DEV-authoritative date and date text |
| ------------------------- | --------------------------------- | ------------------------------------ |
| John H. Soergel           | No full date; `1869`              | `1869-03-09`                         |
| Clarence Wesley Soergel   | `1931-06-28` / `June 28, 1931`    | `1925-06-25`                         |
| Johann Heinrich Braurmann | `1875-01-23` / `January 23, 1875` | `1875-01-23`                         |
| Harry Ralph Pfeiffer      | `1986-01-23` / `January 23, 1986` | `1986-01-23`                         |
| Johann Will               | No full date; `1891`              | `1891-04-20`                         |
| Heinrich Killian          | No full date; `1877`              | `1877-12-21`                         |
| Johann G. Sperber/Soergel | No full date; `1877`              | `1877-02-10`                         |

### Preservation and audit

A full TEST database dump was created and validated with `pg_restore --list`
before mutation. Fresh source/before snapshots and the exact field-level plan
were retained. The deployed restricted `cemetery_api` role applied all changes
in one repeatable-read transaction with row locks and exact planning-snapshot
checks. Each target row was checked for unintended field changes. Audit source
was `codex`, external subject `codex:user-request`, with a DEV-authoritative
reconciliation reason and recovery identifier. Exactly **32 update audit events**
were verified: 2 readings, 21 facts, 2 observations and 7 burial records.

Before/after counts and content fingerprints across **83 public tables** matched
for unrelated records. Exclusions were limited to the authorized target rows,
normal derived NHG inspections for **two linked markers**, and operational
audit/system logs. All NHG links, other burial fields, other facts/observations
and manually edited inspections were preserved. Normal refresh triggers stayed
enabled. New review actions carry TEST reconciliation attribution/timestamps;
DEV reviewer identity and timestamps were not copied or backdated.

### Independent final comparison

Fresh repeatable-read, database-enforced read-only snapshots of both environments
confirmed equal counts and **zero remaining NHG content/decision differences**:

| Record type              |   DEV |  TEST |
| ------------------------ | ----: | ----: |
| Import batches           |     3 |     3 |
| Readings                 | 1,523 | 1,523 |
| Gravesite link decisions | 2,608 | 2,608 |
| Marker link decisions    | 2,353 | 2,353 |
| Source facts             | 1,489 | 1,489 |
| Observations             |    48 |    48 |

The comparison normalized the two previously verified equivalent reading UUID
pairs and one equivalent generated source-fact UUID pair, preserving TEST's
local IDs. Reading content, link status/confidence/notes, source-fact content/
review/promotion state and observation content/status match DEV. The seven
promotion targets' saved death-date fields were separately verified. Expected
record-ID, reviewer and timestamp provenance differences remain. A fresh DEV
snapshot exactly matched its pre-action source snapshot; DEV was not modified.

Earlier comparison/reconciliation entries retain their historical scope. No
application version, code, schema, accounts, media, configuration or protections
changed; TEST remains on immutable v0.2.4. Fresh live login, invitation delivery,
token replay, disconnected offline synchronization and a fresh real Turnstile
submission remain pending. This is an NHG reconciliation, not a claim that all
other DEV/TEST data is identical.

### Remaining-reconciliation recovery evidence

Protected directory:
`/srv/nhcemeteries/backups/20261110T213441Z-nhg-remaining-reconciliation`.
It contains validated `database-before.dump`, source/before `reconciliation-plan.json`,
post-commit `verification.json` and independent `final-comparison.json`. Keep
private recovery material outside Git. Use the retained target-row before-state
for reviewed targeted recovery rather than restoring over subsequent TEST work.

## November 10, 2026 unreadable inscription report release

Immutable annotated tag **`v0.2.5`**, commit
`d595d1c3c404ef1934e5b56d7e03362817f3b086`, is deployed to TEST, replacing
v0.2.4 at `880650634483dc6709e67c9dd6bd8b746fe989a0`.
[PR #833](https://github.com/scpeterson/CemeteryMapping/pull/833) adds
**Reports → Data maintenance → Unreadable monument inscriptions** for power
users and above. It matches the word `illegible` case-insensitively and `[-]`
with optional internal whitespace in the latest active inspection's monument/
face inscriptions, including partial readings. Results include inspection
details, location and clickable monument IDs for photography follow-up.
[PR #834](https://github.com/scpeterson/CemeteryMapping/pull/834) prepared the
release. Full [release PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42909602057)
and [exact-main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/42910823103)
passed without rerun before tagging. Prior tags were not moved.

```sh
umask 022
npm exec --yes --package=node@24 -- npm run deploy:test -- --ref v0.2.5
```

Build time is **`2026-11-10T22:09:55Z`** (5:09:55 PM EST); final health was
verified at **`2026-11-10T22:12:19.935Z`** (5:12:19 PM EST). The workflow
validated source/settings/schema, retained database/application/media backups,
built the tagged API Dockerfile without cache, checked an isolated candidate
and switched API/web only. Database and tunnel stayed running. No migration,
database tag, data repair, refresh, restore, seeding or account provisioning ran.
Current TEST data, including the completed NHG reconciliations, was preserved.
Existing public/private configuration and protections stayed in place; runtime
configuration changed only in `GIT_SHA` and `BUILD_TIME`.

### Report access and result verification

- The deployed report catalog and runner were exercised using power-user,
  reader, cemetery-admin and system-admin role contexts, through restricted
  `cemetery_api` connections with database-enforced read-only settings. Power
  users could list/run the report; readers could not list it and execution
  returned **`REPORT_FORBIDDEN`**. Higher-role catalog access passed.
- Cemetery scope checks passed for each of the three active cemeteries, a mixed
  power-user/reader membership context and a user with no assignments. A
  client-supplied cemetery filter did not expand power-user access; no-assignment
  execution returned zero rows. No actual account role or membership changed.
- TEST returned **22 rows / 22 distinct monuments**, all at Trinity Lutheran
  Church Cemetery; Memorial Grove Cemetery and St. Mark Church Cemetery returned
  zero. Every row had inspection evidence and monument navigation metadata.
  The system-admin result set matched the power-user context with access to all
  active cemeteries.
- An independent PostgreSQL expression selected each monument's latest active
  inspection before applying case-insensitive word/whitespace-bracket matching
  to its inscription and faces. It returned the **same 22 monument UUIDs**.
  Release database regressions verify that older unreadable text does not match
  when a newer readable/empty inspection exists, with deleted inspections,
  chronology, faces, plot/standalone markers, duplicate locations and scope covered.
  Browser regressions verify power-user/higher-role report display and navigation.
- These are deployed repository/policy checks plus automated browser regressions,
  **not a fresh authenticated live Access/Auth0 login**. Live auth settings were
  not disabled or bypassed for a hosted report request.

### DEV versus TEST report counts

DEV's read-only report smoke returned **48 monuments**, compared with TEST's 22. A separate read-only latest-inspection comparison found **26 DEV-only
matches and zero TEST-only matches**. All 26 monuments exist in both environments
and have latest inspections in **2026**, but their latest inscription and/or face
data differs. The count difference is existing inspection data, not missing
monuments or a release identity mismatch.

These inspection snapshots are separate from the NHG reading/fact/link records
reconciled earlier. They were **not copied or corrected during this deployment**;
preserving current TEST data takes precedence over making report counts equal.
The 26 inspection differences remain available for a separately authorized
DEV-authoritative review/reconciliation.

### v0.2.5 preservation and usual checks

- API health reported `ok`, TEST, **0.2.5**, the full tagged SHA and matching
  build time. All **200** runtime server/shared hashes matched, with `node`
  runtime, restricted database role, private mode-`0600` environment file and
  **zero API restarts** at verification.
- Compiled frontend identity and a fresh public browser evaluation of
  `workspace-shared-CFYGp7sQ.js` matched the API's TEST/version/SHA/build time.
  The probe used a temporary loopback SSH forward, blocked the widget script
  only in its own context, submitted no form and closed browser/forward afterwards.
- **83** before/after table counts and content fingerprints matched, excluding
  operational `audit_events` and `system_events`. Accounts/access records, media,
  protected settings and tunnel-token ownership passed preservation checks.
  Schema remains **518 applied changesets through file 516**, with no pending
  migrations. All **44** field-shell/manifest URLs passed status, non-HTML asset
  and deployed-hash checks; read-only smoke checks covered 3 cemeteries, 3 grave
  details, 2 headstone details, 6 record-option queries and 3 searches.
- Public `/request-access` returned 200, origin anonymous private API requests
  returned 401, and public `/api/me` redirected to Cloudflare Access with 302.
  Auth0, required Turnstile, TEST hostname validation and trusted loopback proxy
  remained enabled. Missing/forged token POSTs returned application 403 errors
  and created **zero** access-request records.
- Unchanged burst protection/cooldown passed: 12 bounded GET probes returned
  4×404 and 8×429, with **7** identified Cloudflare rate-limit pages. After 15
  seconds a new GET returned normal 404 without a rate-limit page. GET probes
  cannot create access requests and do not promise an exact global cutoff.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline synchronization and a fresh real Turnstile-backed submission remain
**pending**. This release does not establish STAGE/PROD deployment. Historical
deployment/reconciliation records and their original verification scope remain
intact. Refresh TEST to load the new report catalog.

### v0.2.5 recovery material

- Backup: `/srv/nhcemeteries/backups/20261110T220955Z-d595d1c3c404-77381384`.
- Release report:
  `/srv/nhcemeteries/staging/20261110T220955Z-d595d1c3c404-77381384/verification.json`.
- Supplemental checks:
  `/srv/nhcemeteries/staging/20261110T220955Z-d595d1c3c404-77381384/smoke-verification.json`.
- Power-user/reader/scope/result evidence:
  `/srv/nhcemeteries/staging/20261110T220955Z-d595d1c3c404-77381384/report-verification.json`.
- DEV/TEST latest-inspection count comparison:
  `/srv/nhcemeteries/staging/20261110T220955Z-d595d1c3c404-77381384/report-data-comparison.json`.
- Browser metadata evidence:
  `/srv/nhcemeteries/staging/20261110T220955Z-d595d1c3c404-77381384/browser-metadata-verification.json`.

Deployed API image:
`sha256:c2cb080963fe406c051333e0ea2a8751382e29bf258ffc51acba8ac5b09cdf22`.
Keep recovery evidence private and outside Git. Code rollback does not roll back
data/schema; later documentation-only merges do not change the deployed tag.

## November 11, 2026 DEV-authoritative latest-inspection reconciliation

The user authorized reconciling the **26 latest-inspection differences** identified
during v0.2.5 report verification, using DEV as authoritative and preserving other
TEST records. All 26 TEST inspections were updated in one transaction. Post-commit
read-only verification passed at **`2026-11-11T13:55:39.783Z`** (8:55:39 AM EST).
The unreadable-inscription report increased from **22 to 48 monuments** in TEST.

### Scope and identity mapping

Fresh snapshots confirmed each DEV latest inspection was a manually edited
field-survey observation dated **October 21, 2026**; TEST had its older year-only
2026 counterpart. The pairs shared monument UUID, inspection year, source type
and origin key, but had different local inspection/face IDs. The authorized
monument IDs were:

```text
TLC-HS-0507
TLC-HS-0511 through TLC-HS-0525
TLC-HS-0527 through TLC-HS-0530
TLC-HS-0565 through TLC-HS-0570
```

The reconciliation updated only the differing inspection fields:

| Field                                     | Inspections updated |
| ----------------------------------------- | ------------------: |
| Inspection date: year-only → `2026-10-21` |                  26 |
| Condition type                            |                  25 |
| Condition notes                           |                  11 |
| Monument inscription                      |                  26 |
| Face content                              |                  26 |
| `manually_edited`: false → true           |                  26 |

TEST's **26 inspection IDs, origin keys and creation times** were retained.
The **26 existing Front-face IDs** were preserved by matching unique face labels;
DEV's face content was copied to those local identities. TLC-HS-0515 gained its
additional **Top** face with a new TEST-local UUID. No existing face was removed.
TEST update timestamps and audit context identify the new reconciliation rather
than copying DEV's modification timestamps. The manual-edit flag protects these
observations from later automatic field-assessment refreshes.

### Preservation, audit and recovery

- A full TEST database dump was created and validated with `pg_restore --list`
  before mutation. Exact DEV source, TEST before-state, desired values and
  inspection/face ID mappings were retained privately.
- The deployed restricted `cemetery_api` role performed the updates in one
  audited repeatable-read transaction, locking the target rows and requiring
  TEST inspections, photo contexts and condition lookups to equal the planning
  snapshot. Each saved target row was checked for unintended field changes.
- Audit source was `codex`, external subject `codex:user-request`, with an explicit
  DEV-authoritative 26-inspection reconciliation reason and recovery identifier.
  Exactly **26 inspection-update audit events** were verified.
- Before/after counts and content fingerprints across **83 public tables**
  matched for unrelated records. Only the 26 authorized inspection rows and
  operational audit/system logs were excluded. Older inspections, other manually
  edited inspections, root monument records/faces, NHG readings/facts/links,
  burials, accounts, media and photo associations were included and preserved.
- There were **zero TEST photo-context rows** attached to the target monuments'
  inspection history. DEV's **28 inspection photo-context rows were not copied**;
  media/photo reconciliation was outside this operation. The source face objects
  had no embedded media-asset IDs to transfer. This operation establishes
  inspection-content parity, not photo or whole-database parity.

Protected recovery directory:
`/srv/nhcemeteries/backups/20261111T135222Z-latest-inspection-reconciliation`.
It contains validated `database-before.dump`, source/before/desired
`reconciliation-plan.json`, `verification.json`, `final-comparison.json`,
`report-before.json` and `report-after.json`. Keep private artifacts outside Git.
Use the retained target-row before-state for any reviewed targeted recovery;
do not restore the whole database over subsequent TEST work.

### Independent verification

Fresh database-enforced read-only snapshots of DEV and TEST confirmed:

- **26 latest inspections compared; zero content differences** after normalizing
  intentionally local inspection/face IDs and audit timestamps.
- **DEV source unchanged**, including its inspection, condition and photo-context
  snapshot; no DEV mutation was performed.
- **48 distinct unreadable-inscription report monuments in both environments**,
  with the **same monument-ID set**, including all 26 reconciled monuments.
- TEST's independent latest-inspection PostgreSQL expression also returned the
  same **48** monuments. Deployed policy checks confirmed power-user listing/
  execution, reader denial and cemetery/mixed-role/no-assignment scope.

These are repository/policy and read-only verification checks, not a fresh
authenticated live Access/Auth0 login. The original v0.2.5 deployment record and
protected reports correctly retain the earlier **22 TEST versus 48 DEV** results;
this later authorized data action resolves those 26 inspection-content differences.
Refresh or rerun **Reports → Data maintenance → Unreadable monument inscriptions**
to see the updated results.

No code, version, schema, configuration or protection change occurred. TEST remains
on immutable **v0.2.5** at `d595d1c3c404ef1934e5b56d7e03362817f3b086`.
Fresh live login, invitation delivery, token replay, disconnected offline
synchronization and a fresh real Turnstile-backed submission remain pending.
Historical deployment and NHG reconciliation records retain their original scope.

## November 11, 2026 active inspection-photo reconciliation

The user authorized reconciling the **27 active DEV inspection-photo associations**
for the previously reconciled 26 monuments, copying missing files/media records
into TEST and preserving other records. Post-commit read-only verification passed
at **`2026-11-11T14:36:26.280Z`** (9:36:26 AM EST).

### Imported scope

- **27 original JPEG files**, totaling **318,970,966 bytes**, were copied from
  DEV's media directory. Each source file's size matched its media metadata and
  a SHA-256 digest was recorded before transfer. There were no thumbnail files
  referenced by these assets and no image re-encoding or inscription edits.
- TEST gained **27 media records, 27 monument-media links and 27 inspection-photo
  contexts**, covering **25 monuments**. Media UUIDs/storage keys were retained
  from DEV; monument-link and context records received new TEST-local UUIDs.
- All contexts were mapped to the matching TEST-local **October 21, 2026 field
  inspection** and its local face ID. There are **26 Front-face associations and
  one Top-face association**. TLC-HS-0515 has Front and Top photos; TLC-HS-0516
  has two Front photos. TLC-HS-0568 has no active source association and remained
  unchanged. The one deleted DEV association for TLC-HS-0514 was not imported.
- Source capture/upload metadata, filenames, geolocation/device details, notes,
  relationship types and display order were retained. DEV's **20 Primary flags**
  were copied exactly, without choosing new primaries. Twenty source capture-user
  references were mapped to the corresponding existing TEST user; seven assets
  had no capture-user reference. No user account was created or changed.
- New TEST monument links carry `codex:user-request` reconciliation attribution
  and new link timestamps. Media creation/context timestamps and the audit trail
  identify the TEST import; original source capture/upload details remain
  historical metadata rather than a backdated TEST operator action.

### File staging, publication and preservation

A full TEST database dump was created and validated with `pg_restore --list`.
Before-state/source metadata, target inspection/face mappings and file hashes
were retained privately. The actual API media mount was verified as host
`/srv/nhcemeteries/media` → container `/media`.

All **705 existing TEST media files** were inventoried with hashes, sizes,
ownership and permissions. No destination collision or reusable file was found
for the 27 planned storage keys. The source archive was uploaded into private
staging, restricted to the exact expected 27 regular filenames, extracted without
path traversal/symlinks and checked against every expected size and SHA-256 hash.
Only after all checks passed were the files published using exclusive hard links;
**no existing file was overwritten**. New files use mode `0644`, UID/GID `1000`,
and remain protected by the normal authenticated media route.

The deployed restricted `cemetery_api` role inserted all database records in
**one audited repeatable-read transaction**, with link-table locks, current-state
checks, active monument/cemetery checks and normal photo-context/face validation
triggers enabled. Audit source was `codex`, external subject `codex:user-request`,
with an explicit DEV-authoritative 27-photo import reason and recovery identifier.
Exactly **81 create audit events** were verified across the three imported tables.

Before/after counts and content fingerprints across **83 public tables** matched
for existing/unrelated rows, excluding only the 81 authorized new records and
operational audit/system logs. Inspections, local face IDs, root monument records,
older photo associations, NHG data, burials and account data were preserved.
A post-import file scan confirmed all **705 pre-existing files retained their
hashes/ownership/permissions** and all 27 new files matched the source hashes.

### Independent verification

- Fresh database-enforced read-only DEV/TEST inventories confirmed **27 active
  associations in each environment with zero differences**, normalized by
  monument, inspection date/type, local face label, media ID and phase.
- Source media metadata and bytes were unchanged in DEV. TEST's inspection rows
  were unchanged. Primary flags, display order and relationship metadata match DEV.
- All 27 files were read and SHA-256 checked **by the API runtime user (UID 1000)**.
  The deployed photo-context repository returned all **27 mapped inspection/face
  links**; monument-detail queries returned all **27 photos** with their file URLs.
- Anonymous access to an imported photo at the origin returned **401**. No live
  authentication/configuration change was made. This does not claim a new
  authenticated live-browser image download or close the existing login gap.
- The unreadable-inscription report still returns **48 monuments**, matching
  independent PostgreSQL verification. Power-user listing/execution, reader denial
  and cemetery/mixed-role/no-assignment checks continued to pass.

Earlier comparison and inspection-reconciliation records correctly retain their
original missing-photo findings. This later authorized action resolves the **27
active associations**, not the excluded deleted DEV association or all media
differences elsewhere. Refresh the monument record or inspection photo view to
load the imported photos.

No application code/version, schema, configuration or protections changed. TEST
remains on immutable **v0.2.5** at `d595d1c3c404ef1934e5b56d7e03362817f3b086`.
Pending fresh live login, invitation delivery, token replay, disconnected offline
synchronization and a fresh real Turnstile-backed submission remain pending.

### Photo-reconciliation recovery evidence

Protected backup directory:
`/srv/nhcemeteries/backups/20261111T142857Z-inspection-photo-reconciliation`.
It contains validated `database-before.dump`, `reconciliation-plan.json`,
`media-inventory-before.json`, `file-preflight.json`, `file-publication.json`,
`file-verification.json`, `verification.json`, `final-comparison.json` and
`report-after.json`. Private file staging/archive material is retained under
`/srv/nhcemeteries/staging/20261111T142857Z-inspection-photo-reconciliation`.

Keep these artifacts outside Git. For reviewed targeted recovery, use the exact
new record IDs and created-file manifest, first checking subsequent references.
Do not restore the whole database or delete shared/referenced files over later
TEST work. Existing files were not replaced and require no file rollback.

## November 11, 2026 final read-only inspection and photo comparison

After the inspection and photo reconciliations above, a fresh comparison used
**DEV as authoritative** for the same **26 monuments**. Both database inventories
ran in database-enforced **repeatable-read, read-only transactions**, ending with
`ROLLBACK`. File verification only read existing files. No database records, media
files, application code, configuration or protections were changed by this check.

### Results

- **26 latest active inspections in DEV and 26 in TEST**, all dated
  **October 21, 2026**, with **zero substantive differences**. Latest selection
  used inspection year, inspection date, creation time and ID as tie-breakers.
  Dates, source/type, condition, condition notes, inscriptions, manual-edit flags,
  source entries and face content match. Environment-local inspection/face IDs
  and creation/update timestamps were excluded from content equality; omitted
  optional face `designNotes` were treated as an empty string.
- **27 active inspection-photo associations in each environment**, covering
  **25 of the 26 monuments**, with **none missing or extra in TEST**. Comparison
  resolved local inspection and face IDs to monument, inspection year/date/type
  and face label, then compared media ID, phase and maintenance reference.
  TLC-HS-0568 still has no active photo association in either environment.
- The associated media metadata matches after allowing for environment-local
  creation/update timestamps and mapped capture-user IDs. Monument-media
  relationship types, status, notes, **Primary flags and display order match**.
- All **27 original photo files**, totaling **318,970,966 bytes**, were read
  again in both environments. Every file's size and **SHA-256 hash** matched the
  source manifest; there were no missing or differing files in this scope.

### Expected history and verification limits

DEV retains **one deleted association for TLC-HS-0514**; TEST has no corresponding
deleted context. It was deliberately excluded from the active-photo import and
is not an outstanding active-link discrepancy. Local IDs and import/audit
timestamps remain environment-specific, preserving TEST's reconciliation history.

This comparison covers the latest inspections and their active photo associations
for these 26 monuments; it does not assert equality of all historical records or
all media elsewhere. Earlier missing-photo findings, deployment checks and
reconciliation records above remain historical evidence with their original
scope. The previous 48-monument report result was not rerun as part of this final
comparison.

TEST remains **v0.2.5** at `d595d1c3c404ef1934e5b56d7e03362817f3b086`.
Fresh live Access/Auth0 login and authenticated browser image download were not
exercised. Invitation delivery, token replay rejection, disconnected offline
reload/save/reconnect synchronization and a fresh real Turnstile-backed submission
remain pending; this read-only comparison closes none of those verification gaps.

## November 11, 2026 remaining inspection and photo reconciliation

A broader read-only comparison outside the original 26 monuments identified
remaining latest-inspection, active photo-mapping and Primary-flag differences.
The user authorized reconciling them in TEST using **DEV as authoritative**, while
preserving other records. Post-commit read-only repository verification passed
at **`2026-11-11T15:00:41.624Z`** (10:00:41 AM EST), followed by independent
DEV/TEST inventories and report checks.

### Targeted changes

| Scope                       | TEST changes                                                                                                                                                                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing latest inspections | Updated **31** inspections to DEV's dates, conditions, notes, inscriptions, faces, source entries and manual-edit flags where different. Existing inspection/face IDs, creation times and origin keys were retained.                |
| Missing monument            | Added **G-0001** and its link to the already-existing **G-001** gravesite. The gravesite and its reference data were unchanged. Added the active **October 23, 2026** inspection.                                                   |
| Required baseline history   | The normal G-0001 insert trigger created a baseline inspection. It was immediately marked deleted with DEV's baseline content/deletion metadata, leaving only the October 23 inspection active. No existing inspection was deleted. |
| New photos                  | Copied **22 original JPEGs**, totaling **251,363,126 bytes**, with **22 media records, 22 monument links and 22 inspection-photo contexts**. No thumbnails were referenced or images re-encoded.                                    |
| Existing photo mappings     | Updated **5 face assignments** for TLC-HS-0179 and TLC-HS-0577. Nine additional date-mapping differences resolved through the latest-inspection date updates; existing context IDs were retained.                                   |
| Primary flags               | Set **327 existing monument-photo links** to DEV's Primary values. This includes the **326 shared-ID links** found initially plus TLC-HS-0506 after resolving its duplicate identity. No new Primary choice was invented.           |

TLC-HS-0506's existing TEST photo has a different UUID/storage key from DEV but
identical bytes, verified by SHA-256. Its TEST media, monument-link and context
IDs were retained instead of duplicating the file. Comparisons normalize that
single media alias. TLC-HS-0183's unrelated TEST asset with the same filename/size
had a **different** SHA-256; it was preserved and was not substituted for DEV's
photo. The deleted DEV association for TLC-HS-0514 remains excluded.

New media retained source capture/upload metadata, original filenames,
geolocation/device details and notes. **16 capture-user references** mapped to an
existing TEST user; none were omitted and no user account was created or changed.
The other six new assets had no capture-user reference. New TEST records and
audits identify this import; source historical metadata was not presented as a
backdated TEST operator action.

### Backup, transaction and preservation checks

- A full TEST database dump was created and validated with `pg_restore --list`
  before mutation. Fresh DEV/TEST inventories, local identity mappings and source
  hashes formed the exact reconciliation plan. DEV was checked again immediately
  before commit and had not changed.
- All **732 pre-existing TEST media files** were hashed and inventoried with
  sizes, ownership and permissions. Private archive extraction accepted only the
  exact 22 planned regular filenames, rejecting traversal/symlinks. After size
  and SHA-256 validation, exclusive hard links published the new files without
  overwriting any existing file. The 732 original files retained their hashes,
  ownership and permissions; new files use mode `0644`, UID/GID `1000`.
- The complete database operation first passed a **rollback rehearsal**, including
  normal constraints/triggers and source-equality checks. The same scoped plan
  then committed in one audited repeatable-read transaction using the restricted
  `cemetery_api` role, table locks and exact before-state assertions.
- Existing/unrelated row counts and content fingerprints across **83 public
  tables** were identical after excluding only the explicitly planned records and
  operational audit/system logs. Older existing inspections, all **708 original
  active media records**, root records for other monuments, gravesites, NHG data,
  burials and accounts were preserved. Every existing face ID in the 31 updated
  inspections was retained.
- Exactly **434 audit events** were verified: **70 creates, 363 updates and one
  soft-delete of G-0001's newly generated baseline**. Audit source was `codex`,
  subject `codex:user-request`, with the explicit DEV-authoritative reconciliation
  reason and recovery identifier below.

### Independent saved-state verification

Fresh database-enforced read-only inventories confirmed:

- **566 latest active inspections in each environment**, with **zero substantive
  content differences**, including the previously reconciled 26 monuments.
- **729 active inspection-photo associations in each environment**, with **zero
  differences** after resolving local inspection/face IDs and TLC-HS-0506's
  byte-identical media alias. The compared monument-link relationship types,
  status, notes, display order and Primary flags also match.
- G-0001's root content and gravesite link match DEV. Older existing TEST
  inspection rows and all original active media records remain unchanged. DEV's
  metadata and all 22 new source-file hashes were independently rechecked and
  unchanged.
- All **22 new files** passed size/SHA-256 checks while read by the **API runtime
  user (UID 1000)**. Deployed repository checks verified **444 photo contexts** and
  **355 affected monument details**, including their photo references.
- The unreadable-inscription report returns **51 monuments in DEV and TEST**,
  matching independent SQL and the same monument set. TEST gained TLC-HS-0571,
  TLC-HS-0574 and TLC-HS-0575; no prior result was removed. Power-user execution,
  reader denial and cemetery/mixed-role/no-assignment checks passed.
- Origin health remained healthy with **v0.2.5**, SHA
  `d595d1c3c404ef1934e5b56d7e03362817f3b086` and the original November 10 build time.
  Anonymous origin access to an imported photo returned **401**.

Local IDs, existing inspection origin keys and import/audit timestamps remain
environment-specific. This verifies latest inspection content, active photo
associations and the compared link fields; it does not assert equality of all
historical observations or all media metadata/storage elsewhere.

No application deployment, schema, configuration or protection change occurred.
Earlier 22/48-monument report results and missing-photo findings remain historical
records of their original checks; this later reconciliation establishes **51**.
Fresh live Access/Auth0 login, authenticated browser image download, invitation
delivery, token replay rejection, disconnected offline reload/save/reconnect
synchronization and a fresh real Turnstile-backed submission remain pending.

### Remaining-reconciliation recovery evidence

Protected directory:
`/srv/nhcemeteries/backups/20261111T145522Z-remaining-inspection-photo-reconciliation`.
It retains `database-before.dump`, its validated listing, `reconciliation-plan.json`,
`media-inventory-before.json`, `file-publication.json`,
`cemetery-remainder-dry-result.json`, `cemetery-remainder-result.json`,
`cemetery-remainder-final-comparison.json`, `cemetery-remainder-file-verification.json`
and the DEV/TEST report-policy verification JSON files. Private archive/file staging
remains under
`/srv/nhcemeteries/staging/20261111T145522Z-remaining-inspection-photo-reconciliation`.

Keep private evidence outside Git. Use the exact planned IDs, before-state fields
and created-file manifest for any reviewed targeted recovery, first checking later
references. Do not overwrite subsequent TEST work with a whole-database restore or
delete shared/referenced files. TLC-HS-0506's retained photo and the 732 pre-existing
files were not replaced and need no file rollback.

## November 11, 2026 complete DEV-authoritative business-data reconciliation

The broader parity audit found remaining ownership, burial, monument, grave/lot,
place, feature and historical-record differences outside the earlier inspection
and active-photo scope. The user authorized reconciling **all remaining business
data using DEV as authoritative**, preserving TEST authentication, configuration
and audit history. The transaction committed after its final in-transaction check
at **`2026-11-11T20:43:38.598008Z`**. Independent verification completed at
**`2026-11-11T20:44:53.941795Z`** (3:44:53 PM EST).

### Exact parity boundary and changes

All **76 public business/reference tables** were compared as full rows, covering
**30,294 records**. This includes primary/foreign keys, nested JSON, original
timestamps and deleted history, rather than only matching latest observations or
normalizing equivalent local IDs. **24 tables** needed changes; matching rows were
left untouched.

The nine protected tables were not reconciled from DEV:
`app_users`, `app_user_activity`, `app_user_cemetery_access`, `access_requests`,
`field_operations`, `audit_events`, `system_events`, `databasechangelog` and
`databasechangeloglock`. TEST accounts, memberships, activity, access requests,
operation receipts and migration execution history were preserved. All source
user IDs referenced by business records already existed in TEST, so no account,
permission or identity change was required.

The business transaction **created 2,683 rows, updated 1,988 shared rows and
deleted 2,464 TEST-only rows** to establish DEV's canonical record identities and
history. Many changes replaced environment-local keys or timestamps rather than
adding new substantive content. The reconciled scope includes:

- Ownership events, parties, rights and their party associations; verified places;
  burial names/dates, military information and review data; grave features;
  monument attributes, inscriptions, face snapshots and review/provenance data;
  grave/lot assignments and aliases; media status and gravesite links.
- NHG readings, candidate/confirmed link records, source facts and observations,
  including canonical keys for the previously equivalent local records.
- All inspection and photo-context history, using DEV's IDs. The **five extra TEST
  historical inspection rows** were removed. DEV's deleted inspection/photo history
  was imported as deleted history, without making it active.

This later authorization supersedes the earlier policy of retaining TEST-local
inspection/context IDs and the TLC-HS-0506 media alias. Source creation/review/
deletion timestamps now describe DEV's canonical business history; TEST's audit
trail records when and why the import actually occurred. Prior TEST audit entries
retain their original record IDs and payloads. Refresh open TEST record views
after the canonical ID changes.

### Backup, file publication and transaction safeguards

- A full TEST database dump was created and validated with `pg_restore --list`.
  Private source/before-state snapshots, dependency ordering, exact row-key changes
  and source file hashes were retained before mutation. All 76 DEV tables were
  re-read immediately before commit and were unchanged.
- All **755 original files referenced by DEV media records** existed in DEV.
  TEST already had **753 byte-identical files**. Only **two missing originals**,
  totaling **23,996,555 bytes**, were copied through private staging and published
  by exclusive hard links, with no existing path overwritten. New files use
  mode `0644`, UID/GID `1000`.
- Every one of TEST's **754 pre-existing files** retained its bytes, ownership and
  permissions. All **755 DEV originals** then matched TEST by size and SHA-256.
  One old TEST-only physical file was retained for recovery; it no longer has a
  current business media record and is not part of the authoritative file set.
- A full **rollback rehearsal** passed before the identical transaction committed.
  The import used repeatable-read isolation, locks and exact before-state assertions
  with dependency-ordered deletes/inserts/updates. Administrative database access
  was used for transactional trigger control; no password or configuration change
  was made.
- **All audit triggers and native constraints stayed enabled.** Ninety non-audit
  business-derived, timestamp and validation triggers were temporarily suspended
  inside the transaction to avoid generating extra observations, changing source
  timestamps or rejecting intermediate import states. Full typed-row equality to
  DEV, all **158 foreign keys** and active-photo integrity were verified before
  every trigger was restored. Trigger, constraint and primary-key definitions/state
  were independently verified unchanged after commit. No schema change persisted.
- TEST's protected tables were checked against their in-transaction before-state.
  All **41,230 pre-existing audit events** retained their exact content. The import
  appended **7,135 audit events**: **2,683 creates, 1,984 updates, four soft-deletes
  and 2,464 deletes**. Audit source was `codex`, subject `codex:user-request`, with
  the explicit complete DEV-authoritative business-data reconciliation reason and
  recovery identifier below. The rehearsal and committed event breakdowns matched.

### Independent saved-state and application verification

Fresh database-enforced read-only snapshots, taken through the restricted API role,
found **zero differing business tables**: every full row in all **76 tables**
matched DEV exactly, including IDs and historical/deleted records. DEV's complete
business snapshot and all 755 source-file hashes were rechecked and unchanged.

Active counts match in both environments:

| Records                                              | DEV and TEST |
| ---------------------------------------------------- | -----------: |
| Monuments                                            |          566 |
| Gravesites                                           |          783 |
| Burials                                              |          687 |
| Ownership events                                     |           57 |
| Ownership parties                                    |           70 |
| Ownership rights                                     |          147 |
| Places                                               |            6 |
| Grave features                                       |           78 |
| Monument-media links / inspection-photo associations |     729 each |

Deployed repository reads verified **566 monument details, 729 active photo
contexts, 131 changed gravesite details with ownership and 44 changed burial
details**. The API runtime user (UID 1000) could read all **755 originals**;
new-file hashes also passed under that user. The unreadable-inscription report
still returned **51 monuments**, matching independent SQL, with power-user
execution, reader denial and cemetery/mixed-role/no-assignment checks passing.

All **1,401 compared deployed application-source files** remained identical to
DEV. All **eight protected host configuration files** retained their hashes.
Origin health remained healthy on **v0.2.5**,
`d595d1c3c404ef1934e5b56d7e03362817f3b086`, with the original November 10 build
time; anonymous access to an imported photo still returned **401**. No deployment,
application code, authentication, configuration or protection change occurred.

Earlier deployment counts, missing-data findings and local-ID preservation records
above retain their original historical scope. This later operation establishes
complete business-table parity at the verification time; the nine protected tables
and TEST environment configuration intentionally remain independent. Fresh live
Access/Auth0 login, authenticated browser image download, invitation delivery,
token replay rejection, disconnected offline reload/save/reconnect synchronization
and a fresh real Turnstile-backed submission remain pending.

### Complete-reconciliation recovery evidence

Protected directory: `/srv/nhcemeteries/backups/20261111T203652Z-business-parity`.
It retains the validated `database-before.dump`/listing, `cemetery-business-plan.json`,
`cemetery-business-source-files.json`, `media-inventory-before.json`,
`configuration-before.json`, `file-publication.json`, `file-verification.json`,
`host-verification.json`, the private compressed transaction and its builder,
rehearsal/committed results, `cemetery-business-final-verification.json` and the
application/report/code check results. Private file staging remains under
`/srv/nhcemeteries/staging/20261111T203652Z-business-parity`.

Keep these artifacts outside Git: they include business records and before-state
history. Any reviewed recovery must account for canonical key changes, dependency
ordering, subsequent references and later TEST work. Do not blindly restore the
whole database over later changes or delete shared/referenced files; the existing
754 files were not replaced and require no file rollback.

## November 11, 2026 final complete read-only comparison

After the complete business-data reconciliation and its documentation merge
([PR #840](https://github.com/scpeterson/CemeteryMapping/pull/840)), fresh DEV and
TEST comparisons completed at **`2026-11-11T21:18:54.159650Z`** (4:18:54 PM EST).
**DEV was authoritative. No application-code or business-data differences remained.**

Both database snapshots used database-enforced **repeatable-read, read-only
transactions ending in `ROLLBACK`**. Files were only read/hashed. No application
records, media, source files or configuration were changed by the comparison;
report artifacts were written only to local temporary storage.

### Verified equality

- All **30,294 full rows across 76 business/reference tables** match exactly,
  including primary/foreign keys, timestamps, nested JSON and deleted/history
  records. Only row ordering was normalized; no local ID or media alias was
  needed for equality.
- All **1,401 non-documentation application-source files** match. Inside the
  running API container, all **202 checked server/shared/package files** also
  match current DEV files.
- Database definitions match for **1,205 columns, 866 functions and 316 indexes**,
  along with primary keys and trigger definitions/state. The cemetery-membership
  role CHECK has different but equivalent PostgreSQL cast/deparser formatting;
  its allowed roles and behavior are identical.
- All **755 original files referenced by DEV media records**, totaling
  **7,326,068,405 bytes**, match TEST by size and SHA-256. No referenced file is
  missing or different.
- TEST origin health remained healthy on **v0.2.5** at
  `d595d1c3c404ef1934e5b56d7e03362817f3b086`, with build time
  `2026-11-10T22:09:55Z`. DEV main contains newer documentation commits with the
  same application code. Environment files and generated environment-specific
  bundles were excluded from source byte equality.

### Remaining ancillary and excluded differences

The full tracked-file comparison checked **1,666 non-environment files**. Only
`docs/hosted-test.md` and `docs/release-status.md` differed: TEST's deployed release
package retains their older copies, while DEV main includes the merged
reconciliation records. No tracked file was missing. This documentation difference
does not indicate a different application build.

TEST retains **one extra physical file**,
`294eab09-fce0-459c-944a-addf338277e4.jpg`, for recovery. Its SHA-256 matches the
authoritative TLC-HS-0506 photo. No current TEST media row references this retained
copy, and all authoritative media records and associations match DEV. It was not
deleted during this read-only check.

The same nine protected tables remain outside business-data equality:
`app_users`, `app_user_activity`, `app_user_cemetery_access`, `access_requests`,
`field_operations`, `audit_events`, `system_events`, `databasechangelog` and
`databasechangeloglock`. These cover TEST authentication/onboarding, operational
receipts, audit/system logs and migration execution history. In particular, TEST
has **one field-operation receipt** versus none in DEV; both have **518 migration
rows**, with different execution metadata. Account/membership/access-request and
audit/log records also remain environment-specific. These exclusions were reported
explicitly, not counted as matching business data.

Earlier deployment counts, missing-data findings, reconciliation actions and
recovery records above retain their original historical scope. This final check
establishes parity at its verification time and performs no further reconciliation
or deployment. It did not rerun report-role checks or perform fresh live
Access/Auth0 login, authenticated browser image download, invitation delivery,
token replay rejection, disconnected offline reload/save/reconnect synchronization
or a fresh real Turnstile-backed submission. Those pending verification gaps remain
open; the preceding reconciliation's report/application checks retain their own
recorded scope.

## November 11, 2026 deployed documentation sync

The user authorized updating only the deployed TEST copies of
`docs/hosted-test.md` and `docs/release-status.md` to match DEV, preserving
application code, data, authentication and configuration. File/runtime verification
passed at **`2026-11-11T21:22:47.692Z`**; independent read-only database verification
completed at **`2026-11-11T21:23:17.738914Z`** (4:23:17 PM EST).

### Changes and verification

- The two original documents were backed up privately before replacement. DEV
  copies were staged and hash-checked, then published using atomic replacement
  with the original deployed ownership and permissions retained.
- Both deployed documents matched DEV by SHA-256. All **1,666 tracked
  non-environment files** then matched DEV, including the **1,664 non-target
  files**, which were unchanged. The **202 running API source/package files**
  continued to match DEV.
- Before/after database-enforced read-only snapshots confirmed all **30,294
  business rows in 76 tables** were unchanged, along with all **nine protected
  authentication/operational/audit/migration tables**, user identities and database
  schema metadata. No application record or audit event was added or altered by
  this file-only operation.
- All **eight protected host configuration files** retained their hashes. Origin
  health remained healthy on **v0.2.5** at
  `d595d1c3c404ef1934e5b56d7e03362817f3b086`, with the original
  `2026-11-10T22:09:55Z` build time. No application deployment, restart, version,
  authentication, configuration or protection change was performed.

Recovery and verification evidence is retained under
`/srv/nhcemeteries/backups/20261111T212220Z-deployed-documentation-sync`, including
the original documents, `before-state.json`, `expected-source.json`,
`file-verification.json` and `final-verification.json`. Private staging is under
`/srv/nhcemeteries/staging/20261111T212220Z-deployed-documentation-sync`.
Use the backed-up documents for any reviewed targeted recovery; do not overwrite
later documentation changes without checking their current contents.

The earlier final comparison's finding of two older deployed documents remains
accurate historical evidence; this later action resolved it. The retained
unreferenced recovery media file and environment-specific operational records were
not changed. Publishing this record uses the same documentation-only procedure:
merge its PR, copy the merged runbook and release-status documents to TEST, then
verify their hashes and preservation checks. Publication evidence is kept with
the private document backups; it does not constitute an application release.

Historical deployment/reconciliation records and all pending gaps remain intact.
This documentation sync did not rerun report-role checks or exercise fresh live
Access/Auth0 login, authenticated browser image download, invitation delivery,
token replay rejection, disconnected offline reload/save/reconnect synchronization
or a fresh real Turnstile-backed submission. Those verification gaps remain open.

## November 11, 2026 DEV v0.2.5 runtime update

The user requested that DEV run the latest version. Fetching main and release
tags confirmed **v0.2.5** was the latest release and DEV's checkout was already
current at `9b9db34d5565af5afceba3828b5b70abde39bb76`. However, the long-running
DEV API still reported **v0.2.4**, with startup revision `27a9773f20bd`.
Earlier source-file comparisons retained their original scope: identical files
on disk did not establish that DEV's running processes had reloaded release
metadata. Application-file changes since that startup revision were limited to
package version metadata, plus changelog/documentation updates.

DEV's existing API/frontend supervisor was restarted from the current checkout
at **`2026-11-11T21:34:56.217962Z`**, preserving its existing launch environment
and updating only `APP_VERSION`, `GIT_SHA` and `BUILD_TIME` metadata. No dependency
upgrade, migration, seed, data reconciliation or configuration edit was needed.
The database service and TEST services were left running.

### Verification

- At **`2026-11-11T21:35:13.009Z`** (4:35:13 PM EST), DEV API health returned
  `status: ok`, environment **DEV**, version **0.2.5**, revision
  **`9b9db34d5565`**, build/start metadata **`2026-11-11T21:34:56.217962Z`** and
  database **`cemetery_mapping_dev`**.
- The frontend returned **200** on `127.0.0.1:5173`. Its served Vite definitions
  for application version, Git revision and build time matched the API exactly.
  The API remained on `127.0.0.1:3001`. Open DEV tabs should be refreshed to load
  the new runtime metadata.
- All **nine DEV environment/configuration files** checked retained their hashes.
  Existing launch-environment values were preserved apart from the three intended
  version metadata fields. Authentication settings were unchanged.
- Database-enforced read-only before/after snapshots confirmed all **30,294
  business rows across 76 tables** were unchanged. All **nine protected
  authentication/operational/audit/migration tables**, user identities and schema
  metadata were also unchanged. No audit or business record was added by this
  restart and verification.
- The checkout remained on current main with no tracked source changes. User
  untracked files were untouched. TEST remained on its existing exact **v0.2.5**
  release at `d595d1c3c404ef1934e5b56d7e03362817f3b086`; this operation did not
  deploy or restart TEST's application.

The DEV revision/build time above identify that restart. Later documentation-only
commits do not require another application restart. Publishing this record uses a
documentation PR followed by copying the merged runbook/release-status files to
TEST, with original-file backups and hash/data/configuration preservation checks.
That publication does not change TEST's runtime release.

Historical deployment, parity and documentation-sync records remain intact.
This DEV update did not rerun report-role checks or verify fresh live Access/Auth0
login, authenticated browser image download, invitation delivery, token replay
rejection, disconnected offline reload/save/reconnect synchronization or a fresh
real Turnstile-backed submission. Those pending verification gaps remain open.

## November 11, 2026 What's new TEST deployment

The user requested deployment of the merged version-badge change from
[PR #844](https://github.com/scpeterson/CemeteryMapping/pull/844). TEST now runs
exact main revision **`87833b366068968920468c2d643c5ad6b51fa0fd`**, built at
**`2026-11-12T01:29:22Z`** (November 11, 8:29:22 PM EST). This is a
**v0.2.5-based main build**, not a new tagged release: the displayed package
version remains **0.2.5**, and the existing immutable v0.2.5 tag was not moved.
The badge's revision/build hover details identify the newer TEST build.

Clicking the badge opens What's new for all signed-in roles, with plain-language
notes for the installed version. Existing hover details remain unchanged.
The v0.2.5 notes describe the unreadable-inscription report; the new panel is
part of the main build deployed here, rather than a retrospective tag change.

### Deployment and recovery evidence

- Required checks passed for the exact merged commit, including lint/unit/build,
  documentation, database/Docker startup and all four browser-test shards
  ([CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/43134007053)).
- Deployment used `npm run deploy:test -- --ref
87833b366068968920468c2d643c5ad6b51fa0fd`. The workflow validated the archive,
  verified Liquibase schema validation/status, and applied no migrations or seeds.
- The first preparation attempt stopped before service changes because a private
  local umask made archived changelog files unreadable to non-root Liquibase.
  Rebuilding with normal source-file permissions resolved it; all gates reran.
  Private settings and recovery directories retained their protected permissions.
- Validated database dumps, the previous application/settings and a checksummed
  complete media archive were retained under
  `/srv/nhcemeteries/backups/20261112T012922Z-87833b366068-810ce136`.
  The candidate API passed startup, non-root/private-environment, Auth0 and
  database checks before switching API/web. Database and tunnel remained running.
- Private installer results are at
  `/srv/nhcemeteries/staging/20261112T012922Z-87833b366068-810ce136/verification.json`.
  Do not publish private settings, backup contents or command logs.

### Verification results

- Installer health verification at **`2026-11-12T01:38:00.271Z`** returned healthy
  **TEST**, database `cemetery_mapping_test`, package **0.2.5**, the exact revision
  and build time above. The API had zero restarts. All **200 server/shared runtime
  files** matched the release manifest; the full source/frontend manifest passed.
- The served frontend was **200** and its version/revision/build metadata matched
  the API exactly. Public HTTPS `/request-access` was **200**; nginx validation
  passed. Anonymous `/api/me` and the real `/media/<storage-key>` route remained
  **401**. Existing Auth0, Cloudflare/tunnel, Turnstile and burst-protection
  configuration was preserved; no security control was edited.
- Browser smoke checks loaded the **actual deployed production assets** through a
  localhost SSH tunnel. All four role fixtures (reader, power-user,
  cemetery-admin, admin) passed badge clicking, exact installed-release notes,
  unchanged hover title before/after closing, Close/Escape, Enter/Space, focus
  containment/restoration and a **320-pixel** layout. A screenshot was inspected.
  Only the identity-provider module and API responses were browser-local fixtures;
  no deployed file or authentication setting was changed and no write request
  was sent. This does **not** verify a fresh live Access/Auth0 login.
- Before/after read-only fingerprints confirmed all **30,294 business rows across
  76 tables**, all **nine protected authentication/operational/audit/migration
  tables**, user identities and constraints/triggers/primary-key metadata were
  unchanged. Only aggregate counts and one-way fingerprints were exported for
  the post-deployment comparison. Runtime configuration changed only intended
  revision/build metadata; all other protected settings and ownership checks
  passed.
- SHA-256 verification found zero missing or differing files among all **755
  canonical originals** (7,326,068,405 bytes). The existing extra TLC-HS-0506
  recovery copy remained present and byte-identical; all **756 physical files**
  and their deployment inventory were preserved.

### Measurements and pending verification

The production bundle check passed with the original **701 KiB core** limit
unchanged. An additional measurement of this fully configured TEST artifact
found **717,923 core gzip bytes**, **99 bytes above** that threshold
(**701.10 KiB**), across 40 JavaScript chunks (747,380 total gzip bytes before
separate-entry/map allowances). The automated budget gate currently runs on the
production build; this TEST-specific measurement remains an explicit follow-up,
not a claimed passing TEST bundle check or a reason to raise the limit.

Retaining the full recovery archive leaves about **3 GB free on the 77 GB TEST
volume (97% used)**. Capacity/retention follow-up is needed before further large
media backups; no historical backup or media was deleted during this deployment.

Historical records and pending fresh live Access/Auth0 login, authenticated
browser image download, invitation delivery, real token replay rejection,
disconnected offline reload/save/reconnect synchronization and fresh real
Turnstile-backed submission gaps remain open. Mocked browser checks do not close
those gaps. No STAGE or PROD deployment occurred. This record is published through
a documentation PR, followed by a backed-up documentation-only sync to TEST with
source/configuration hashes, health and data-preservation verification; that sync
does not rebuild or restart the application.

## November 12, 2026 Koenig gravesite correction

Migration **517-split-e-0543-koenig-gravesites** was rehearsed and applied to
hosted TEST. Margareta Köenig remains in E-0543 with its polygon unchanged.
Nicholas Köenig has the new adjoining E-0543A (`TLC-GPS-0543-01`) immediately
southeast. TLC-HS-0543 remains fixed and links to both graves. The owner accepts
the estimated historic-boundary overlap with E-0573; measured mapped overlap is
approximately 0.7824 square metres. No neighboring graves were moved.

Hosted burial records retain their existing ASCII `Koenig` names and all other
burial details. The initial rehearsal stopped on the original accented-name
prerequisite without changing live TEST. Migration 517 now accepts either exact
spelling, with DEV's prior checksum explicitly accepted; all five isolated tests
and DEV Liquibase validation passed. See [ADR 0207](adr/0207-split-e-0543-koenig-gravesites.md).

The successful rehearsal restored a validated hosted database dump into a
separate disposable database. All unrelated public application-table fingerprints
matched before/after. API/web were then briefly paused for a final validated
backup, confirmation that live input matched the rehearsal, and Liquibase
application. Only `gravesites`, `burials`, `headstone_gravesites`, `audit_events`
and `databasechangelog` changed. Additional comparisons preserved all neighboring
graves, original E-0543 geometry, burial details and unrelated burial rows;
headstones, monument/burial links, identities, settings and media-reference tables
were unchanged. No media files were modified.

Both grave polygons are valid and adjoining, with Nicholas southeast of Margareta.
Liquibase recorded migration 517 as `EXECUTED` and reports no pending changes.
Restricted API grants were refreshed, the disposable database was removed, API/web
were restarted and `/api/health` returned `ok`. The public request-access page
returned HTTP 200. The application release remains
`87833b366068968920468c2d643c5ad6b51fa0fd`, built `2026-11-12T01:29:22Z`;
this was a database correction, with no application build or Production change.
Fresh interactive Auth0 login was not exercised.

Protected recovery material and verification reports are retained under
`/srv/nhcemeteries/backups/koenig-0543-20261112-r3/`, including `live-before.dump`,
`rehearsal-report.json`, `verification.json`, before/after health and Liquibase
status, the prior changelog and the deployment script. Earlier failed rehearsal
artifacts remain in the corresponding initial and `-r2` directories. Recovery
uses a reviewed forward correction or the pre-migration backup with subsequent
edits accounted for; automatic SQL rollback is empty.

## November 12, 2026 security, dependency and MapLibre release

Hosted TEST runs merged revision **`3763e2f062d88de9beb135c5023fe73f09b21d06`**,
package **0.2.5**, built **`2026-11-12T16:22:52Z`**. Exact main-commit CI passed
before the standard backup/candidate/cutover workflow ran. The previous runtime
was `87833b366068968920468c2d643c5ad6b51fa0fd`. No schema migrations, database
restores or seeds were performed; Liquibase remains 4.33.0 and TypeScript 6.0.3.

The API now runs Node **24.22.3**, body-parser **2.4.0** and qs **6.17.1**.
The actual deployed production dependency audit returned **zero known
vulnerabilities**. Build-only Vite tooling is excluded from production dependencies.
The frontend includes MapLibre **6.18.0**, updated Vite/React tooling, Lucide and
Auth0 dependencies from the reviewed lockfile. Nginx is **1.30.6**. Cloudflared
**2026.11.0** was rolled through a ready temporary replica, then the regular
connector was recreated and verified with four ready connections. The temporary
replica was removed; public HTTPS returned 200 afterward.

Validation confirmed healthy TEST/database/release metadata, zero API restarts,
all **201** server/shared runtime hashes and the complete release manifest.
Anonymous private API and a real media route returned **401**. Auth0, Turnstile,
access controls and protected settings were preserved. Actual deployed-asset
browser fixtures passed for reader, power-user, cemetery-admin and admin roles:
MapLibre worker loading, WebGL2 canvas, zoom controls, release notes, keyboard/focus
behavior and 320-pixel layout. Identity/API fixtures were browser-local and no
live write requests were sent; fresh interactive Access/Auth0 login was not tested.

Independent before/after checks found **all 84 application tables / 70,724 rows**,
schema constraints/triggers and all **756 physical media files / 7,336,086,948
bytes** unchanged. Media comparisons used SHA-256, including the retained recovery
copy. The standard installer separately verified account/media preservation and
validated database/application/media recovery material.

Canonical Node gzip measurements of actual deployed assets report MapLibre
vendor/worker runtime **425.95 → 427.41 KiB (+1.46 KiB)**. Its **0.41 KiB** excess
over the former map limit is allowed and reported under
[ADR 0209](adr/0209-maplibre-growth-reporting.md). Actual hosted adjusted core is
**701.13 / 701 KiB**, compared with **701.10 KiB** for the previous deployed
frontend under the same checker: a pre-existing hosted-build overage plus **0.03
KiB** additional overhead. The exact-commit CI production build passed; hosted
TEST is built with its own public settings and release metadata. The canonical
hosted bundle check therefore still reports the small core overage. No application
budget was raised and this is not recorded as an unrestricted bundle-check pass.

Disposable Docker build-cache cleanup reclaimed **1.344 GB**. Existing recovery
images, backups and database volumes were retained. The host still has only about
**2.9 GB free (97% used)**; capacity/backup-retention follow-up remains necessary.
API and tunnel health were rechecked after cleanup.

Recovery and installer verification are under
`/srv/nhcemeteries/backups/20261112T162252Z-3763e2f062d8-6b0733dd/` and
`/srv/nhcemeteries/staging/20261112T162252Z-3763e2f062d8-6b0733dd/verification.json`.
Additional table/schema/media fingerprints, runtime audit, tunnel/browser/final
health reports and canonical before/after bundle reports are retained privately
under `/srv/nhcemeteries/backups/dependency-refresh-20261112/`.
Production was not changed.

## November 13, 2026 encrypted Spaces backup and verified cleanup

Hosted TEST now has a private DigitalOcean Spaces Standard repository in SFO3,
with restic encryption and an independently held recovery password. See the
[backup retention runbook](backup-retention.md#november-13-2026-setup-and-recovery-verification)
for verified snapshots, restore results, policy and operations.

Before local removal, all 5,005 selected files passed decrypted offsite readback
against SHA-256/size records and a subsequent comparison with local sources.
Manifest-gated cleanup removed 16 reviewed backup/staging roots and reduced root
disk usage from **97% to 74%, leaving about 20 GiB free**. The latest four
verified deployment recovery sets, PostgreSQL upgrade recovery hold, live media,
Docker images and database volumes were retained. This operation did not deploy
a new application release or migrate the database.

The fresh daily snapshot also passed complete decrypted readback, and offsite
retention passed its dry run and application. Daily backups, weekly local/offsite
retention, monthly repository readback, hourly status logging, and protected log
rotation are enabled. Initial status reported no disk or backup-freshness warning
or critical condition. The application remains on `3763e2f`; the backup tooling
was installed separately from merged, CI-passed main `06e687a`.

## November 14, 2026 assignment, PostGIS and lookup releases

These completed hosted TEST releases supersede the November 12 code/database
status above. They are separate recovery boundaries; the private operations
repository retains account-specific deployment and recovery evidence.

| Release                                                                                                       | Merged application revision | Verified scope                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C-0384 assignment, [PR #865](https://github.com/scpeterson/CemeteryMapping/pull/865)                          | `cc38a6c`                   | Migration 518 assigns C-0384 to C-88; geometry and marker remain unchanged. Surrounding geometry remains separate review.                                |
| PostGIS compatibility upgrade, [PR #848](https://github.com/scpeterson/CemeteryMapping/pull/848)              | `81c8a07`                   | PostgreSQL remains 18.6; PostGIS/topology upgraded to 3.7.0. Legacy TIGER 3.6.4 data/address behavior and cemetery geometry/associations were preserved. |
| Shared grave feature lookup administration, [PR #866](https://github.com/scpeterson/CemeteryMapping/pull/866) | `abe04ce`                   | System admins can maintain types, subtypes, materials and placements across cemeteries. Existing values and permissions were preserved.                  |

The extension upgrade used backups and disposable restore/geometry comparisons.
Its cold physical archive was validated but a full physical host/media restore
was not rehearsed. Existing spatial findings were retained, not declared fixed.
Subsequent API/web code releases do not update installed extension SQL or reverse
migration 518. Use the [PostGIS compatibility guidance](postgresql-18-upgrade.md#postgis-36-to-37-within-postgresql-18)
for version-specific constraints.

Lookup UI checks used an authenticated system-admin session and unsaved drafts.
Create/edit/deactivate behavior and cemetery-admin denial used approved isolated
role/database contexts because no active hosted cemetery-admin account was
available. This does not claim a live cemetery-admin sign-in or saved lookup edit.

## November 15, 2026 inspection face controls and source attribution

Hosted TEST was deployed from exact CI-passed main
**`60d628543781a7aa574264bd419d43137e3ac329`**
([PR #868](https://github.com/scpeterson/CemeteryMapping/pull/868)), package
**0.2.5**, build **`2026-11-15T18:41:27Z`**. The immediate predecessor,
`018adb8` ([PR #867](https://github.com/scpeterson/CemeteryMapping/pull/867)),
introduced the stored marker-face Illegible/Blank controls earlier that day.

The backup-first release verified schema/release integrity, candidate startup,
Auth0, protected settings, API/web cutover, frontend manifest and 202 runtime
source/shared file hashes. Health was ok in TEST on the expected database and
revision, with zero API restarts. Public HTTPS and anonymous marker read/update
rejection passed. No database restart, migration or bulk data conversion occurred;
schema remains through migration file 518, PostgreSQL 18.6, PostGIS/topology 3.7.0
and legacy TIGER 3.6.4. No DEV/local TEST/STAGE/PRODUCTION deployment occurred.

Verification scope:

- The existing authorized system-admin TEST Chrome session loaded the exact
  release; no fresh Access/Auth0 sign-in was required. The narrow detail panel
  showed checkboxes beside labels with matching rounded field borders. Legitimate
  text disabled both flags, flags were mutually exclusive, and checking/unchecking
  locked/unlocked text. Mixed text and standalone legacy placeholder handling
  behaved as documented.
- Selecting an older NHG inspection kept Current marker reading attributed to
  the latest field inspection, including its unknown exact date. An empty latest
  face did not borrow older text. In an unsaved draft, canceling the archival
  prompt kept current text; accepting it retained the exact reading in history.
  History survived flag changes and appeared in Review & save. The draft was
  explicitly discarded and the original reading remained unchanged. **No live
  Save inspection was submitted.**
- Six isolated browser regressions passed on identical merged source, including
  1280px/390px label geometry, saves, reloads, copied evidence and draft recovery.
  These mocked fixtures are separate from live authentication/phone evidence.
- The deployed image's real inspection validation/insert/update functions ran
  14 rollback-only database round trips using the restricted runtime role,
  temporary copies and the actual inspection BEFORE trigger. Flags, eight exact
  mixed-text cases, history, older-client compatibility and stale-save rejection
  passed. Both older snapshots and stored marker/history remained exact. These
  were function/database checks, not authenticated HTTP saves.
- All 84 application-table fingerprints matched after runtime checks. At final
  browser verification, 83 matched and only expected authenticated activity had
  changed. Existing source evidence, inspections, geometry, markers, memberships,
  lookups and media references were preserved; no persistent fixtures remained.

Private backups and reports remain outside this public documentation. Report/log
copies retained locally are not new off-host database/media backups. This release
does not establish a full recovery restore rehearsal or a new capacity/retention
audit. See the [inspection workflow](operator-workflows.md#inspection-history),
[photo permissions](operator-workflows.md#photo-collection), and [report workflow and deployment requirement](operator-workflows.md#unreadable-monument-inscriptions-report).
Adding these records to source does not itself publish documentation to hosted
TEST or redeploy the application.

### Policy administration verification (migration 522)

After backup/rehearsal, apply migrations and re-run the reviewed API role grants before switching API/web. Confirm schema 522, SELECT-only policy/history tables and EXECUTE on the guarded policy function. Verify system-admin scope choices and inherited sources. With an existing assigned cemetery-admin account or an isolated role fixture, verify own-scope access and denial of system/other-cemetery edits; power users/readers must be denied. Prefer rollback-only previews against real cemetery data. Use disposable fixtures for save/history/concurrency checks so operational rules are not changed by verification. Check desktop/mobile layout, draft invalidation, expired/stale preview rejection, conflict messages and history pagination. Optional preview secrets must remain private API-only configuration; see [Location policies](location-policies.md).

## November 24, 2026: runtime consistency and hosted capacity

At that verification, the active DEV, local TEST and hosted TEST application revision was
**`aa4b0b7e6d95864524366de5e499a796e1618d05`**, package **0.3.0**.
Hosted build time is **`2026-11-24T00:42:02Z`**; refreshed local DEV and TEST
metadata records **`2026-11-24T14:16:07.447Z`** and
**`2026-11-24T14:16:07.482Z`**, respectively. Build timestamps describe different
builds of the same application revision. This supersedes the older runtime
metadata and code-deployment entries above; no application migration or business
refresh was performed during this consistency work.

The maintained read-only audit verified **78 business tables / 22,113 rows**,
including deleted history and geometry EWKB, and **789 media files /
7,651,886,763 bytes** equal across all three environments. Application source and
dependency/runtime configuration, public columns/functions and active database
extension versions matched. Active databases run PostgreSQL **18.6**, PostGIS and
topology **3.7.0**, retaining legacy TIGER **3.6.4**. Users, access settings,
operational history and migration-ledger rows remain intentionally separate.
See [environment consistency](environment-consistency.md) for the command,
comparison scope, protected exclusions and controlled refresh procedure.

Both local database containers were recreated from the pinned compatibility
image, retaining their original volumes and published ports. Fresh full-cluster
logical dumps, role/configuration evidence and validated cold physical archives
were taken first. Before/after fingerprints, including geometry and sequences,
matched for the DEV and TEST application/historical databases. DEV retained two
non-template databases and local TEST seven. Roles, credentials and container
environment/port bindings were unchanged; image metadata is now available for
both running containers. Historical databases retain their earlier extension
versions; they were not silently migrated.

Local services now use checkout-specific macOS LaunchAgents. DEV reports the
current revision/build time. TEST serves its dedicated captured API/shared source
and frontend build rather than root `dist`. Terminating the owned TEST API child
proved automatic pair recovery with the same release. A separate root frontend
build did not change TEST's served artifact. Anonymous identity requests return
**401**; the private runtime profiles retain each environment's own Auth0 values.

Hosted root disk initially had about **6.2 GiB** free (**92%** used), insufficient
for another full media snapshot. Existing guarded retention encrypted and
verified offsite snapshot `4ba5414d…` before removing seven eligible older
backup/staging roots (about **78 MiB**). Separately, **37** reviewed old versioned
API images and **four** confirmed-unused vendor images were archived off-host
and verified against their OCI manifests, configuration and content digests before
removal. Current service images, four recent release rollback sets, manual
rollback/upgrade holds and every database volume were retained.

Final root capacity was **17,147,523,072 bytes free** (about **16.0 GiB**),
**80%** used. Both disk warning/critical flags were false; the verified daily
offsite backup was about **10.8 hours** old. All four hosted containers remained
running and the database healthy. The application release was unchanged.
Archives, raw fingerprints, configuration evidence and full database/media
recovery material remain private. Local off-host image archives are recovery
copies, not evidence of a new encrypted daily database backup or a complete
host/media restore rehearsal. Continue capacity alerts: a later new full media
snapshot consumes substantial space even though the immediate warning is clear.

Fresh DEV Auth0 sign-in loaded all three cemeteries and authenticated existing
marker-photo readback. It also exposed a local TEST gap: port **5174** must be
registered in the TEST SPA client's exact callback/logout/web-origin lists;
cached sessions did not prove that configuration. With explicit approval, only
the dedicated Local TEST client received `http://127.0.0.1:5174` in all three
lists; existing 5173 entries were retained and persistence was confirmed after
reload. Hosted TEST uses a separate SPA client, which was not edited. Local TEST
fresh login/logout, three-cemetery record access and existing-photo readback then
passed with the existing Google-mapped admin identity. A password identity with
the same email was correctly denied because its Auth0 subject is different; no
user mapping, role or cemetery assignment was changed. Hosted TEST also
passed a fresh Cloudflare Access sign-in and application logout/login using its
existing password-mapped admin identity, loading the same three cemeteries and
784 search results, with authenticated existing-photo readback. Its Google
identity was correctly denied. These different providers are intentional
environment-specific mappings, not accounts to merge. Physical-phone offline
observation/photo/reconnect verification was explicitly deferred by the user.
The isolated built-browser workflow suite passed **63 tests**, with one
source-module-only vault test intentionally skipped in built mode. Coverage
included original photo persistence/retry, reader restrictions, real browser
offline reload/service-worker cache behavior and reconnect queues. Lint,
**939** server/script tests, **five** Python tests, the TEST frontend build, and
Jekyll build/link validation also passed. These fixture-backed checks are separate
from live sign-in and phone evidence.
