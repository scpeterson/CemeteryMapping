---
---

# Release status and deployment checks

## December 29, 2026: version 0.6.0 released and verified

[PR #1107](https://github.com/scpeterson/CemeteryMapping/pull/1107) passed all
13 checks and merged as `09b69b43bc853d55edb5eddf7cafb049afd2b8b5`. All 12
[post-merge CI checks](https://github.com/scpeterson/CemeteryMapping/actions/runs/52582234445)
passed before publication of the annotated tag and
[GitHub Release v0.6.0](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.6.0).
The [changelog](https://github.com/scpeterson/CemeteryMapping/blob/v0.6.0/CHANGELOG.md)
covers release browsing, safer record creation and ownership transactions,
search and map improvements, and offline cache recovery.

**DEV, local TEST and hosted TEST** passed signed-in desktop Chrome checks on
that commit. Each showed 784 results across three cemeteries. STAGE and PROD
passed build checks only. Neither has a configured deployment target.

Schema remained at migration **529**. No data or media refresh ran.
[Build times, browser checks and recovery](hosted-test.md#december-29-2026-version-060-deployment)
document the rollout. Physical-phone offline and reconnect testing remains open.

## December 22, 2026: Application recovery and API deadlines

Both changes merged into `main` after all 12 pull request checks passed for
each. These results cover CI. The latest verified deployment at that time was
the December 21 rollout.

- [PR #1075](https://github.com/scpeterson/CemeteryMapping/pull/1075)
  (`dbc31e77`) added recovery for 35 lazy-loaded components. Users can save
  work before refreshing after a failed download.
- [PR #1076](https://github.com/scpeterson/CemeteryMapping/pull/1076)
  (`15b98a3e`) added request deadlines and bounded map startup retries.
  Writes and uploads are never automatically replayed by the API client.

Neither change requires a database migration or a bundle limit increase.
See [operator recovery guidance](operator-workflows.md#recovering-from-load-and-save-errors)
and [API deadlines and retries](frontend-development.md#api-deadlines-and-retries).

## December 21, 2026: MapLibre GL JS 6.23.0 rollout

[PR #1061](https://github.com/scpeterson/CemeteryMapping/pull/1061) upgraded
MapLibre GL JS from **6.22.0** to **6.23.0**. DEV, local TEST and hosted TEST
run **0.5.0 / `c8739182` / Node 26.15.1**. All 12 applicable PR checks and all
11 applicable [post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50812422744)
passed. CI skipped documentation validation for the dependency change.

The production build contains **40.52 KiB less gzipped JavaScript** (5.4%).
Both builds used the same CI metadata and produced 31 JavaScript chunks.
All measurements below are in KiB gzip.

| Measure                           | 6.22.0 | 6.23.0 |
| --------------------------------- | -----: | -----: |
| Largest MapLibre vendor chunk     | 290.50 | 256.66 |
| MapLibre vendor chunks and worker | 438.53 | 398.01 |
| MapLibre growth credit            |  23.53 |   0.00 |
| Adjusted core JavaScript          | 708.96 | 691.98 |
| Total JavaScript                  | 750.28 | 709.76 |

The previous build exceeded the historical 285 KiB vendor threshold by
5.50 KiB and the 427 KiB combined threshold by 11.53 KiB. The new build
falls below both. Under [ADR 0209](adr/0209-maplibre-growth-reporting.md),
only map runtime growth above 415 KiB is deducted from core. The new build
needs no credit and leaves **20.02 KiB** under the unchanged 712 KiB core
limit. No bundle limits changed.

See the [map verification and recovery record](hosted-test.md#december-21-2026-maplibre-gl-js-6230-rollout).

## December 19, 2026: Auth0 React 2.32.0 rollout

[PR #1059](https://github.com/scpeterson/CemeteryMapping/pull/1059) upgraded
Auth0 React and its SPA SDK from **2.31.0** to **2.32.0**. DEV, local TEST
and hosted TEST run **0.5.0 / `63e34a6d` / Node 26.15.1**. All 12 applicable
PR checks and all 11 applicable [post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50533456011)
passed. Both workflows skipped documentation validation for the code change.

The production build with Auth0 enabled measured **67.92 KiB** for authentication
and **709.03 KiB** for adjusted core JavaScript. The new gzip limits are
**70 KiB** and **712 KiB**, respectively. Both remain enforced.
See the [bundle policy](adr/0001-vite-react-typescript-frontend.md#auth0-bundle-budgets)
and [verification and recovery record](hosted-test.md#december-19-2026-auth0-react-2320-rollout).

## December 19, 2026: Playwright 1.66.1 rollout

[PR #1057](https://github.com/scpeterson/CemeteryMapping/pull/1057) upgraded
`@playwright/test`, `playwright` and `playwright-core` to **1.66.1**.
DEV, local TEST and hosted TEST run **0.5.0 / `5197e03c` / Node 26.15.1**.
All 12 applicable PR checks and all 11 applicable
[post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50504773658)
passed. The workflows skipped documentation validation for the code change.

Signed-in checks passed in all three environments. See the
[verification and recovery record](hosted-test.md#december-19-2026-playwright-1661-rollout).

## December 19, 2026: npm dependency rollout

[PR #1055](https://github.com/scpeterson/CemeteryMapping/pull/1055) updated
Vite to **8.4.4**, Lucide React to **1.94.0**, typescript-eslint to **8.76.0**
and @types/react to **19.3.4**. DEV, local TEST and hosted TEST run
**0.5.0 / `5a8a01ab` / Node 26.15.1**. All 12 applicable PR checks and 11
applicable [post-merge CI jobs](https://github.com/scpeterson/CemeteryMapping/actions/runs/50501483985)
passed. Both workflows skipped the documentation job for this package-only change.

Signed-in checks passed in all three environments.
See the [rollout and recovery record](hosted-test.md#december-19-2026-npm-dependency-rollout).

## December 18, 2026: Node 26.15.1 security patch

[PR #1053](https://github.com/scpeterson/CemeteryMapping/pull/1053) deployed
**0.5.0 / `099d5484` / Node 26.15.1** to DEV, local TEST and hosted TEST.
All 13 PR checks and all 12 post-merge jobs passed, including a retry after a
download timeout. Health, signed-in records, map selection, original photos
and Help passed in all three environments. No database migration or data
refresh ran. **MFA remains deferred.** See the
[rollout and recovery record](hosted-test.md#december-18-2026-node-26151-security-patch).

## December 18, 2026: PR #1049 merge, publication and final CI verified

[PR #1049](https://github.com/scpeterson/CemeteryMapping/pull/1049) merged at
**12:47:16 p.m. Eastern (17:47:16 UTC)** as **`afd5b013`** after all applicable
PR checks passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50353219654)
succeeded; HTTPS readback confirmed **HTTP 200**, the new PR #1048 record,
anchor, merge revision and evidence links on Hosted TEST and release status.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50353223014)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 3.0
minutes without retries or flaky results**; no failed or pending checks remained.
See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1049-merge-publication-and-final-ci-verified).

No application deployment, data/media refresh or authentication change ran for
this verification. **MFA remains deferred.**

## December 18, 2026: PR #1048 merge, publication and final CI verified

[PR #1048](https://github.com/scpeterson/CemeteryMapping/pull/1048) merged at
**12:38:14 p.m. Eastern (17:38:14 UTC)** as **`d95f1803`** after all applicable
PR checks passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50351554175)
succeeded; HTTPS readback confirmed **HTTP 200**, the new PR #1047 record,
anchor, merge revision and evidence links on Hosted TEST and release status.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50351556792)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 2.8
minutes without retries or flaky results**; no failed or pending checks remained.
See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1048-merge-publication-and-final-ci-verified).

No application deployment, data/media refresh or authentication change ran for
this verification. **MFA remains deferred.**

## December 18, 2026: PR #1047 merge, publication and final CI verified

[PR #1047](https://github.com/scpeterson/CemeteryMapping/pull/1047) merged at
**12:28:09 p.m. Eastern (17:28:09 UTC)** as **`05169609`** after all **12 PR
checks** passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50349657867)
succeeded; HTTPS readback confirmed **HTTP 200**, new anchors and published
report-test failure analysis/regression evidence on Hosted TEST and release status.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50349659858)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 2.8
minutes without retries or flaky results**. Chromium shard 3 passed **101 tests**,
including both corrected desktop/mobile report scenarios. No failed or pending
checks remained. See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1047-merge-publication-and-final-ci-verified).

No live deployment, data/media refresh or authentication change ran for this
verification. **MFA remains deferred.**

## December 18, 2026: Chromium report-test race corrected

PR #1046's [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50344399381)
failed one Chromium report test: the assertion checked captured request data
before its asynchronous handler ran. Safari/iPhone passed 73 tests without
retries, but the overall run failed.

A deterministic fixture gate reproduces the race at desktop and mobile widths.
The assertion now waits for the exact report parameters. Both widths passed ten
repetitions each (**20 tests**, retries disabled), retaining all existing report
and layout assertions. Lint and subsequent full PR/post-merge CI passed. This is a
test correction, with no live deployment or data/authentication changes.
**MFA remains deferred.** See the [failure analysis and verification](hosted-test.md#december-18-2026-chromium-report-request-synchronization).

## December 18, 2026: PR #1045 merge, publication and final CI verified

[PR #1045](https://github.com/scpeterson/CemeteryMapping/pull/1045) merged at
**11:45:34 a.m. Eastern (16:45:34 UTC)** as **`417eef8e`** after all applicable
PR checks passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50341598694)
succeeded; HTTPS readback confirmed **HTTP 200**, current Node 26 rollout content,
build times, anchors and evidence links across Hosted TEST, release status and
environment consistency.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50341601289)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 3.7
minutes without retries or flaky results**; no failed or pending checks remained.
See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1045-merge-publication-and-final-ci-verified).

No application deployment, data/media refresh or authentication change ran for
this verification. **MFA remains deferred.**

## December 18, 2026: Node 26 deployed to DEV and both TEST environments

[PR #1044](https://github.com/scpeterson/CemeteryMapping/pull/1044) merged as
**`4de9082a`** after all **13 PR checks** passed. Its
[final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50338660970)
passed **all 12 checks on attempt 1**; **73 Safari/iPhone tests passed in 3.1
minutes without retries or flaky results**.

Deployed **0.5.0 / `4de9082a` / Node 26.15.0** to DEV first, verified it, then
deployed and verified local TEST and hosted TEST. Health/authentication,
signed-in records/maps/photos, Overview status labels and Help new-tab checks
passed in all three; each showed 784 results. Importer compatibility and native
image-processing checks passed. Private local settings and hosted accounts/media
were preserved, with rollback artifacts retained. No schema or data/media refresh
ran; the prior inspection parity exception remains open. **MFA remains deferred.**
See [build times, CI, verification scope and recovery evidence](hosted-test.md#december-18-2026-node-26-deployed-to-dev-and-both-test-environments).

## December 18, 2026: PR #1042 merge, publication and final CI verified

[PR #1042](https://github.com/scpeterson/CemeteryMapping/pull/1042) merged at
**10:46:16 a.m. Eastern (15:46:16 UTC)** as **`40c11180`** after all applicable
PR checks passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50330260953)
succeeded; HTTPS readback confirmed **HTTP 200**, the new PR #1037 record,
anchor and evidence links on Hosted TEST and release status.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50330262391)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
2.8 minutes without retries or flaky results**. No failed or pending checks
remained. See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1042-merge-publication-and-final-ci-verified).

No application deployment, data refresh or authentication change ran for this
verification. **MFA remains deferred.**

## December 18, 2026: PR #1037 merge, publication and final CI verified

[PR #1037](https://github.com/scpeterson/CemeteryMapping/pull/1037) merged on
**December 17 at 6:53:57 p.m. Eastern (23:53:57 UTC)** as **`4375c19f`** after all
**12 PR checks** passed. Its exact-merge
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50187359176)
succeeded; public HTTPS readback confirmed **HTTP 200** and updated maintenance
content on Hosted TEST, release status and environment consistency.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50187361340)
passed **all 12 checks on attempt 1**. **Safari/iPhone passed 73 tests in 2.7
minutes without retries or flaky results**; no failed or pending checks remained.
See the [merge, publication and CI record](hosted-test.md#december-18-2026-pr-1037-merge-publication-and-final-ci-verified).

No application redeployment, Node 26 promotion, data refresh or authentication
change ran for this verification. The documented PostgreSQL patch and existing
inspection parity exception remain as recorded below. **MFA remains deferred.**

## December 17, 2026: PostgreSQL 18.7 verified; Node 26 evaluated

Patched DEV, local TEST and hosted TEST to **PostgreSQL 18.7**, retaining their
existing volumes and **PostGIS/topology 3.7.0 / TIGER SQL 3.6.4**. The candidate
image includes **GEOS 3.15.1**. Logical backups, isolated restore verification,
14 GIN-index rebuilds per active database, valid-index checks, geometry/TIGER
smokes, API health/authentication and signed-in record/map/photo checks passed.
Application code remains **0.5.0 / `25f4d2a`** with deployed **Node 24.24.0**.
No migration, data/media refresh or MFA change ran.

Per-environment data preservation passed. A separate cross-environment audit
found **82 of 83 business tables matching DEV** (22,353 rows per environment);
one pre-existing inspection differs in three date/edit fields in both TESTs.
It was retained rather than silently overwritten. Full data parity is not claimed.

Isolated **Node 26.15.0** evaluation passed clean installation (with the expected
Node-24 engine warning), lint, **985 unit tests**, production/bundle checks,
**21 Chromium tests** and production-like Linux API/Sharp/PostgreSQL/spatial
smokes. Node 26 promotion still needs a separate engine/types/image/CI/runtime
change and full release verification. **MFA remains deferred.** See the
[patch, recovery, parity exception and compatibility evidence](hosted-test.md#december-17-2026-postgresql-187-patch-and-node-26-compatibility-evaluation).

## December 17, 2026: PR #1035 merge, publication and final CI verified

[PR #1035](https://github.com/scpeterson/CemeteryMapping/pull/1035) merged as
**`ab7b7986adadd07a3dcfef26c6437e4bb6974ebe`** at **11:32:31 a.m. Eastern
(16:32:31 UTC)** after all applicable PR checks passed. Its
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50102201943)
succeeded; public readback confirmed **HTTP 200**, the new anchor and expected
[numbered Help-domain setup content](help-domain.md#numbered-setup-procedure).
The private Operations cross-references merged afterward in Operations PR #24.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50102205027)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
2.7 minutes without retries or flaky results**. No failed or pending checks
remained. See the [merge, publication and CI evidence](hosted-test.md#december-17-2026-pr-1035-merge-publication-and-final-ci-verified).

No live DNS, Pages configuration, deployment, data or authentication changes ran
as part of this verification. The application remains **0.5.0 / `25f4d2a`**;
the prior hosted connector upgrade and upstream Go follow-up remain recorded.
**MFA remains deferred.**

## December 17, 2026: PR #1033 merge, publication and final CI verified

[PR #1033](https://github.com/scpeterson/CemeteryMapping/pull/1033) merged as
**`18797aa7c5891d32c48d9d4b29f39fb04f9757d4`** at **11:13:58 a.m. Eastern
(16:13:58 UTC)** after all 12 PR checks passed. Its
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/50098110932)
succeeded; public readback confirmed HTTP 200 and expected maintenance content
on Hosted TEST, release status and ADR 0228. The exact-merge
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50098111986)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
3.0 minutes without retries or flaky results**. No failed or pending checks
remained. See the [publication and CI evidence](hosted-test.md#december-17-2026-pr-1033-merge-publication-and-final-ci-verified).

No application redeployment or new host/data changes were part of this
verification. The deployed application remains **0.5.0 / `25f4d2a`**; the upgraded
hosted connector remains **2026.12.1** with the documented upstream Go follow-up.
**MFA remains deferred.**

## December 17, 2026: hosted security maintenance verified

Applied all **15 Ubuntu updates**, including the GStreamer security update.
Final checks showed zero remaining package updates, no required reboot and no
failed services. Updated hosted TEST's connector from **2026.12.0 to
2026.12.1**, using a ready temporary replica and an immutable image digest.
The new primary retained four connections after replica cleanup. API health,
anonymous authorization denial, public access-request page and signed-in
records/map/photo smoke checks passed. Application code remains **0.5.0 /
`25f4d2a`**; data, media and recovery material were retained.

MFA remains deferred. The vendor binary still uses Go 1.27.4, with six upstream
standard-library advisory exceptions pending Go 1.27.5; these remain an explicit
follow-up. See the [maintenance, recovery and verification record](hosted-test.md#december-17-2026-ubuntu-maintenance-and-cloudflared-2026121).

## December 17, 2026: version selector deployed to DEV and both TEST environments

[PR #1031](https://github.com/scpeterson/CemeteryMapping/pull/1031) merged as
**`6a05949250f2aeec9032520f62bdca013d1da759`** after all **12 PR checks** passed.
DEV, local TEST and hosted TEST are healthy on **0.5.0 / `6a059492`**. The
annotated `v0.5.0` tag remains at the original release commit `38eb860e`.

Signed-in Chrome verification confirmed dated release options, changing
historical notes and reopening on the installed version. All four releases were
selected and checked in both TEST environments; all three views showed 784
results. Seven focused Chromium tests and 985 local unit tests passed.
The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50085377937)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
3.8 minutes without retries or flaky results**. Both TEST deployments waited for
that result. Hosted runtime/account/media preservation checks passed; no schema
or business-data/media refresh ran. No new full parity audit is claimed.
See the [build times, verification and recovery record](hosted-test.md#december-17-2026-version-selector-deployed-to-dev-and-both-test-environments).

## December 17, 2026: version 0.5.0 released and deployed to DEV and both TEST environments

[PR #1029](https://github.com/scpeterson/CemeteryMapping/pull/1029) merged as
**`38eb860eaf338bb9a393a20405fb1c7657669906`**. The annotated **`v0.5.0`** tag and
published [GitHub Release](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.5.0)
identify that exact commit. DEV, local TEST and hosted TEST are healthy on
**0.5.0 / `38eb860e`**, with matching version/SHA/build metadata for each target.

Signed-in Chrome verification passed in all three: installed 0.5.0 release notes,
784 results, G-015 Overview status labels, and Help opening the custom-domain
User Guide in a separate tab while retaining selected records and unsaved drafts.
All temporary drafts were discarded without saving.

All **13 PR checks**, including runtime/request budgets, passed. The exact-merge
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/50077406694)
passed **all 12 checks on attempt 1**; Safari/iPhone passed **73 tests in 3.6
minutes without retries or flaky results**. The tag, Release and all deployments
waited for that final result. Local configuration and hosted runtime/account/media
preservation checks passed. Schema **529** was already present everywhere; no
migration, database tag, data/media refresh or new full parity audit ran.
Physical-phone acceptance and deferred MFA work remain open. See the
[build times, signed-in results, CI and recovery evidence](hosted-test.md#december-17-2026-version-050-released-and-deployed-to-dev-and-both-test-environments).

## December 17, 2026: version 0.5.0 release preparation

Prepare **0.5.0** with the accumulated Access synchronization, maintenance
notifications, recorded Overview statuses, Help custom domain, security/importer
fixes and maintainability work since `v0.4.0`. Package and lockfile root versions
and bundled What's new notes are aligned. See the
[0.5.0 changelog](https://github.com/scpeterson/CemeteryMapping/blob/main/CHANGELOG.md#050--2026-12-17).

The release adds no schema changes or data scripts. Require migrations through
**529**; new files since the previous tag are **527–529**, while **524–526** were
already included in that tag's source. Verify each target before deployment and
preserve data, media and environment-specific settings. Physical-phone acceptance
and deferred MFA work remain open.

This historical preparation record preceded tagging and rollout. At preparation,
the running application was **0.4.0 / `1f88d42a`**. The completed release,
deployments and verification are recorded above.

## December 17, 2026: PR #1027 merge, publication and final CI verified

[PR #1027](https://github.com/scpeterson/CemeteryMapping/pull/1027) merged on
**December 16 at 4:51:42 p.m. Eastern (21:51:42 UTC)** as **`e8307cfa`**, after all
applicable PR checks passed. Its [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49913874036)
succeeded; public readback confirmed HTTP 200 and expected recovery content on
the backup guide, deployment record and release-status pages at
`help.nhcemeteries.org`, including verification of 2,785 source files and
preservation of all 59,250 local recovery files.
The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49913877378)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
3.8 minutes without retries or flaky results**. No failed or pending checks
remained. See the [publication and final CI evidence](hosted-test.md#december-17-2026-pr-1027-merge-publication-and-final-ci-verified).
The deployed application remains **0.4.0 / `1f88d42a`** in all three environments.
This documentation update does not perform another backup or verify the next
unattended run; the December 16 recovery record retains its stated limits.

## December 16, 2026: verified offsite backup protection restored

Recovered from an abandoned restic lock that blocked offsite backups while local
dumps continued. After operator approval, a new encrypted snapshot in the existing
repository passed integrity, full decrypted readback and source-inventory checks
for **2,785 files**, completed at **4:47:59 p.m. Eastern (21:47:59 UTC)**.
All **59,250 recorded local recovery files** were preserved; no cleanup or pruning
ran. Fresh verification and successful backup status were recorded, the probe
reported no active conditions, and no locks remained. Hosted TEST stayed healthy
on **0.4.0 / `1f88d42a`**. See the
[incident and recovery evidence](backup-retention.md#december-16-2026-stale-lock-failure-and-verified-offsite-recovery).
The next scheduled backup has not yet been verified; this recovery was not a new
restore rehearsal or application deployment.

## December 16, 2026: PR #1025 merge, publication and final CI verified

[PR #1025](https://github.com/scpeterson/CemeteryMapping/pull/1025) merged at
**4:10:51 p.m. Eastern (21:10:51 UTC)** as **`89101e71`** after all applicable PR
checks passed. Its [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49905777291)
succeeded; public readback confirmed HTTP 200 and expected content on the
deployment record, release status, environment consistency, Help domain guide
and ADR 0234 pages at `help.nhcemeteries.org`.
The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49905778024)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
3.5 minutes without retries or flaky results**. No failed or pending checks
remained. See the [publication and final CI evidence](hosted-test.md#december-16-2026-pr-1025-merge-publication-and-final-ci-verified).
The deployed application remains **0.4.0 / `1f88d42a`** in DEV and both TEST
environments; no deployment or data refresh accompanied this documentation update.

## December 16, 2026: Help custom domain deployed to DEV and both TEST environments

DEV, local TEST and hosted TEST run **0.4.0 / `1f88d42a`** from
[PR #1024](https://github.com/scpeterson/CemeteryMapping/pull/1024).
Signed-in Chrome verification passed in each environment: Help opened
**https://help.nhcemeteries.org/user-guide.html** in a separate tab; returning
retained G-015, the People editor and exact unsaved Notes draft. Temporary edits
were discarded without saving.

All three deployments waited for the exact-merge
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49903398151),
which passed **all 12 checks on attempt 1**. Safari/iPhone passed **73 tests in
3.8 minutes without retries or flaky results**. The registry authentication fix
also passed all PR checks, including database image pulls, startup and browser
coverage. Local health/authentication checks, all 16 local configuration
fingerprints, and hosted runtime/account/media preservation checks passed.
No migration or business-data/media refresh ran; no new full parity audit is
claimed. The physical-phone check remains deferred. See the
[build identities, signed-in results, startup observations and recovery record](hosted-test.md#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments).

## December 15, 2026: PR #1021 merge, publication and final CI verified

[PR #1021](https://github.com/scpeterson/CemeteryMapping/pull/1021) merged at
**12:22:27 p.m. Eastern (17:22:27 UTC)** as **`6da3fe80`** after all applicable
PR checks passed. Its [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/49601483286)
succeeded; public readback confirmed HTTP 200 and expected content on the
deployment record, release status, environment consistency and ADR 0234 pages.
The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49601484916)
passed **all 12 checks on attempt 1**, including **73 Safari/iPhone tests in
3.9 minutes without retries or flaky results**. No failed or pending checks
remained. See the [publication and final CI evidence](hosted-test.md#december-15-2026-pr-1021-merge-publication-and-final-ci-verified).
The running application remains **0.4.0 / `1e0b753e`** in DEV and both TEST
environments; no deployment or data refresh accompanied this documentation update.

## December 15, 2026: compact Help deployed to DEV and both TEST environments

DEV, local TEST and hosted TEST now run **0.4.0 / `1e0b753e`** from
[PR #1020](https://github.com/scpeterson/CemeteryMapping/pull/1020).
Signed-in Chrome checks passed everywhere: compact **? Help** beside Sign out on
desktop, Help inside Menu in the narrow layout, and the User Guide opening in a
separate tab while retaining G-015 and an unsaved burial Notes draft. Temporary
drafts were discarded without saving, and browser zoom was restored.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49598406176)
passed **all 12 checks on attempt 1**; Safari/iPhone passed **73 tests in 3.9
minutes without retries or flaky results**. Hosted deployment waited for this
result. Local health/authentication and hosted release-integrity/account/media
preservation checks passed, including 237 runtime files and zero API restarts.
No migration or business-data/media refresh ran; no new full data-parity audit is
claimed. The physical-phone offline/photo/reconnect check remains deferred. See
[build times, signed-in verification and recovery evidence](hosted-test.md#december-15-2026-compact-help-deployed-to-dev-and-both-test-environments).

## December 15, 2026: Help deployed to DEV and both TEST environments

At the initial Help deployment, DEV, local TEST and hosted TEST ran **0.4.0 / `fdd066ab`** from
[PR #1016](https://github.com/scpeterson/CemeteryMapping/pull/1016).
Signed-in Chrome verification passed in each environment: Help opened the User
Guide in a separate tab, and returning preserved the selected G-015 record and
unsaved burial note. Temporary notes were discarded without saving.

The exact-merge [final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49584064011)
passed **all 12 jobs on attempt 1**; Safari/iPhone passed **69 tests in 3.8 minutes
without retries or flaky results**. Both TEST deployments waited for this result.
Local managed health/authentication checks and hosted runtime-integrity/account/
media-preservation checks passed. No migrations or business-data/media refresh
ran; no new full parity audit is claimed. See the
[build times, signed-in verification and recovery evidence](hosted-test.md#december-15-2026-help-deployed-to-dev-and-both-test-environments).

### Safari gallery CI fix merged and verified

[PR #1018](https://github.com/scpeterson/CemeteryMapping/pull/1018) merged as
**`af2e11f1`** on December 15. Its investigation documentation was published and
verified accessible. The exact-merge
[final CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/49591524455)
passed **all 12 jobs on attempt 1**, including **73 Safari/iPhone tests in
2.8 minutes without retries or flaky results**. The fix waits for lazy inspection
layout before opening the gallery and adds delayed-loading coverage. This is a
test/documentation change; at that review all three running applications remained on `fdd066ab`.
See the [merge, publication and verification evidence](hosted-test.md#pr-1018-merge-publication-and-final-ci).

## December 12, 2026: package refresh deployed to DEV

DEV now runs **0.4.0 / `ec6494c`** from [PR #994](https://github.com/scpeterson/CemeteryMapping/pull/994),
built **14:25:56 UTC (9:25:56 AM EST)**. Health and release metadata match;
anonymous identity requests return **401**. Signed-in Chrome verification passed:
**3 cemeteries / 784 results**, map selection, G-1 details and its original photo.
DEV uses an isolated checkout/dependency tree; local TEST was not restarted and
retains **`306a796`**. Hosted TEST was not redeployed. No schema migration or
business-data/media refresh was performed. See the
[deployment evidence and operating location](hosted-test.md#december-12-2026-dev-package-refresh-deployment).

PR #994's [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48984721920)
passed all **11 jobs on attempt 1**, including **55 Safari/iPhone tests without
retries or flaky results**. Its [Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/48984720964)
succeeded; all four updated documentation pages returned HTTP 200 with expected
content. This documentation update does not redeploy either TEST environment.

## December 12, 2026: compatible package refresh

Refresh Lucide React to **1.91.0**, MapLibre GL to pinned **6.22.0**,
Playwright and its pinned CI image to **1.66.0**, ESLint to **10.17.0** and
Node 24 types to **24.19.5**. Keep TypeScript **6.0.3** for the current lint
integration. The full npm audit reports zero vulnerabilities. Safari/iPhone
coverage remains 55 tests with zero retries. See the
[package decisions and verification scope](hosted-test.md#december-12-2026-compatible-package-refresh).
Application deployments and data remain as previously recorded.

## December 11, 2026: pinned Safari/iPhone CI container verified

[PR #993](https://github.com/scpeterson/CemeteryMapping/pull/993) moves the
Safari/iPhone job to the official Playwright 1.65.2 noble image pinned by version
and immutable digest, using Node 24.24.0 and a package/image/runtime preflight.
Coverage remains **55 tests (30 Safari / 25 iPhone)** with the same workers,
assertions, retry policy and failure artifacts. Both measured container runs
passed all 55 tests **without retries or flaky results**.

The Node-aligned job took **3m34s**, including **36s** container initialization,
compared with the exact-parent **16m02s** job and **13m32s** dependency installation:
an observed reduction of approximately **78%**. The first full container workflow
passed all 11 jobs in **5m06s**. See the
[measurement links, version maintenance and timing limits](hosted-test.md#safariiphone-ci-container-and-timing-verification).
Application deployments, data and active host alerts remain as previously recorded.

## December 11, 2026: PR #991 merge, publication and final CI verified

[PR #991](https://github.com/scpeterson/CemeteryMapping/pull/991) merged at
**17:17:13 UTC** as **`870cd1bfce13ba94420dabf13861d25dbc49f079`** after all
applicable documentation PR checks passed. Its
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834536934)
succeeded; public readback confirmed **HTTP 200** and the updated dependency
merge/CI results in the deployment record and release status.
The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48834539799)
passed **all 11 jobs on attempt 1**, including **55 Safari/iPhone tests without
retries or flaky results**. No failed or pending checks remained. See the
[detailed publication and CI evidence](hosted-test.md#december-11-2026-pr-991-merge-publication-and-final-ci-verified).
Deployed runtime, active alerts, business data, media and follow-up scope remain
as previously recorded.

## December 11, 2026: dependency merges and final CI verified

[PR #983](https://github.com/scpeterson/CemeteryMapping/pull/983) (Vite 8.4.2),
[PR #984](https://github.com/scpeterson/CemeteryMapping/pull/984) (`globals` 17.15.0),
[PR #986](https://github.com/scpeterson/CemeteryMapping/pull/986) (React Vite plugin 6.3.1)
and [PR #987](https://github.com/scpeterson/CemeteryMapping/pull/987)
(`typescript-eslint` 8.75.0) merged after current-main updates and passing required
PR checks. Each exact merged-commit CI completed successfully on **attempt 1**:
**10 successful jobs and one expected documentation-check skip** per run.
All four Safari/iPhone jobs reported **55 passed without retries or flaky
results**. No failed or pending checks remained. See the
[merge commits, times and final CI/job evidence](hosted-test.md#december-11-2026-dependency-pr-merges-and-final-ci-verification).
These are repository maintenance results; deployed application release `306a796`,
active host alerts, business data and media remain as previously recorded.

## December 11, 2026: PR #989 merge, publication and final CI verified

[PR #989](https://github.com/scpeterson/CemeteryMapping/pull/989) merged at
**15:12:20 UTC** as **`6db22e27bfcadc42c86e3a9e775b9036229f54c6`** after all
applicable documentation PR checks passed. Its
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/48810856805)
succeeded; public readback confirmed **HTTP 200** and the updated PR #988
verification content in the deployment record and release status.
The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48810859160)
passed **all 11 jobs on attempt 1**, including **55 Safari/iPhone tests without
retries or flaky results**. No failed or pending checks remained; the longer
Safari job duration reflected setup, not test retries. Application runtime,
active alerts, business data and media were unchanged. See the
[detailed evidence](hosted-test.md#pr-989-merge-publication-and-final-ci-verification).

## December 11, 2026: PR #988 merge, publication and final CI verified

[PR #988](https://github.com/scpeterson/CemeteryMapping/pull/988) merged at
**15:01:33 UTC** as **`cc6d03bd7c3f44c7e2fd99cb2158693d8e524dd8`** after all
11 final PR checks passed. Its
[Pages publication](https://github.com/scpeterson/CemeteryMapping/actions/runs/48808797038)
succeeded; public readback verified **HTTP 200** and updated activation content
in the deployment record, operational alert guide, ADR 0230 and release status.
The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48808798390)
passed **all 11 jobs on attempt 1**, including **55 Safari/iPhone tests without
retries or flaky results**. No failed or pending checks remained. Application
runtime `306a796`, the active host alert schedule and existing follow-up scope
are unchanged by this documentation verification. See the
[detailed merge, publication and CI evidence](hosted-test.md#pr-988-merge-publication-and-final-ci-verification).

## December 11, 2026: Cloudflare operational email alerts activated

Hosted TEST operational monitoring now sends through Cloudflare Email Service
HTTPS/443 to the system administrator and designated backup recipient only. The
operator confirmed the labeled test arrived in both inboxes. Monitoring runs
every five minutes; initial checks found no conditions. Private credentials,
backup-outcome recording, log rotation and rollback are documented in the
[activation record](hosted-test.md#cloudflare-operational-email-alerts).
Application/runtime `306a796`, data, media and existing backup cadence are unchanged.
The next normal daily backup's recorded outcome, independent host-down monitoring
and replacement-host recovery remain distinct follow-ups. Physical-phone
acceptance remains deferred.

## December 10, 2026: browser security headers deployed and alerting prepared

DEV, local TEST and hosted TEST run **0.4.0 / `306a796`**, migration **528**.
New framing/base-URL protections and permissions headers are active; resource CSP
is **report-only**. Public hosted HTTPS serves **five-minute host-only HSTS**;
local HTTP omits it. Health, protected anonymous identity checks and all-three
application/schema/business/media parity passed: **83 tables / 22,350 rows**,
**815 files / 7,667,135,832 bytes**. Signed-in checks passed in all three environments with 784 results. Local and
hosted TEST rendered the retained one-page deed PDF; the hosted public Turnstile
widget rendered successfully without an access-request submission.

Administrator MFA is verified for all four providers. Access independent MFA
remains enrollment-gated; SMTP alerts are prepared with delivery disabled until
provider/credential setup and receipt at both recipients are verified. Read-only
hosted monitor probes reported no conditions. Physical-phone acceptance remains
deferred. PR #981's final-head and post-merge CI passed **all 11 jobs**, including
**55 Safari/iPhone tests without retries**. See the
[deployment evidence, recovery and verification limits](hosted-test.md#december-10-2026-browser-security-headers-deployed-and-alerting-prepared).

## December 10, 2026: PR #979 publication and final CI verified

[PR #979](https://github.com/scpeterson/CemeteryMapping/pull/979) merged as
**`c183c94a591ca0feb5f28db8c9e8826398faf17b`**. Its
[Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48646354415)
succeeded. Anonymous readback verified **HTTP 200**, PR #979's content and the
new section anchors on both changed documentation pages. The
[final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48646357491)
passed **all 11 jobs on attempt 1**. Safari/iPhone reported **49 passed**, with
**no individual retries, flaky results, or workflow/job reruns**; no failed or
pending checks remained.

This was documentation publication. The verified application release remains
**0.4.0 / `46ded80`** in all three environments, and physical-phone acceptance
remains deferred. See the
[detailed merge, publication and CI record](hosted-test.md#december-10-2026-pr-979-publication-and-final-ci-verified).

## December 10, 2026: PR #978 publication and final CI verified

[PR #978](https://github.com/scpeterson/CemeteryMapping/pull/978) merged as
**`18038c73564dd1157473545def9f3dd0a8e79969`**. Its
[Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48585448755)
succeeded, and anonymous readback verified **HTTP 200**, PR #978's content on
all six changed documentation pages, and the deployment-record section anchor.
The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48585462191)
passed **all 11 jobs on attempt 1**. Safari/iPhone reported **49 passed**, with
**no individual retries, flaky results, or workflow/job reruns**; no failed or
pending checks remained.

This was documentation publication. DEV, local TEST and hosted TEST still run
**0.4.0 / `46ded80`**, and physical-phone acceptance remains deferred. See the
[detailed merge, publication and CI record](hosted-test.md#december-10-2026-pr-978-publication-and-final-ci-verified).

## December 10, 2026: security maintenance and all-environment verification

DEV, local TEST and hosted TEST run **0.4.0 / `46ded80`**, migration **528**, with
Node **24.24.0**. Hosted TEST runs nginx **1.30.9** and cloudflared **2026.12.0**.
Applied **61 Ubuntu updates**, rebooted into **6.8.0-155-generic** and verified
automatic service recovery with no pending reboot or package updates.

The TEST Access policy now retains only the managed approved-users group and
separate administrator recovery allowance. The group matches four active
accounts; the policy tester allowed all three available last-seen identities.
Hosted synchronization is enabled/synced; local gateway synchronization remains
disabled. No real user was deactivated or granted broader access for this check.

Signed-in checks showed the same release and **784 results** in all three
environments. Source/schema/business/media parity passed: **83 tables / 22,350
rows**, **815 files / 7,667,135,832 bytes**, including the retained phone fixture.
PR #977 and post-merge CI passed all **11 jobs on attempt 1**, with **49
Safari/iPhone tests passed without retries** in both runs. The external county
parcel-layer warning and deferred physical-phone acceptance check remain.
See the [deployment, recovery and verification limits](hosted-test.md#december-10-2026-runtime-security-maintenance-and-access-cleanup).

## December 10, 2026: hosted TEST Cloudflare Access synchronization active

**Hosted TEST runs 0.4.0 / `baa797b9c72ee468cdeb45135562b436ebd8e1a3`, built
`2026-12-10T13:38:35Z`, with migration 528 and Cloudflare synchronization enabled
and synced.** Exact-commit CI passed before the guarded deployment. A restored
copy passed migration/rollback/reapply rehearsal; live comparison of 95 existing
tables showed only migration metadata changed, with a new durable outbox row.
Backups, candidate startup, 228 runtime-file hashes, protected settings,
account/media preservation and API/public-page health passed.

Live synthetic approval added the email automatically; deactivation removed it;
reactivation restored it. Authorization checks after the JWT-validation boundary
matched active/inactive state. The disposable account was left inactive, absent
from the managed group, with audit history retained. The final group matched
**all four active application accounts**, and periodic reconciliation succeeded
with zero retry attempts. No real-user permissions or manual Cloudflare
allowances were changed.

Fresh user-assisted Cloudflare and Auth0 login passed in Chrome Incognito.
Browser readback confirmed the supplied account's **Power user / Trinity** scope,
**772 results**, G-1 details and primary-photo availability at the deployed
revision. Because this account also has a manual Cloudflare allowance, the login
does not prove group-only gateway admission/revocation. The synthetic trial did
not create an Auth0 identity or exercise fresh gateway authentication. The
**Allegheny County parcel-boundary warning persisted after retry**; records
remained accessible. These limits and recovery evidence are in the
[detailed hosted deployment record](hosted-test.md#december-10-2026-baa797b-deployment-and-cloudflare-access-activation).

DEV/local TEST were not redeployed or resynchronized. The December 7 all-three
parity record is historical; hosted TEST now has the new runtime/schema and
retained inactive synchronization fixture. The existing hosted phone marker and
pending physical-phone acceptance were unchanged.

## December 9, 2026: PR #973 Cloudflare setup instructions published and verified

The Cloudflare Access setup documentation [PR #973](https://github.com/scpeterson/CemeteryMapping/pull/973)
merged as **`71559c45bba1dd54d07b0df421f9a74cf79f584f`** after all applicable PR
checks passed. The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48433543756)
for that exact merge commit succeeded. Anonymous readback returned **HTTP 200**
for the [published eight-step hosted TEST checklist](https://scpeterson.github.io/CemeteryMapping/cloudflare-access-sync.html#one-time-hosted-test-setup)
and confirmed its group/token setup instructions, account-scoped permissions,
initial disabled configuration, protected runtime path, API recreation command,
activation and approval/deactivation/reactivation steps, and section anchor.
The public [hosted TEST deployment guide](https://scpeterson.github.io/CemeteryMapping/hosted-test.html)
and [documentation home](https://scpeterson.github.io/CemeteryMapping/index.html)
also returned **HTTP 200** with the new checklist links.

The [final PR #973 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48433544918)
passed **all 11 jobs on attempt 1**, including all four Chromium fixture shards,
database-backed browser tests, database/Docker startup, lint/unit/build,
documentation validation and the aggregate gate. The Safari/iPhone job reported
**49 passed** with **no workflow/job reruns or individual test retries**. No failed
or pending checks remained.

PR #973 changed documentation only. This publication verification did not deploy
or activate the Cloudflare Access integration from PR #972. **Hosted TEST token
installation, dedicated group/policy setup, application deployment and live
synchronization/fresh gateway sign-in verification remain pending**; follow the
[published setup checklist](cloudflare-access-sync.md#one-time-hosted-test-setup).
The application release, retained hosted phone fixture and pending physical-phone
acceptance were unchanged.

## December 9, 2026: bound cold map startup separately in browser checks

[PR #963](https://github.com/scpeterson/CemeteryMapping/pull/963) merged the
startup-readiness fix and this verification record as
**`e2d17b49ca4aea2dcf8645c79e9ce92f128c9850`** after all **11 PR CI checks passed
without retries**. The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48324770116)
for that exact merge commit succeeded. Anonymous public readback returned
**HTTP 200** for the [published startup-readiness record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
and confirmed its new content and section anchor.

The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48324771685)
completed successfully on **attempt 1**, with **all 11 jobs passing** and no failed
or pending checks. The Safari/iPhone job reported **49 passed**, including both
delayed-start regressions, **without workflow/job reruns or individual test
retries**. All four Chromium fixture shards, database-backed browser tests,
database/Docker startup, lint/unit/build, documentation validation and the
aggregate gate also passed. This supplies first-attempt Linux CI evidence for the
fix; it does not claim that a finite run proves absence of every possible timing
failure. No application deployment or phone-fixture cleanup accompanied the merge
or publication; physical-phone acceptance remains pending.

The documentation follow-up [PR #964](https://github.com/scpeterson/CemeteryMapping/pull/964)
merged as **`84ac57bc1c05794bc4c65c21d4a16900bbdd263b`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48326499021)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #963 merge/publication/CI content,
evidence links and section anchor. The
[final PR #964 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48326498486)
passed **all 11 jobs on attempt 1**. The Safari/iPhone log reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. This documents a second first-attempt Linux WebKit success after
the startup-readiness fix. PR #964 published documentation only: the application
release, hosted phone fixture and pending physical-phone acceptance were unchanged.

The next documentation follow-up [PR #965](https://github.com/scpeterson/CemeteryMapping/pull/965)
merged as **`180e2601c170d9e14e6a791463af7e1bd3a5f702`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48329213000)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #964 merge/publication/CI content,
evidence links and section anchor. The
[final PR #965 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48329213728)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #965 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The documentation follow-up [PR #966](https://github.com/scpeterson/CemeteryMapping/pull/966)
merged as **`f3955d6c2a19a769c44fd2e8bba78cbaf63c92f0`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48331677626)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #965 merge/publication/CI content,
evidence links and section anchor. The
[final PR #966 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48331677567)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #966 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The documentation follow-up [PR #967](https://github.com/scpeterson/CemeteryMapping/pull/967)
merged as **`0de1dac27b749a7311fa370b87a933940a4b8f88`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48334870030)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #966 merge/publication/CI content,
evidence links and section anchor. The
[final PR #967 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48334871060)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #967 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The documentation follow-up [PR #968](https://github.com/scpeterson/CemeteryMapping/pull/968)
merged as **`420be0c500126bc50226e97bfba523ba735f1bcd`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48336557882)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #967 merge/publication/CI content,
evidence links and section anchor. The
[final PR #968 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48336557998)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #968 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The documentation follow-up [PR #969](https://github.com/scpeterson/CemeteryMapping/pull/969)
merged as **`26fda96d626926770e6f27461c9e734a55c53424`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48396472586)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #968 merge/publication/CI content,
evidence links and section anchor. The
[final PR #969 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48396474024)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #969 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The documentation follow-up [PR #970](https://github.com/scpeterson/CemeteryMapping/pull/970)
merged as **`b9107b497f87d078fce20811a210638aa28f3bee`** after all applicable PR
checks passed. Its exact-commit [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48398079248)
succeeded. Anonymous readback of the
[published deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-9-2026-bound-cold-map-startup-separately-in-browser-checks)
returned **HTTP 200** and confirmed the PR #969 merge/publication/CI content,
evidence links and section anchor. The
[final PR #970 post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/48398081309)
passed **all 11 jobs on attempt 1**. The Safari/iPhone job reported **49 passed**
with **no workflow/job reruns or individual test retries**; no failed or pending
checks remained. PR #970 changed documentation only; the application release,
retained hosted phone fixture and pending physical-phone acceptance were unchanged.

The repeated Safari 390px map-control failure in PRs #961/#962 was a fixture
startup wait: the five-second interaction assertion began while the lazily loaded
application and cold MapLibre workers were still initializing. The failed trace
reported no JavaScript exception; worker-module downloads consumed part of that
startup window. A controlled delayed-entry probe reproduced the old assertion's
failure, then passed the new readiness check on the same page.

Map-control, highlight and source-update tests now share a **15-second bounded
startup check** that requires a connected map and the requested GeoJSON sources
to exist and finish loading. Failures report missing/loading source IDs. Normal
interaction assertions retain their existing five-second budgets; no test retry,
global timeout increase or production map behavior change is introduced.

Permanent regressions delay either the lazy application entry or real MapLibre
worker requests for six seconds, then verify source readiness and working
measurement controls at 390px in Chromium, Safari and the iPhone WebKit profile.
These controlled delays exercise the former failure window rather than relying
on warm local startup. The physical-phone acceptance check and hosted disposable
fixture remain pending/retained as documented in the
[phone runbook](phone-field-workflow-validation.md).

Local validation passed: **49 Safari/iPhone tests**, **12 Chromium map tests**,
and **10 consecutive runs** of the formerly failing Safari 390px scenario,
without test retries. The controlled old-wait/new-readiness comparison, lint,
whitespace checks and documentation build/link validation also passed. Separate
artifact directories were used for the clean final run after a local parallel-run
trace-output collision; that collision was not an application assertion failure.

This is a browser-test reliability change. It does not redeploy the application,
refresh data/media, alter authentication, or claim faster physical-device startup.

## December 8, 2026: disposable phone-verification marker prepared

[PR #961](https://github.com/scpeterson/CemeteryMapping/pull/961) merged this
fixture/runbook documentation as **`484f18873040df15907d62298cab845f39aaddba`**
after all applicable PR checks passed. The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/48141959307)
for that exact merge commit succeeded. Publication verification, reconfirmed on
December 9, returned anonymous **HTTP 200** for the
[published phone runbook](https://scpeterson.github.io/CemeteryMapping/phone-field-workflow-validation.html),
[deployment record](https://scpeterson.github.io/CemeteryMapping/release-status.html)
and [environment consistency page](https://scpeterson.github.io/CemeteryMapping/environment-consistency.html).
Readback confirmed the marker ID, phone instructions, pending acceptance status,
runbook links and the fixture/steps section anchors.

The [initial post-merge CI attempt](https://github.com/scpeterson/CemeteryMapping/actions/runs/48141959614/attempts/1)
failed one Safari map-control test: the 390px fixture did not expose its
`measurement` source within the five-second initialization wait
(`tests/map-controls.spec.ts:13`). The other **44 WebKit tests passed**. The
aggregate **Lint, build, and test** gate also failed because Safari failed; it was
not a second independent test failure. The successful jobs were retained, and
only failed checks were retried once without code changes. The
[final CI result, attempt 2](https://github.com/scpeterson/CemeteryMapping/actions/runs/48141959614/attempts/2)
completed successfully with **all 11 jobs passing**, including Safari/iPhone and
the aggregate gate. No failed or pending jobs remained. The initial timeout is
retained here as an intermittent fixture-initialization observation; a successful
retry does not establish that its underlying timing sensitivity was fixed.

This was documentation publication, not an application redeployment or completion
of the physical-phone test. The hosted fixture and the pending phone acceptance
check below remain in place.

Hosted TEST now contains **`TEST-PHONE-20261208`** in **Trinity Lutheran Church
Cemetery** for the deferred physical-phone offline/photo/reconnect check. The
standalone synthetic marker has one Front face and its native initial inspection,
no photos, and no linked gravesites or people. Its map position is a placeholder,
not a real monument location. Creation passed a rollback rehearsal, audited
commit, preservation checks across all 83 existing business tables, field-search
and download-snapshot checks, and administrator editor-scope verification.

The [physical-phone runbook](phone-field-workflow-validation.md) records the
fixture IDs, setup evidence, exact preparation/offline/photo/reconnect/retry steps,
acceptance checklist and cleanup boundaries. **The physical-phone trial is still
pending; fixture preparation does not close it.** The fixture exists only in
hosted TEST and intentionally introduces two temporary business rows relative to
DEV/local TEST. Retain it until the user completes verification and confirms
cleanup; review it before another DEV-authoritative refresh. No application
release, schema, authentication configuration or access grant changed.

## December 7, 2026: non-phone verification completed

[PR #959](https://github.com/scpeterson/CemeteryMapping/pull/959) merged this
verification record as **`49a590cd3993bacc788304011dcbbeeb955a2aaa`** after all
applicable PR checks passed. The [Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/47925641161)
for that exact merge commit succeeded. Anonymous public readback returned
**HTTP 200** for the [published verification record](https://scpeterson.github.io/CemeteryMapping/release-status.html#december-7-2026-non-phone-verification-completed),
[environment consistency page](https://scpeterson.github.io/CemeteryMapping/environment-consistency.html)
and [ADR 0225](https://scpeterson.github.io/CemeteryMapping/adr/0225-package-reliability-and-incremental-map-updates.html),
and confirmed their new verification content and the release-record section
anchor. The [final post-merge CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47925640423)
completed successfully with **all 11 jobs passing**, including Safari/iPhone,
all four Chromium fixture shards, database-backed browser tests, database/Docker,
lint/unit/build and documentation validation. The prolonged WebKit dependency
installation finished successfully; no failed or pending jobs remained.
This was a documentation publication; the running application remained at
**0.4.0 / `942655f`** and the verification limits below still apply.

This follow-up checked the existing **0.4.0 / `942655f`** applications after the
three-environment synchronization. No application release, dependency, schema,
account permission or authentication configuration was changed. Browser
network simulation was restored to **No throttling** and verification tabs were
closed after use. Physical-phone offline/photo/reconnect remains deferred.

| Check                                                                       | Result and scope                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Targeted API/authentication/protection/configuration regressions            | **42 passed**. Network failures, Auth0 SDK timeouts, unknown token errors, cancellation, explicit authentication failure, role/cemetery restrictions, host/action validation and fail-closed verification were exercised.                                                                                                                                                        |
| Token failure injection in Chromium                                         | **4 passed** using the application's authenticated shell/API client and real SDK error types in an isolated Auth0-context harness. Drafts survived, failed token acquisition sent **zero writes**, non-authentication errors did not incorrectly demand sign-in, and explicit retry after simulated recovery sent exactly one fixture write.                                     |
| Browser API-error, authenticated startup and access-request recovery checks | **14 passed**. HTTP 401/403/404/409/413/500 and disconnected saves retained entered edits; widget expiry/download failure allowed safe recovery; initial authenticated requests included their token. APIs/widgets were fixture-backed.                                                                                                                                          |
| Built field shell, encrypted drafts, photos and retries in Chromium         | **64 passed, 1 intentionally skipped**. Actual browser disconnection/reload and service-worker assets, encrypted draft/original-photo recovery, wrong-passphrase rejection, stable retry IDs, lost-response replay, pending-photo-only retry and reader restrictions passed. Phone-sized viewports are emulation.                                                                |
| Concurrent capacity and approval/replay against PostgreSQL                  | **2 passed** against an owned disposable restore of local TEST. Concurrent clients respected the advisory lock and hourly/pending ceilings; approval was atomic, duplicate requests preserved their original contents, rejected/approved requests could not be approved again, and failed approval rolled back. The disposable database was removed.                             |
| Isolated concurrent token replay and rate limiting                          | **32 simultaneous HTTP requests:** one 202, nineteen 403 and twelve 429; only one verification success reached the isolated storage sink. Siteverify's atomic single-use response was modeled here; this check alone does not establish Cloudflare behavior.                                                                                                                     |
| Live TEST invalid-token rejection                                           | Four simultaneous deliberately invalid tokens returned the expected verification **403** from local TEST and, separately, the hosted API inside its existing container. The anonymous public hosted probe was rejected by the edge before reaching application verification.                                                                                                     |
| Live hosted TEST real-token concurrent replay                               | The user approved completing the real managed Turnstile widget. A normal form submission returned **202**. One sequential replay and two overlapping replays of the consumed token each returned **403**. Both overlapping requests were visibly pending together in DevTools before rejection. No test keys, verification bypass or direct browser-to-Siteverify call was used. |
| Live signed-in network failure and recovery                                 | On local TEST, DevTools Offline made a read-only report display “Couldn't reach the server. Check your connection and try again.” Restoring networking and explicitly retrying loaded the report results table. No live record save was attempted.                                                                                                                               |
| Desktop map timing and Chrome performance trace                             | The existing synthetic worker-update benchmark passed, with seven measured samples per mode after warm-up. Both a Playwright action trace and a Chrome timeline trace were retained; results below are desktop measurements.                                                                                                                                                     |

The built suite intentionally skips the source-module-only competing-tab/
identity-change/conflict-merge scenario when `FIELD_BUILD=1`. It was run
separately against the isolated development fixture server: **1 passed**,
verifying competing-tab/identity rejection, original photo bytes and conflict
merges that preserve unrelated server fields. Automated fixtures establish
browser behavior within their stated boundaries, rather than a new live
record-save or field-device claim.

### Real-token fixture cleanup

Independent hosted database readback found exactly **one** clearly labeled
synthetic access request. A narrowly scoped audited transaction rejected that
request, retaining its history. Final readback found **zero pending requests**
and **zero application accounts** for its test address. No Auth0 provisioning,
invitation, membership or access grant was performed. Turnstile tokens, browser
credentials and synthetic personal details are excluded from this public record.

This verifies overlapping reuse of an already consumed authentic token. It does
not claim simultaneous first redemption of a fresh token, production load
capacity or equivalent local managed-widget behavior: local environments retain
their existing environment-specific anti-bot configuration.

### Desktop performance observations

| Synthetic graves | Full replacement median | Complete application updater median |
| ---------------- | ----------------------- | ----------------------------------- |
| 1,000            | 4.0 ms                  | 2.2 ms                              |
| 5,000            | 20.4 ms                 | 11.6 ms                             |

The Chrome trace contains **35,545 events**. Among the **3,817** observed
`FunctionCall`, `TimerFire` and `HandlePostMessage` duration spans, the longest was
**21.795 ms**; none of those spans exceeded 50 ms. These spans include main and
worker threads and may overlap. They are not a complete long-task census, frame
rate measurement, hosted Core Web Vitals or physical-phone performance result.
Timing remains observational and is not enforced as a CI threshold.

### Evidence and remaining boundary

A final independent read-only audit passed in DEV, local TEST and hosted TEST:
application revision/source, schema, **83 business tables / 22,348 rows**, and
**815 media files / 7,667,135,832 bytes** still match. The synthetic request and
its rejection remain only in hosted TEST's intentionally separate operational
history; no business-data/media refresh was needed after verification.

Private methods, traces and reports are retained in
`db/backups/20261207-nonphone-verification/`: `verification-methods/`,
`targeted-tests.log`, `focused-browser/`, `token-failure-browser/`,
`built-browser/`, `vault-browser/`, `summary.json`, `database-concurrency.json`, `protection-concurrency.json`,
`live-concurrent-rejection.json`, `live-browser-checks.json`,
`hosted-synthetic-cleanup.json`, `map-benchmark/` and the final parity report.
The source workbooks, database restore, tokens and credentials are not published.

These checks complete the planned non-phone follow-up at the scopes above.
Real external-issuer outage/forced token expiry and simultaneous first-use token
redemption were not induced against live services. No destructive live fault or
production load test is implied. **The remaining device acceptance check is a
physical-phone offline observation/photo/reconnect exercise**, deferred by the
user; emulated phone sizes and automated WebKit do not replace it.

## December 7, 2026: all three environments synchronized at 942655f

DEV, local TEST and hosted TEST run **0.4.0 / `942655f77f649a343af4a5b7910bd11c66a952c5`**
([PR #956](https://github.com/scpeterson/CemeteryMapping/pull/956)).
[PR CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47909095722)
and [merged-commit CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47910172682)
passed before deployment. This release retains both ExcelJS import tools while
fixing their dependency findings and headstone-import burial status handling.

| Environment | Build time (UTC)         | Business tables / rows | Media files / bytes |
| ----------- | ------------------------ | ---------------------- | ------------------- |
| DEV         | 2026-12-07T20:20:40.113Z | 83 / 22,348            | 815 / 7,667,135,832 |
| Local TEST  | 2026-12-07T20:20:40.239Z | 83 / 22,348            | 815 / 7,667,135,832 |
| Hosted TEST | 2026-12-07T20:37:23Z     | 83 / 22,348            | 815 / 7,667,135,832 |

The subsequent controlled DEV-authoritative refresh passed independent exact
business-row, geometry, media SHA-256, schema and application-source comparisons
in all three environments. DEV remained unchanged. Each TEST retained its users,
roles, cemetery access, authentication/settings, migration ledger and existing
operational/audit history. Environment-specific OAuth scopes and anti-bot
configuration remain intentional differences; matching business data does not
require matching credentials or copying accounts.

Validated database/settings/media recovery sets preceded disposable rollback
and commit rehearsals. Both live target transactions checked all **174 native
foreign keys**, preserved protected rows and restored original trigger states.
Audit triggers remained active, appending **378** local TEST and **381** hosted
TEST events. Only two timestamp-touch triggers were temporarily suspended to
retain source history timestamps. Hosted TEST received **26** missing media
files; **three** target-only files were quarantined for recovery. DEV and local
TEST already shared identical media.

The requested signed deed remains in all three environments, linked to G-1 and
G-2. DEV already contained the identical PDF; its canonical copy and links were
retained and the redundant hosted copy was quarantined. Signed-in browser checks
at the configured origins confirmed **784 results**, matching G-1 owners and
**View/Download Deed Signed_Irlbacher.pdf** controls in all three environments.
These were read-only checks; live record saves and physical-phone
offline/reconnect were not repeated. Control remains retired in this release.

Private evidence is retained under
`db/backups/20261207-dev-authoritative-sync/`, including
`sync-verification.json`, `final-parity/summary.json`, reviewed plans and local
recovery/rehearsal records. Hosted database, global-role/settings backups,
rehearsals and media quarantine remain on the host under
`/srv/nhcemeteries/backups/20261207-dev-authoritative-sync/`; credential-bearing
backups were not downloaded. The release recovery set is separately retained at
`/srv/nhcemeteries/backups/20261207T203723Z-942655f77f64-1cbba826`.
Private records and media are not committed to the documentation repository.

## December 7, 2026: 6c17e50 deployed to hosted TEST and signed-in checks passed

**Hosted TEST now runs version 0.4.0 at
`6c17e5095af40967269515259063822d7bff492e`, built `2026-12-07T15:40:37Z`.**
[PR #954](https://github.com/scpeterson/CemeteryMapping/pull/954) merged after all
PR checks passed; [CI for the exact merged commit](https://github.com/scpeterson/CemeteryMapping/actions/runs/47855808124)
also passed before the standard TEST deployment. This includes the new required
Linux Safari/iPhone WebKit checks.

The release adds the reviewed dependency refresh, clearer connection-error
guidance, incremental map updates, Safari dialog focus/Escape fixes and the
short-phone search scrolling correction. It follows the same-day `3e1ef68`
deployment of [PR #953](https://github.com/scpeterson/CemeteryMapping/pull/953),
which removed Control while retaining the collector for later restoration.

Validated backups and candidate startup preceded cutover. Exact TEST/database
health, **225 runtime-file hashes**, **zero API restarts**, protected settings,
account/media preservation and anonymous API rejection passed. No migration,
data sync or account/access change was performed. Live runtime checks confirmed
MapLibre **6.21.0**, Auth0 React **2.31.0**, Sharp **0.35.6**, successful native
image generation, and exclusion of ExcelJS and development tooling from the API
installation. Recovery paths and image identity are in the
[detailed hosted deployment record](hosted-test.md#december-7-2026-6c17e50-test-deployment-and-signed-in-verification).

The user restored Chrome after the initial unavailable-window attempt. A hard
refresh in the existing signed-in administrator session confirmed the exact
release, Control's absence, Reports and Cemetery rules loading and focus
restoration, list/map record selection, status filtering, Geographic/Diagram
selection persistence, cemetery-scope switching, and thumbnail/full-size photo
display. All cemeteries, original status filters and Geographic mode were
restored; no records were changed.

This closes the pending signed-in browser smoke check for this hosted TEST
release. Fresh sign-in, token/network failure injection and record-save behavior
were not repeated live; the existing authentication evidence and automated
regressions retain their scope. Mobile WebKit coverage does not establish a
physical-phone test. **Physical-phone offline/reconnect remains deferred.**
This workflow did not redeploy DEV or local TEST, or promote STAGE or PROD. A
documentation PR records this evidence without changing the running TEST release.

## December 7, 2026: Auth0 identities linked and fresh sign-ins verified

This completes the administrator identity-mapping follow-up on the existing
**0.4.0 / `6e83814`** deployments and supersedes the pending linking prerequisites
in the December 4 record below. No application revision or migration was deployed.

Fresh emails for the base administrator address resolved the earlier confusion
with verification aliases. The user completed DEV password setup and TEST email
verification. Direct Auth0 user-ID readback confirmed both password identities
verified, DEV's password reset at **`2026-12-07T13:43:00.031Z`**, and TEST email
verification reflected at **`2026-12-07T13:42:24.990Z`**. The correct tenant
administrator dashboard was accessed through GitHub with fresh MFA.

With explicit user approval, the two verified login identities were linked in
each tenant. **DEV retains Google as primary; TEST retains its existing password
identity as primary.** Dashboard readback confirmed the same existing Auth0
admin role on each primary. No role copying or additional application access was
needed. Auth0 readback confirmed one administrator identity with two login
methods per tenant; matching email alone was not used to establish ownership.

Only local TEST's application `external_subject` changed, from the old Google
subject to the retained TEST password primary. The audited transaction changed
only `external_subject` and `updated_at`. DEV and hosted TEST already mapped to
their selected primaries and needed no database update. Fresh before/after
snapshots in all three environments confirmed preservation of the existing
administrator UUID, email, display name, active status, role and cemetery
memberships. Existing audit history was retained.

The temporary **`update:users`** grant was removed from both provisioning clients
immediately after linking. Fresh client-credentials tokens independently
confirmed exactly **`read:users` / `create:users`** in both tenants.

| Post-link live check                                                             | DEV                              | Local TEST                         | Hosted TEST                           |
| -------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------- | ------------------------------------- |
| Fresh Google sign-in after explicit application sign-out                         | Passed                           | Passed                             | Passed after Cloudflare email gateway |
| Fresh password sign-in after explicit application sign-out                       | Passed                           | Passed                             | Passed                                |
| Authorized records workspace and existing administrator access with both methods | Passed                           | Passed                             | Passed                                |
| Authenticated **Find or create Auth0 user** lookup after scope cleanup           | Existing Google primary returned | Existing password primary returned | Existing password primary returned    |
| Exact `6e83814` health and anonymous `/api/me` rejection                         | Healthy / HTTP 401               | Healthy / HTTP 401                 | Healthy / HTTP 401                    |

Lookup drafts were discarded without **Save user**; no application users,
roles or memberships were added by these checks. The December 4 environment
provisioning/setup-link and hosted live Turnstile sequential replay results
remain valid within their recorded scope. The earlier deed and gravesite-fix
checks were not repeated during this identity-only follow-up.

Private account recovery snapshots, direct identity readback and mapping audit
evidence are under `db/backups/20261207-auth0-identity-linking/`. No credential,
access token, setup link or gateway code is included in the published record.

The administrator provisioning and alternate sign-in mapping gaps are now
closed for these verified accounts. Concurrent/load Turnstile replay and
local-widget equivalence were not tested. **Physical-phone offline/reconnect
remains explicitly deferred at the user's request.**

## December 4, 2026: live Turnstile replay and local TEST provisioning

This follow-up uses the existing **0.4.0 / `6e83814`** deployments. No new
application revision, migration, membership grant or identity mapping was
deployed. It supersedes the earlier unverified hosted Turnstile result and the
missing local TEST provisioning configuration, within the scope below.

### Hosted TEST Turnstile acceptance and replay

The real managed widget on the public hosted TEST `/request-access` form
completed automatically. A clearly labeled synthetic request submitted through
the normal browser UI returned **HTTP 202 Accepted** and the expected received
confirmation. Chrome DevTools **Resend** replayed that exact POST, including its
already consumed token, more than five seconds later. The application returned
**HTTP 403 Forbidden** with:

> Verification failed. Please complete the verification and try again.

This was a live browser-to-application-to-Siteverify check, without test keys,
mocked validation, a direct browser Siteverify call or a verification bypass.
Independent database readback found exactly **one** synthetic request. An audited
cleanup rejected that request, retaining its history; final readback confirmed
**zero pending requests** and **zero application accounts** for the alias. No
Turnstile token or credential is retained in the verification record. The result
is one successful submission and one rejected sequential replay; it does not
claim concurrent replay or load testing, or equivalent local-widget checks.

### Local TEST Auth0 provisioning

Local TEST's backed-up private runtime profile now includes its existing TEST
tenant's provisioning client, with only the already granted **`read:users`** and
**`create:users`** scopes, its database connection and local TEST's dedicated SPA
password-setup client. The managed service was restarted and exact `6e83814`
health plus anonymous `/api/me` **HTTP 401** passed.

The configured Management API client passed an existing-user lookup without
creating an identity or sending an invitation. A separate environment-specific
synthetic mailbox alias was then created in Auth0, and the password-setup email
request was accepted. No application account, cemetery membership or gateway
allowance was created. The user confirmed receipt of the separate verification
email and completed email verification; it did not prompt for a password.
A fresh password-setup email request returned **HTTP 200**. The user then
confirmed successful password setup and reported that reopening the same setup
link was invalid. Independent Auth0 readback confirmed email verification and a
password reset at **`2026-12-04T18:10:33.367Z`**. The receipt/setup/reuse result
therefore applies to the separate password-setup flow, not just email verification.

A subsequent Local TEST browser sign-in with the existing, unmapped password
identity authenticated at Auth0 and was correctly denied by the application.
Switching to the existing mapped Google identity completed the application's
consent after explicit user approval and loaded the authorized workspace.
Admin **Find or create Auth0 user** then found the synthetic alias and returned
its expected identity. The unsaved form was cleared without **Save user**; the
UI still listed only the existing application administrator. This verifies the
configured authenticated lookup endpoint, rather than full onboarding/access.

### DEV Auth0 provisioning

After signing into the tenant administrator dashboard with the correct GitHub
identity, DEV's existing provisioning client was authorized for **`read:users`**
and **`create:users`**. Its existing credential, database connection and DEV SPA
password-setup client were installed in the backed-up, ignored private runtime
profile. The restarted service retained exact `6e83814` health and anonymous
`/api/me` **HTTP 401**.

The live provisioning helper created a separate DEV verification alias. The user
confirmed password setup and rejection of the same link on reuse. Independent
Auth0 readback confirmed email verification and a password reset at
**`2026-12-04T18:29:54.506Z`**. The signed-in DEV administrator's **Find or create
Auth0 user** lookup returned that expected identity. The draft was discarded
without saving an application user or granting memberships.

### Identity linking: awaiting verified identities and primary selection

The existing application administrator UUID, roles, active status, memberships
and subject mappings were backed up in all three environments. DEV's Google
identity has its Auth0 admin role; TEST's existing password identity has its
Auth0 admin role, while TEST's Google identity has none. Retaining the TEST
password identity as primary would preserve that role and require changing only
local TEST's subject mapping. Selection of TEST's primary is awaiting the user.

With explicit approval, `update:users` was temporarily enabled on the existing
DEV and TEST provisioning clients to prepare identity linking. A new DEV password
identity was created for the administrator, and password setup was requested.
Email verification was requested for the existing TEST password identity.
Latest Auth0 readback still reports both password identities unverified and no
password reset on the new DEV identity. These are separate from the successfully
verified synthetic provisioning aliases above.

**No identities have been linked and no application subject mappings have been
changed.** Linking will wait for the user's email steps and verified readback;
matching email addresses alone are insufficient. Both temporary `update:users`
grants were removed while those steps are pending. Fresh client-credentials
tokens independently confirmed exactly **`read:users` / `create:users`** in both
tenants. Existing accounts and roles remain intact.

Remaining verification is the approved identity linking, the corresponding
subject mapping update and fresh Google/password sign-ins in all three
environments after linking. Earlier provisioning and hosted invitation results
retain their environment-specific scope.

Private configuration recovery and verification evidence are under
`db/backups/20261204-auth0-turnstile-followup/`.
**Physical-phone offline/reconnect remains explicitly deferred at the user's
request.**

## December 4, 2026: 6e83814 deployed and gravesite fixes verified

DEV, local TEST and hosted TEST now run **0.4.0** at main commit
**`6e838149e9dbe94b83eab43ceb870d501149404c`**, including the gravesite ID and
ownership-unlink fixes from [PR #950](https://github.com/scpeterson/CemeteryMapping/pull/950).
[Exact main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47375243135)
and [GitHub Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/47375241567)
passed before rollout. This advances the running main revision from `706fa06`;
the application version and published `v0.4.0` tag are unchanged. No schema
migration, data synchronization or permission change was performed.

| Environment | Build time (UTC)           | Formerly failing section-A creation | Ownership Remove connection                            |
| ----------- | -------------------------- | ----------------------------------- | ------------------------------------------------------ |
| DEV         | `2026-12-04T16:34:21.165Z` | Passed: `TLC-GPS-0579` / A-0579     | Passed; saved actor UUID and attributed audit verified |
| Local TEST  | `2026-12-04T16:34:21.270Z` | Passed: `TLC-GPS-0579` / A-0579     | Passed; saved actor UUID and attributed audit verified |
| Hosted TEST | `2026-12-04T16:33:35Z`     | Passed: `TLC-GPS-0579` / A-0579     | Passed; saved actor UUID and attributed audit verified |

### Deployment integrity and recovery

Both managed local services were rebuilt/restarted using their existing private
profiles after validated database dumps and settings backups. All **92 checked
table fingerprints** and private settings were preserved through cutover. Exact
API revision/build, healthy databases, signed-in frontend version metadata and
anonymous `/api/me` **HTTP 401** passed. Local TEST's served HTML matched its
isolated build, and its two mutation modules matched the selected source.
Recovery and verification files are under
`db/backups/20261204-6e83814-dev/` and
`db/backups/20261204-6e83814-test/`.

The standard hosted deployer validated database, application/settings and media
backups, built the committed API image without cache, verified candidate health,
and switched only API/web services. Verification passed for **225 runtime
files**, **zero API restarts**, account/media preservation, private settings,
frontend identity and anonymous API rejection. A separate post-test origin probe
confirmed the exact revision and **HTTP 401**. The database and tunnel remained
running. [Hosted recovery record](hosted-test.md#december-4-2026-6e83814-deployment-and-fix-verification)

### Live regression checks and retained history

Signed-in application UI checks created a disposable gravesite at the same
section-A location that previously collided with a cemetery-wide identifier.
Each environment allocated **`TLC-GPS-0579`**, preserving the earlier identifiers,
including soft-deleted **`TLC-GPS-0578`**. A clearly labeled synthetic ownership
event was saved with **This gravesite** scope, then its **Remove connection**
action succeeded. Independent database readback confirmed `deleted_by` contains
the acting administrator's UUID, exactly one matching soft-delete audit exists,
and the underlying event remained intact immediately after unlinking.

After verification, narrowly scoped audited transactions soft-deleted only the
synthetic gravesite, event and newly created party; the right was already
soft-deleted by the UI. Final readback in all three environments found **zero
active synthetic gravesites, events, rights or parties**. Rows and audit history
remain recoverable. No genuine ownership records were edited. On both local
databases, excluding the new fixtures, **91 existing non-authentication table
fingerprints** matched the pre-deployment snapshot; sign-in metadata was outside
that final comparison. Hosted checks use the deployer's preservation checks and
the narrowly scoped fixture/audit readback, rather than claiming that same full
local fingerprint comparison.

DEV used its existing mapped signed-in identity. Local TEST restored its mapped
Google session through the previously approved application consent. Hosted TEST
completed a fresh password-based admin sign-in. An unmapped Google subject was
correctly denied there before switching identities; no mappings or memberships
were added. Full deed PDF extraction, invitations and Turnstile replay were not
repeated in this rollout. Concurrent creation and five-digit ID growth passed
the isolated regression suite in CI; they were not stress-tested on live data.

The two application defects below are now **fixed, deployed and verified**.
Remaining gaps are unchanged: local Auth0 invitation provisioning is not
configured, alternate Auth0 subjects lack application mappings, and live
Turnstile single-use/replay remains unverified. **Physical-phone offline/reconnect
remains explicitly deferred at the user's request.** Earlier dated checks below
retain their original revision and scope.

## December 4, 2026: live authentication, deed and invitation verification

These follow-up checks exercise the deployed **0.4.0 / `706fa06`** application;
the documentation checkout is newer. They do not redeploy or alter authentication
configuration. Private evidence is under
`db/backups/20261204-live-workflow-verification/`.

| Check                                                          | DEV                                                                                                     | Local TEST                                                                                              | Hosted TEST                                                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh Auth0 application sign-in using existing mapped identity | Passed with Google                                                                                      | Passed with Google                                                                                      | Passed with existing password identity after Cloudflare email gateway                                                                                            |
| Password identity and application authorization                | No password-based admin mapping; mapped Google login verified                                           | Auth0 authentication passed; application correctly denied the unmapped password subject                 | Fresh authentication and authorized records/admin workspace passed                                                                                               |
| Missing, malformed and forged bearer tokens at `/api/me`       | HTTP 401                                                                                                | HTTP 401                                                                                                | HTTP 401                                                                                                                                                         |
| Synthetic PDF extraction, reviewed draft and ownership save    | Passed; audited synthetic cleanup verified                                                              | Passed; audited synthetic cleanup verified                                                              | Passed; extracted name/address/date saved to one synthetic gravesite and read back in current ownership/timeline                                                 |
| New-user invitation                                            | UI confirmed Auth0 provisioning is not configured; profile lacks Management API/password-setup settings | UI confirmed Auth0 provisioning is not configured; profile lacks Management API/password-setup settings | New alias created in Auth0; application reported invitation email sent; mailbox receipt, successful password setup and used-link rejection confirmed by the user |
| Physical-phone offline/reconnect                               | Deferred                                                                                                | Deferred                                                                                                | Deferred                                                                                                                                                         |

The Google and password identities are distinct Auth0 subjects even when their
email addresses match. Existing application-user mappings were preserved. No
new active application account, membership, gateway allowance or permission was
granted for invitation testing. A controlled mailbox alias was used; credentials
and setup links are not recorded here. The user separately confirmed mailbox
delivery, personally completed password setup and reported the consumed setup
link was rejected as invalid on reuse.
This verifies the setup-link flow; it is separate from Turnstile token replay.

### Synthetic deed tests and cleanup findings

A clearly marked synthetic PDF was uploaded to a newly created disposable
`TLC-GPS-0578` / D-0578 fixture. Searchable text extraction returned the synthetic
holder and mailing address. Filling the review draft left saving gated by the
review checkbox and selected **This gravesite**, rather than the whole lot.
Saving produced the expected owner, address, date and synthetic source/notes in
the ownership timeline. Genuine ownership records were not changed.

The deed link was removed through the UI. The ownership **Remove connection**
action failed because `removeGravesiteOwnershipRight` passes an email into the
UUID `deleted_by` field. A narrowly scoped audited transaction soft-deleted only
the synthetic gravesite, event/right, newly created party and synthetic media
asset; readback confirmed zero active synthetic gravesites or events. Rows,
files and audit history remain recoverable; no permanent purge was performed.

DEV and local TEST repeated the synthetic upload, extraction, review and
single-gravesite ownership save/readback successfully. Each newly created D-0578
fixture and its synthetic ownership/media were retired in a narrowly scoped
audited soft-delete. Final independent database readback in all three
environments confirmed **zero active synthetic gravesites, ownership events or
deed assets**, and **zero synthetic application-user records**. Files and
soft-deleted rows remain recoverable. Local TEST displayed an Auth0 application
consent; the user explicitly approved Accept, and its existing mapped Google
administrator then loaded the authorized workspace. No cemetery membership was
created or expanded.

An earlier fixture-creation attempt in section A failed on
`gravesites_cemetery_identifier_unique`: its section-local next number collided
with an existing cemetery-wide `TLC-GPS-` identifier. The failed transaction
created no fixture. These are observed application defects, not passed cleanup
or creation checks; no application fix was deployed in this verification.

The supporting authentication/provisioning/PDF unit tests passed **28** cases.
Those tests use isolated/mocked dependencies and are separate from the live
checks and user-confirmed setup-link reuse result above. Live Turnstile
submission/replay remains unverified. Physical-phone offline/reconnect remains
explicitly deferred at the user's request.

## December 4, 2026: 706fa06 deployed to DEV and TEST

DEV, local TEST and hosted TEST advanced from `c580706` to version **0.4.0** at
main commit **`706fa067caf1449d8e834b98678bcb25da120fbd`**. This is a
v0.4.0-based main deployment, not a new release tag; `v0.4.0` remains at
`977d2d3`. The revision includes dependency updates, a synchronized imagery-retry
browser test, and restored November deployment records.
[Exact main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/47356540506) ·
[Pages build and deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/47356539243)

- **DEV** activated the managed API/frontend with build time
  **`2026-12-04T14:55:20.370Z`**. Health and browser-evaluated frontend metadata
  matched the exact revision/build; anonymous `/api/me` returned **HTTP 401**.
  A validated database dump and private configuration backup preceded activation.
  All **96 table fingerprints** matched before and after, and private settings
  were preserved. Recovery and verification files are under
  `db/backups/20261204-706fa06-dev/`.
- **Local TEST** activated the isolated build at
  **`2026-12-04T14:55:20.402Z`**. Exact health identity and anonymous **HTTP 401**
  passed. The served frontend matched the prepared build, its assets embed the
  intended revision, and the API/shared snapshot matched the checkout. Its
  validated database/configuration backups are under
  `db/backups/20261204-706fa06-test/`; all **96 table fingerprints** and private
  settings were preserved. Read-only browser smoke checks loaded the live DEV
  and local TEST request-access pages.
- **Hosted TEST** activated the standard deployer build at
  **`2026-12-04T14:54:58Z`**, after validated backups and candidate checks.
  Exact live health, **225 runtime files**, **zero API restarts**, account/media
  preservation, unchanged private settings, HTTPS and anonymous private API
  rejection passed. [Hosted verification and recovery record](hosted-test.md#december-4-2026-706fa06-deployment)

Local Liquibase status and hosted validation confirmed the schema was current
through **527**. Both local runtimes were stopped before installing lockfile
dependencies, then rebuilt/restarted with their original authentication profiles.
No migration, database tagging, business-data/media synchronization or live-data
mutation test was performed. Fresh signed-in authentication, deed extraction and
saving, invitations/tokens, and physical phone offline/reconnect checks were not
repeated. Historical deployment and browser verification records are retained.

## December 1, 2026: v0.4.0 published and deployed to DEV and TEST

[Release v0.4.0](https://github.com/scpeterson/CemeteryMapping/releases/tag/v0.4.0)
is tagged at **`977d2d3c6545bac3e14069e1d0c52f909dc8254e`** after
[PR #939](https://github.com/scpeterson/CemeteryMapping/pull/939) and
[exact main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46683930282)
passed. It includes shared deed PDFs, reviewed deed extraction, scoped policies,
burial entry and pre-need handling, plus bundled **What's new** notes.

### DEV verification for v0.4.0

DEV activated **0.4.0** at the tagged commit, built
**`2026-12-01T15:50:38.973Z`**. Health and anonymous identity rejection passed.
A validated database backup preceded activation; **91 table fingerprints** and
private runtime settings were preserved.

### Local TEST verification for v0.4.0

Local TEST activated **0.4.0** at the tagged commit, built
**`2026-12-01T15:50:39.089Z`**. Health and anonymous identity rejection passed.
A validated database backup preceded activation; **91 table fingerprints** and
private runtime settings were preserved. Built assets include the 0.4.0 notes.

### Hosted TEST verification for v0.4.0

Hosted TEST advanced from `817232b` to **0.4.0** at the tagged commit, built
**`2026-12-01T16:00:17Z`**, using the standard deployer. Backups validated before
cutover. Exact health identity, **223 runtime files**, **zero API restarts**,
account/media preservation, HTTPS and private API authentication checks passed.
Poppler and English OCR data are available.

All three environments retain the schema baseline through **523**. No migration,
database tagging or data synchronization was performed. Signed-in deed previews
and ownership-draft saving were not repeated during this rollout; outstanding
login/invitation/token/offline checks remain recorded in the release notes.
[Recovery paths and detailed verification scope](hosted-test.md#december-1-2026-v040-release-deployment)

## 0.3.0 release baseline

Version **0.3.0** consolidates the merged workflows and fixes since v0.2.5; see the
[release changelog](https://github.com/scpeterson/CemeteryMapping/blob/main/CHANGELOG.md).
It includes inspection legibility/history, the enhanced report, shared lookups,
stacked graves, marker IDs and Section G sharing, map/deed fixes and UI updates.
Cemetery/section/block policy inheritance was added after this release baseline
and is deployed in the v0.3.0-based main revision recorded below. Publication and
exact-tag deployment follow [the release policy](adr/0016-versioned-releases.md#november-9-2026-current-release-policy);
a package bump alone does not establish deployment.

## December 1, 2026: deed-assisted ownership deployed to hosted TEST

Hosted TEST advanced from `760c05e` to version **0.3.0** at main commit
**`817232b1a24dc6a9c3d12cde6fb87a18477eeff2`**, built
**`2026-12-01T14:32:25Z`**. [PR #937](https://github.com/scpeterson/CemeteryMapping/pull/937)
adds **Review uploaded deed** alongside default manual entry. Local PDF text
extraction/OCR proposes owner and address information for an editable draft;
users check the source, effective date and gravesite scope before explicitly
saving. Extraction itself changes no ownership or document associations.
[Operator workflow](operator-workflows.md#enter-ownership-from-an-uploaded-deed)

### Deployment verification for 817232b

[Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46667528769)
passed before deployment. Validated backups preceded cutover. Candidate and live
health confirmed the exact revision/build; **223 runtime files**, **zero API
restarts**, account/media preservation, HTTPS and private API authentication
checks passed. The deployed API has Poppler and English Tesseract data available.
**No migrations were applied.**
[Deployment and recovery record](hosted-test.md#december-1-2026-deed-assisted-ownership-deployment)

### Workflow verification scope for 817232b

Pre-merge tests covered server behavior, database permissions, read-only
extraction, desktop/mobile review forms and Docker startup. The real scanned
deed review was checked on **DEV**, then discarded without saving. The hosted
TEST deployment checks did not repeat signed-in extraction, ownership saving or
G-1/G-2 PDF browser previews. Local TEST was not rebuilt. See the
[detailed validation scope](hosted-test.md#deed-review-validation-and-scope).

## November 30, 2026: 3d21ae7 deployed and shared deed rechecked

Hosted TEST advanced from `56d2448` to version **0.3.0** at main commit
**`3d21ae7942063ae23ed20e114dff609d3fc608a6`**, built
**`2026-11-30T20:52:29Z`**. The intervening
[PR #935](https://github.com/scpeterson/CemeteryMapping/pull/935) records the
prior deployment and verification.
[Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46509737379)
passed before deployment.

### Deployment verification for 3d21ae7

Validated database, application/settings and media backups preceded cutover.
Candidate and live health passed on the selected commit/build. The deployer
verified **219 runtime files**, recorded **zero API restarts** during
verification, and confirmed account/media preservation. **No schema migration
was needed or applied.**
[Deployment and recovery record](hosted-test.md#november-30-2026-3d21ae7-deployment)

The deployment covered **hosted TEST only**. Local TEST was not rebuilt or
verified, and merging this documentation does not redeploy either runtime.

### Shared-deed verification for 3d21ae7

After a full browser reload, signed-in Chrome confirmed the deployed revision
and build time. Trinity **G-1** (**G-001**) and **G-2** (**G-002**) each still
listed the Irlbacher PDF under **People and ownership → Gravesite deeds**, with
**Deed on file** checked and **Applies to: G-001, G-002** displayed. **View**
opened and visibly rendered the one-page deed from **each gravesite**, including
its G1/G2 title and plot description.

No records were changed. The existing deed and both associations remain on
TEST. Download controls were present; byte-for-byte download comparison and
live unlink/relink were not performed.
[Detailed browser results](hosted-test.md#shared-deed-checks-after-3d21ae7-deployment)

## November 30, 2026: 56d2448 deployed and shared deed rechecked

Hosted TEST advanced from `19e2c67` to version **0.3.0** at main commit
**`56d244894a5c98d6cd564d16b86933266bac755f`**, built
**`2026-11-30T20:34:09Z`**. The intervening
[PR #934](https://github.com/scpeterson/CemeteryMapping/pull/934) documents the
earlier deployment and shared-deed verification.
[Main CI](https://github.com/scpeterson/CemeteryMapping/actions/runs/46506521655)
passed before this deployment.

### Deployment verification for 56d2448

Database, application/settings and media backups were validated before cutover.
Candidate and live health passed on the selected commit/build. The deployer
verified **219 runtime files**, recorded **zero API restarts** during
verification, and confirmed account/media preservation. **No schema migration
was needed or applied.**
[Deployment and recovery record](hosted-test.md#november-30-2026-56d2448-deployment)

This operation covered **hosted TEST only**; local TEST was not rebuilt or
verified. Merging this documentation does not redeploy either runtime.

### Shared-deed verification for 56d2448

After a full reload, signed-in Chrome confirmed the deployed revision/build.
Trinity **G-1** (**G-001**) and **G-2** (**G-002**) each retained the Irlbacher
PDF under **People and ownership → Gravesite deeds**, with **Deed on file**
checked and **Applies to: G-001, G-002** displayed. **View** successfully
rendered the same one-page deed from **each gravesite**, including its G1/G2
plot description.

This browser check changed no records. The deed and both associations remain
on TEST. Download controls were present; byte-for-byte download comparison and
live unlink/relink were not performed.
[Detailed browser results](hosted-test.md#shared-deed-checks-after-56d2448-deployment)

## November 30, 2026: shared deeds deployed and verified on hosted TEST

Hosted TEST was deployed at version **0.3.0** on merged main commit
**`19e2c67105ac087754c5ddf32291121505f4b84e`**, built
**`2026-11-30T20:03:16Z`**. The release includes shared deeds
([PR #933](https://github.com/scpeterson/CemeteryMapping/pull/933)), scanner PDF
header acceptance ([PR #932](https://github.com/scpeterson/CemeteryMapping/pull/932)),
and ownership-tab deed controls with PDF previews
([PR #931](https://github.com/scpeterson/CemeteryMapping/pull/931)).

### Deployment checks

The deployment report records the previous running revision as `7da3b2d`.
Validated database, settings/application and media backups preceded cutover.
Candidate and live health checks passed on the selected revision. The deployer
verified **219 runtime files**, **zero API restarts** during verification, and
account/media preservation. **No schema migration was needed or applied.**
[Deployment and recovery record](hosted-test.md#november-30-2026-shared-deed-deployment)

This operation deployed **hosted TEST only**. Local TEST was not rebuilt or
verified in this operation. Merging these documentation changes does not
redeploy either runtime.

### Shared-deed checks

Signed-in Chrome verified the real Irlbacher deed through hosted TEST's
**People and ownership → Gravesite deeds**. TEST initially had no available
deed PDFs, so the administrator uploaded the PDF once to Trinity **G-1**
(**G-001**), then used **Link existing deed** on **G-2** (**G-002**). The saved
document displayed **Applies to: G-001, G-002**. **View** rendered the same
one-page deed from each gravesite, including its G1/G2 plot description.
Following a full reload, G-1 retained both associations and reopened the PDF.

The deed and both links remain on TEST. Ownership and approved exceptions were
not edited. The preview download control was present, but byte-for-byte download
comparison and live unlink/relink were outside this browser verification.
[Detailed browser results](hosted-test.md#shared-deed-browser-verification)

## November 28, 2026: d60ff76 deployed to local and hosted TEST

Both TEST environments advanced from `d85e36f` to version **0.3.0** at main
commit **`d60ff76bc0bdae288fc9297f58cb62cae6d58428`**. The intervening change
updated deployment documentation. [Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/46154591450)

- **Local TEST** validated its database backup and reported healthy on the exact
  revision, built at **`2026-11-28T14:31:56.873Z`**. Anonymous identity requests
  returned **HTTP 401**. The private recovery set is under
  `db/backups/20261128-local-test-d60ff76/`.
- **Hosted TEST** validated its backups and reported healthy on the exact revision.
  Verification covered **219 runtime files**, recorded **zero API restarts**
  during verification, and confirmed account and media preservation.
  [Hosted deployment record](hosted-test.md#november-28-2026-d60ff76-deployment)

### G-72 deed and exception verification on d60ff76

In signed-in Chrome on each TEST environment, an administrator uploaded and
downloaded a 612-byte synthetic PDF from Trinity G-72's **Overview → Gravesite
deeds**. Both downloads matched the source byte for byte. **Deed on file**
checked automatically in **Overview** and **People and ownership**. The
synthetic attachments were soft-deleted, restoring the prior attachment status.

**Edit approved exceptions** opened both forms in each environment. The burial
form showed **3** sets of ashes without a casket and **0** with one casket. The
marker form showed a **36-inch maximum flush-marker width**. Both cited the May
2025 signed plot deed and Council approval. The forms were left unsaved.

Local TEST used its linked Google identity. The hosted browser initially
reused that identity after reload and the hosted API denied it. Signing in
with the approved hosted email/password account restored access for the
browser check.

## November 27, 2026: d85e36f deployed to local and hosted TEST

Both TEST environments advanced from `079eaa3` to version **0.3.0** at main
commit **`d85e36f54cf21cac9c189f9578d999edc5d22f64`**. This release includes
private PDF deeds, automatic deed status, and consistent styling for the
deed and exception controls. [Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/46053358412)

- **Local TEST** validated its database backup and reported healthy on the exact
  revision, built at **`2026-11-27T19:23:43.551Z`**. Anonymous identity requests
  returned **HTTP 401**. The private recovery set is under
  `db/backups/20261127-local-test-d85e36f/`.
- **Hosted TEST** validated its backups and reported healthy on the exact
  revision. Verification covered **219 runtime files**, recorded **zero API
  restarts** during verification, and confirmed account and media preservation.
  [Hosted deployment record](hosted-test.md#november-27-2026-d85e36f-deployment)

### G-72 deed and exception verification on d85e36f

On November 28, signed-in Chrome verification passed in both TEST environments.
An administrator uploaded a 612-byte synthetic PDF from Trinity G-72's
**Overview → Gravesite deeds**, then downloaded it using the displayed control.
Each downloaded file matched the source byte for byte. **Deed on file** checked
automatically in **Overview** and **People and ownership**. The synthetic
attachments were soft-deleted after verification, restoring the prior status.

**Edit approved exceptions** opened both forms. The burial form showed **3**
sets of ashes without a casket and **0** with one casket. The marker form showed
a **36-inch maximum flush-marker width**. Both cited the May 2025 signed plot
deed and Council approval. The forms were left unsaved.

Local TEST initially reused the hosted TEST Auth0 email/password identity, and
its API denied identity and records requests. Signing out at
`http://127.0.0.1:5174/` and explicitly selecting **Continue with Google**
restored access with the existing linked Google identity. The two sign-in
methods have different Auth0 subjects. Hosted TEST continued to use its linked
email/password identity. Account mappings and permissions were preserved.

## November 27, 2026: 079eaa3 deployed to local and hosted TEST

Both TEST environments advanced from `f85bcfd` to version **0.3.0** at main
commit **`079eaa3688aa619fc378e9b1d7da166c8ed9a75e`**. The intervening changes
updated deployment documentation. Both databases were already at the required
schema. [Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/46033822269)

- **Local TEST** validated its backup and reported healthy on the exact
  revision. The served frontend matched the build, all **94 database table
  fingerprints** matched before and after cutover, and settings were preserved.
  Anonymous identity requests returned **HTTP 401**. Private recovery and
  verification files are under `db/backups/20261127-local-test-079eaa3/`.
- **Hosted TEST** validated backups and reported healthy on the exact revision.
  Verification covered **217 runtime files**, recorded **zero API restarts**
  during verification, and confirmed account and media preservation.
  [Hosted deployment record](hosted-test.md#november-27-2026-079eaa3-deployment)

### G-72 Overview and edit forms on 079eaa3

In signed-in Chrome on both TEST environments, Trinity's G-72 showed **one
casket or up to three sets of ashes** and a **36-inch maximum flush-marker
width** under **Overview → Approved exceptions**. An authorized admin used
**Edit approved exceptions** to open both forms. The burial form showed **3**
sets of ashes without a casket and **0** with one casket. The marker form showed
**36 inches**. Both forms cited the May 2025 signed plot deed and Council
approval. The browser check left both forms unsaved.

## November 27, 2026: f85bcfd deployed to local and hosted TEST

Both TEST environments advanced from `39fe172` to version **0.3.0** at main
commit **`f85bcfd1907b2e474127a66c55f838d01ae71900`**. The intervening changes
updated deployment documentation. Both databases were already at the required
schema. [Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/46032303826)

- **Local TEST** validated its backup and reported healthy on the exact
  revision. The served frontend matched the build, all **94 database table
  fingerprints** matched before and after cutover, and settings were preserved.
  Anonymous identity requests returned **HTTP 401**. Private recovery and
  verification files are under `db/backups/20261127-local-test-f85bcfd/`.
- **Hosted TEST** validated backups and reported healthy on the exact revision.
  Verification covered **217 runtime files**, recorded **zero API restarts**
  during verification, and confirmed account and media preservation.
  [Hosted deployment record](hosted-test.md#november-27-2026-f85bcfd-deployment)

### G-72 Overview and edit forms on f85bcfd

In signed-in Chrome, both environments showed **one casket or up to three sets
of ashes** and a **36-inch maximum flush-marker width** under **Overview →
Approved exceptions** for Trinity's G-72. An authorized admin opened both forms
using **Edit approved exceptions**. The fields showed **3** sets of ashes
without a casket, **0** with a casket, and **36 inches** for marker width.
Both forms cited the May 2025 signed plot deed and Council approval. The
browser check left both forms unsaved.

## November 27, 2026: 4d1bee0 deployed to DEV

The managed local DEV API and frontend advanced from `812f5af` to version
**0.3.0** at main commit **`4d1bee082599a1ce9688cc9e6c80dbe53ef27672`**. Both
services restarted with build time **`2026-11-27T16:14:28.001Z`**. Runtime
verification reported healthy DEV on the exact revision, and anonymous identity
requests returned **HTTP 401**. The rollout required no database migration.

In signed-in Chrome, G-72's **Overview → Approved exceptions** showed **one
casket or up to three sets of ashes** and a **36-inch maximum flush-marker
width**. The authorized admin opened both edit forms directly from the Overview
and verified the prefilled limits of **3** sets of ashes without a casket,
**0** with a casket, and **36 inches** for marker width. Both forms cited the
May 2025 signed plot deed and Council approval. The browser check opened the
editors without submitting updates.
[Local and hosted TEST browser verification](#g-72-overview-and-admin-edit-verification)

## November 27, 2026: 39fe172 deployed to local and hosted TEST

Both TEST environments advanced from `bec999b` to version **0.3.0** at main
commit **`39fe17262f2b0dd30c4fc50f3f704271f15a1a37`**. The gravesite detail API
now returns the UUID the Overview needs to display the approved exceptions and
open the editor for the selected plot. The rollout required no database migration.
[Overview UUID fix](https://github.com/scpeterson/CemeteryMapping/pull/922) ·
[Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/46029994938)

- **Local TEST** validated its pre-deployment backup and reported healthy on the
  exact revision. The served frontend matched the build, all **94 database table
  fingerprints** matched before and after cutover, and settings were preserved.
  Anonymous identity requests returned **HTTP 401**. Private recovery and
  verification files are under `db/backups/20261127-local-test-39fe172/`.
- **Hosted TEST** validated backups and reported healthy on the exact revision.
  Verification covered **217 runtime files**, recorded **zero API restarts**
  during verification, and confirmed account and media preservation.
  [Hosted deployment record](hosted-test.md#november-27-2026-39fe172-deployment)

### G-72 Overview and admin edit verification

In signed-in Chrome on both TEST environments, searching for **G-72** opened
Trinity's **G-072** gravesite. Under **Overview → Approved exceptions**, both
environments showed **one casket or up to three sets of ashes** and a **36-inch
maximum flush-marker width**.

The authorized admin selected **Edit approved exceptions** directly on the
Overview. Both forms opened with editable fields showing **3** sets of ashes
without a casket, **0** with a casket, and **36 inches** maximum width. Both
forms displayed the May 2025 signed plot deed and Council approval reference.
The browser check opened the editors without submitting updates.

## November 27, 2026: 812f5af deployed to local and hosted TEST

Both TEST environments advanced from `8aaddef` to version **0.3.0** at main
commit **`812f5af3a689acc90112fab931338b3c9c51fc30`**. Each environment
validated a database backup, rehearsed Liquibase changeset **526** on an
isolated copy, and applied it before the application cutover.
[Gravesite exception editor PR](https://github.com/scpeterson/CemeteryMapping/pull/919)

- **Local TEST** reported healthy on the exact revision. The served frontend
  matched the build, all **94 database table fingerprints** matched before and
  after application cutover, and local settings were preserved. Anonymous
  identity requests returned **HTTP 401**. Private schema and application
  recovery files are under `db/backups/20261127-local-test-919-schema/` and
  `db/backups/20261127-local-test-812f5af/`.
- **Hosted TEST** reported healthy on the exact revision. The deployer verified
  **217 runtime files**, **zero API restarts** during verification, and account
  and media preservation. [Hosted deployment record](hosted-test.md#november-27-2026-812f5af-deployment)

### G-72 signed-in verification

In signed-in Chrome on both environments, **Admin → Policies → Trinity
Lutheran Church Cemetery → Gravesite exceptions** returned **G-072** when
searched as **G-72**. The burial limit was **one casket or up to three sets of
ashes**, with **zero sets of ashes alongside a casket**. The flush-marker width
limit was **36 inches**. Both entries cited the May 2025 signed plot deed and
its Council approval. Verification read the saved values without submitting
any exception changes.

## November 24, 2026: d2d01cc deployed to local and hosted TEST

Local and hosted TEST advanced from `8ea222b` to version **0.3.0** at main
commit **`d2d01cc81eb9bea3093ec92b183d8ec2cb22fdb4`**. This commit updated
the username placeholder in documentation paths. Main CI and GitHub Pages
passed for the exact revision.
[Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/45495247158) ·
[Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/45495246708)

- **Local TEST** validated a pre-deployment database dump and restarted the
  managed API and frontend. Health reported the exact revision and a healthy
  `cemetery_mapping_test` database. The served frontend matched the build,
  all **91 database table fingerprints** matched before and after cutover,
  settings were preserved, and anonymous identity requests returned **HTTP 401**.
  Private recovery and verification files are under
  `db/backups/20261124-local-test-d2d01cc/`.
- **Hosted TEST** validated its backups and reported the exact revision and a
  healthy `cemetery_mapping_test` database. Verification covered **216 runtime
  files** and confirmed account and media preservation. The schema was already
  current, and the public request-access page returned **HTTP 200**.
  [Hosted deployment record](hosted-test.md#november-24-2026-d2d01cc-deployment)

## November 24, 2026: 8ea222b deployed to local and hosted TEST

Local and hosted TEST advanced from `ee464fa` to version **0.3.0** at main
commit **`8ea222b320b1dc4656b3812b3101014e39e6c80f`**. This commit updated
the deployment documentation. Main CI and GitHub Pages passed for the exact
revision. [Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/45490032604) ·
[Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/45490032500)

- **Local TEST** validated a pre-deployment database dump and restarted the
  managed API and frontend. Health reported the exact revision and a healthy
  `cemetery_mapping_test` database. The served frontend matched the build,
  all **91 database table fingerprints** matched before and after cutover,
  settings were preserved, and anonymous identity requests returned **HTTP 401**.
  Private recovery and verification files are under
  `db/backups/20261124-local-test-8ea222b/`.
- **Hosted TEST** validated backups and reported the exact revision and a
  healthy `cemetery_mapping_test` database. Verification covered **216 runtime
  files** and confirmed account and media preservation. The schema was already
  current, and public request-access returned **HTTP 200**.
  [Hosted deployment record](hosted-test.md#november-24-2026-8ea222b-deployment)

The signed-in gallery benchmark was recorded on `f98e86a`.
[Signed-in gallery verification](#signed-in-gallery-verification)

## November 24, 2026: ee464fa deployed to local and hosted TEST

Both TEST environments advanced from `f98e86a` to version **0.3.0** at main
commit **`ee464fa20c8d0600e74a985e61bd5d1ba08d6b47`**. The commits between
these revisions changed deployment documentation, including the signed-in
gallery results recorded below. Main CI and GitHub Pages passed at `ee464fa`.
[Main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/45485848155) ·
[Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/45485847134)

Local TEST validated a pre-deployment database dump, then restarted the managed
API and frontend. Health reported the exact commit and `cemetery_mapping_test`.
The served frontend matched the build, all **91 database table fingerprints**
matched before and after cutover, local settings were preserved, and anonymous
identity returned **HTTP 401**. Private recovery and verification files are
under `db/backups/20261124-local-test-ee464fa/`.

Hosted TEST validated its backups, verified **216 runtime files**, and
confirmed account and media preservation. The origin reported the exact commit
and a healthy TEST database, with zero API restarts recorded during
verification. The public request-access page returned **HTTP 200**.
[Hosted deployment record](hosted-test.md#november-24-2026-ee464fa-deployment)

The signed-in thumbnail benchmark below was recorded on `f98e86a`.

## November 24, 2026: f98e86a deployed to local and hosted TEST

Local and hosted TEST deployed version **0.3.0** at exact main commit
**`f98e86a2d045f19142ae4fd553212fc14b849f63`**. The release includes protected
photo thumbnails, scoped SQL search, the inspection save and navigation
refactors, and upload receipt reuse for inspection photo retries. The
[main CI run](https://github.com/scpeterson/CemeteryMapping/actions/runs/45441361249)
and [GitHub Pages deployment](https://github.com/scpeterson/CemeteryMapping/actions/runs/45441360495)
passed for this commit. Both application deployments used the existing schema
through migration 523.

| Check               | Local TEST                                                                   | Hosted TEST                                                                 |
| ------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Build time (UTC)    | `2026-11-24T17:01:36.019Z`                                                   | `2026-11-24T17:01:07Z`                                                      |
| Health and identity | Healthy on the exact release                                                 | Healthy on the exact release, zero API restarts                             |
| Frontend            | Port 5174 served the dedicated build                                         | Origin matched release manifest, public HTTPS request-access returned 200   |
| Preservation        | All 91 public table fingerprints matched and private settings were preserved | 216 runtime files verified, accounts/media and protected settings preserved |

Local TEST used a validated pre-deployment database dump and retained the
previous release record. The managed API and frontend were restarted as a pair
under launchd. Private local evidence is under
`db/backups/20261124-local-test-f98e86a/`. The
[hosted deployment record](hosted-test.md#november-24-2026-f98e86a-deployment)
describes the hosted recovery set and cutover.

Both environments generated a 480 × 360 preview from the same existing JPEG
and returned **401** to anonymous requests for the original and preview.
The post-deployment audit matched source and dependency configuration, active
database versions, **22,113 rows in 78 business tables**, and all **789 media
files** by content across DEV and both TEST environments. User, access and
operational history tables remain outside business parity. The audit summary is
under `db/backups/20261124-f98e86a-parity-final/`.

### Signed-in gallery verification

On both TEST environments, signed-in Chrome rendered **IMG_6678.jpeg** in
the one-photo gallery for **TLC-HS-0573**. Both `variant=thumbnail` requests
returned HTTP **200**.

| Environment | First-open gallery transfer | Thumbnail request transfer | Median first open to visible photo | Median reopen to visible photo |
| ----------- | --------------------------: | -------------------------: | ---------------------------------: | -----------------------------: |
| Local TEST  |                64,813 bytes |                    56.8 kB |                            ≈450 ms |                        ≈100 ms |
| Hosted TEST |                66,309 bytes |                    57.1 kB |                            ≈450 ms |                        ≈200 ms |

Transfer sizes come from one first-open Chrome Network capture per environment.
Gallery totals include all requests captured during that open. Thumbnail request
sizes use Chrome's rounded transfer figures.

Timing used three pairs per environment in signed-in Chrome. Each pair began
with a fresh page load, followed by closing and reopening the gallery on the
same page. The interval ran from the gallery button click to the appearance of
the thumbnail in the Chrome Performance filmstrip. Screenshot sampling makes
the medians approximate. The browser check used an existing photo.

## November 24, 2026: environment consistency and managed local services

[PR #900](https://github.com/scpeterson/CemeteryMapping/pull/900) merged as
**`17046b4875270363074f1837006f07b9cc9b8403`** after all checks passed on its
final head: lint/unit/build, database/Docker startup, four browser shards and
[documentation validation](https://github.com/scpeterson/CemeteryMapping/actions/runs/45416705707).
The [Pages workflow for merged main](https://github.com/scpeterson/CemeteryMapping/actions/runs/45419188796)
also passed. PR checks, main CI and documentation publishing are separate runs;
none of them by itself redeploys a running application.

At that verification, the **application runtime** revision was
**`aa4b0b7e6d95864524366de5e499a796e1618d05`**, version **0.3.0**, in DEV and both
TEST environments. PR #900 added operational tooling/documentation, not an
application cutover or schema migration. Different build timestamps identify the
separate builds; see the [dated runtime and capacity record](hosted-test.md#november-24-2026-runtime-consistency-and-hosted-capacity).

The November 24 audit confirmed equal application source/dependency
configuration, **22,113 rows in 78 business tables**, and **789 media files /
7,651,886,763 bytes** across all three environments. All active application
databases use PostgreSQL **18.6**, PostGIS/topology **3.7.0** and legacy TIGER
**3.6.4**. This supersedes the older local PostGIS 3.6.4 observation below;
historical databases keep their original extension versions. Users, access,
secrets, activity, audit history and migration-ledger rows remain separate.

Local database containers were backed up and recreated from the pinned image
with original volumes, database contents, users, credentials and ports preserved.
DEV and local TEST now run under macOS LaunchAgents. TEST serves its own API
snapshot and frontend build, independently of root `dist`; automatic recovery
was verified. The [managed runtime guide](environment-consistency.md#managed-local-services)
replaces the older temporary-process startup guidance below.

Hosted disk usage fell from **92%** to **80%**, leaving about **16 GiB** free,
after guarded offsite-verified retention and content-verified off-host image
archives. Disk/backup alerts were clear at verification. Current images, recent
rollback sets, manual holds, live media and database volumes were preserved.

With explicit approval, the dedicated Local TEST Auth0 client gained exact
port-5174 callback/logout/web-origin entries while retaining 5173; the separate
hosted client was unchanged. Fresh sign-in and existing-photo readback passed in
all three environments, including hosted Cloudflare Access. Existing mapped
identities were used; unmapped identities stayed denied. Upload/retry and
reader/offline workflows passed isolated browser tests (**63 passed**, one
source-only check skipped in built mode). This does not claim live uploads to
operational records, invitation delivery or real Turnstile submission.
The physical-phone offline observation/photo/reconnect test was **deferred by
the user**.

Use the [read-only parity command](environment-consistency.md#read-only-parity-verification)
for another audit and the [controlled refresh procedure](environment-consistency.md#controlled-dev-to-test-refresh)
for a reviewed DEV-to-TEST sync. Private evidence is retained under
`db/backups/20261124-runtime-consistency/`,
`db/backups/20261124-parity-managed-3/` and the two
`db/backups/20261124-hosted-*-image-archive/` directories. These local recovery
copies do not establish a new full host/media restore rehearsal.

## November 23, 2026: G-0001 shared-boundary placement verified

User-confirmed placement moved **G-0001** north onto the shared boundary of
**G-1/G-2** (stored gravesite IDs `G-001`/`G-002`), **0.3 feet east along that
boundary from its western junction**. The correction was applied to **DEV,
local TEST and hosted TEST**. Independent verification completed at
**2026-11-24T00:29:51Z** (November 23, **7:29:51 p.m. EST**).

The saved geometry is longitude **-80.07968915608267**, latitude
**40.60137031730726**. Fresh reads measured **0.3 feet** from the western corner
and **zero distance** from the shared boundary in all three environments; their
saved marker, gravesite and link records match. This records the owner's
requested placement, not a new survey measurement.

Validated full database backups and rollback rehearsals preceded the live
updates. Only the marker's geometry, latitude, longitude and update timestamp
changed. Gravesite polygons, existing marker/grave/burial links, all other marker
details and records, and existing audit history were preserved. The transaction
checked **16 protected tables**, retained audit and native constraint checks,
restored the timestamp trigger after applying a common timestamp, and added
**one attributed update audit event per environment**. All three APIs remained
healthy. No application code, schema migration or user/access setting changed.

Private backups, before-state records, guarded SQL and verification evidence are
retained locally under `db/backups/20261123-g0001-boundary-move/` and on the host
under `/srv/nhcemeteries/backups/20261123-g0001-boundary-move/`. The local
`verification.json` summarizes the independent result. Private records and
backup artifacts remain outside Git. See the [hosted correction record](hosted-test.md#november-23-2026-g-0001-shared-boundary-placement)
for recovery scope. Fresh interactive browser validation was outside this check.

## November 23, 2026: stale inspection-photo association resolved

The photo-link exception identified during the data sync below is resolved in
**DEV, local TEST and hosted TEST**. The stale association for marker
**TLC-HS-0573**, photo **IMG_6677.jpeg**, was soft-deleted in each environment at
**2026-11-23T19:47:47.838474Z** (2:47:47 p.m. EST). Verification completed at
**2026-11-23T19:49:02Z** (2:49:02 p.m. EST).

The photo and marker-photo link had already been soft-deleted on November 12
with the reason “Replacing incorrect photo,” but their association with the
October 21, 2026 inspection remained active. Validated database backups and
rollback rehearsals preceded the guarded one-row correction in each database.
Audit triggers stayed enabled; each environment received **one attributed
soft-delete audit event**. Only the association's `deleted_at` and `updated_at`
changed, using the same timestamp across all three environments.

Independent saved-state checks confirmed identical retained association rows,
preserved original details and existing audit history, unchanged photo/link/
inspection history, unchanged other photo contexts and **zero remaining active
photo-link inconsistencies** under the checked media/inspection/face rules.
The original photo file remains present with its SHA-256 unchanged. All three
APIs remain healthy. No application code, schema, users or access configuration
was changed; this was a targeted data correction.

Private backups, rehearsal/apply logs and the final `verification.json` are
retained locally under `db/backups/20261123-stale-photo-context/` and on the
host under `/srv/nhcemeteries/backups/20261123-stale-photo-context/`.
See the [hosted correction record](hosted-test.md#november-23-2026-stale-inspection-photo-association-correction)
for recovery details. This supersedes the sync record's known-photo-issue status
without claiming a broader data-quality audit or new interactive-login check.

## November 23, 2026: DEV data and media synced to both TEST environments

After the code deployment below, DEV was used as the authoritative source for
local and hosted TEST business data and media. Final verification was recorded
at **2026-11-23T19:41:54Z** (2:41:54 p.m. EST). All **22,113 full rows across
78 business tables** now match in all three environments, including UUIDs,
original timestamps, nested JSON, historical/deleted records and exact EWKB
geometry bytes. Final independent read-only snapshots found **zero differing
business tables**; hosted marker JSON numeric formatting was also aligned with
DEV so full-row text hashes match. This was a data operation: code, release
identity and schema version **523** were unchanged. The extension-owned
`spatial_ref_sys` catalog was outside the import; all **8,500** catalog rows
also matched across the three environments.

All **789 media files**, totaling **7,651,886,763 bytes**, match by size and
SHA-256. Local DEV and TEST share the same media directory, so no local file
publication was needed. Hosted TEST received **34 missing originals**
(325,818,358 bytes); its one TEST-only file was moved into protected recovery
storage. All pre-existing hosted file bytes remain in the verified media backup,
and the running API user can read all 789 published files.

Full DEV/local TEST/hosted TEST database dumps were taken and validated before
mutation, together with local media/configuration backups and hosted media and
settings snapshots. Both target syncs passed rollback and committed rehearsals
on isolated restores before live application. The live transactions verified
all **167 native foreign keys**, retained audit triggers, restored temporarily
suspended non-audit trigger states, and checked exact business-row equality.
Fresh verification confirmed DEV data/media stayed unchanged.

Each TEST environment retained these **12 protected tables**: `app_users`,
`app_user_activity`, `app_user_cemetery_access`, `access_requests`,
`field_operations`, `audit_events`, `system_events`, `databasechangelog`,
`databasechangeloglock`, `app_roles`, `audit_retention_policies` and
`system_event_retention_policies`. Accounts, memberships, access settings,
configuration and all existing audit history were preserved. The import
appended **6,818 local TEST** and **423 hosted TEST** audit events. No user or
permission remapping was required: DEV's referenced user IDs already existed
in the targets.

Both TEST APIs are healthy and anonymous cemetery-map requests return **401**.
Hosted HTTPS request-access returns **200**; restricted runtime database reads
confirm **692 active burials, 568 markers and 761 media assets**, matching DEV.
PostgreSQL remains 18.6 everywhere; local DEV/TEST PostGIS/topology remain
**3.6.4**, while hosted TEST remains **3.7.0** with legacy TIGER **3.6.4**.
Platform versions, migration execution metadata and environment-specific
account/operational history are outside business-data equality.

At the sync verification, DEV contained **one active photo context without an active media link**.
The first isolated rehearsal identified it; subsequent checks explicitly
preserved that exact exception and rejected additional ones. Its inspection
and face references are valid. This sync establishes parity with DEV, including
that known issue; it does not establish that every DEV relationship is clean.
The later [targeted correction](#november-23-2026-stale-inspection-photo-association-resolved)
resolved this exception in all three environments.
Fresh interactive sign-in, invitation delivery, real Turnstile submission and
physical offline field validation were outside this operation.

Private recovery and verification evidence is retained locally under
`db/backups/20261123-dev-test-sync/` and on the host under
`/srv/nhcemeteries/backups/20261123-dev-test-sync/`. The local
`sync-verification.json` summarizes the results. These directories include
pre-sync dumps, media/configuration snapshots, rehearsal/apply logs and
before/after comparisons; no private artifacts are committed. Review subsequent
TEST edits and retain each environment's own user/access state when planning
recovery. See the [hosted sync record](hosted-test.md#november-23-2026-dev-authoritative-data-and-media-sync).

## November 23, 2026: local and hosted TEST deployment verified

Both TEST environments now run version **0.3.0** at
**`f4debd575c74e9b96dcb2205e60b514077697566`**
([PR #894](https://github.com/scpeterson/CemeteryMapping/pull/894)), with the
complete changelog through **523-non-interred-inscription-capacity** applied.
This includes scoped policies, Add burial on existing gravesites and the
pre-need/Unknown interment fix. This is a v0.3.0-based main deployment, not
verification of the immutable v0.3.0 tag.

Exact-main [CI passed](https://github.com/scpeterson/CemeteryMapping/actions/runs/45241653400),
including lint, unit/deployment tests, builds, database/Docker checks, all four
browser shards and documentation validation. The separate
[GitHub Pages build/deployment passed](https://github.com/scpeterson/CemeteryMapping/actions/runs/45241652620);
live documentation pages returned HTTP 200 with the updated content.

### Local TEST

Local TEST required migrations **521–523**. A validated custom-format database
backup was restored into an isolated database; apply, rollback of all three,
reapply and Liquibase validation passed. All **85 original public tables**
(excluding Liquibase metadata) matched their pre-migration row counts and
content fingerprints after rehearsal and after the live migration. The isolated
database was removed, and the restricted API grants were refreshed using the
existing runtime credential.

The built TEST frontend is served at **http://127.0.0.1:5174/**, with its API on
**http://127.0.0.1:3003/**, leaving DEV on ports 5173/3001 unchanged. The frontend
returned HTTP 200; proxied API health reported TEST, the exact deployed SHA and
`cemetery_mapping_test` connectivity. Local API start metadata is
**`2026-11-23T19:03:31.397Z`** (2:03:31 p.m. EST); it is not the frontend build
time. Existing local TEST Auth0 settings are used, and anonymous map access
returned 401. All **six burial integration checks** and `npm run build:test`
passed. This was a built frontend served by Vite preview, not a registered
persistent service; a machine restart requires starting it again. A fresh
interactive sign-in at this port was not tested.

Protected local recovery copies are retained under
`db/backups/test-deploy-20261123/`; operational logs and process IDs remain in
the local temporary deployment directory. No backups, credentials, private data
or verification artifacts are committed to this repository.

### Hosted TEST

Hosted TEST advanced from **`f08cc5987ad4dde6b5bd53153c1b2c1acff045e0`** to the
revision above, built **`2026-11-23T19:06:14Z`** (2:06:14 p.m. EST). Migration
**523** was applied separately before the code deployment. Its isolated
backup/restore, apply/rollback/reapply and validation passed, and all **89
original public tables** (excluding Liquibase metadata) matched before/after
both rehearsal and live migration. The isolated database was removed and
restricted API grants refreshed with the existing host credentials.

The standard exact-commit deployment backed up the database, application,
settings and media; verified a candidate API; then switched API/web while
leaving the database and tunnel running. Release-manifest verification passed,
including **215 runtime source files** checked inside the API container. Health
confirmed TEST, version/SHA/build identity and database connectivity. Auth0 and
the restricted runtime role remain active, the API runs as `node` with private
mode-0600 environment files, and its restart count was **zero**. Anonymous
`/api/me` and map requests returned 401. The served frontend matched its release
hash, Nginx validation passed, and the public HTTPS request-access page returned 200. Accounts, media and protected configuration passed preservation checks.

The deployment report's `schemaChanges: false` describes the code cutover only;
it does not negate the separate migration 523 operation. Retained pre-migration
recovery evidence is under the host's protected
`staging/schema523-20261123` directory. Code-cutover recovery material is under
`backups/20261123T190614Z-f4debd575c74-831b2aef`; that database backup already
includes migration 523. Code rollback does not undo the earlier schema change.
See the [hosted deployment record](hosted-test.md#november-23-2026-main-revision-deployment-and-migration-523).

These checks do not establish a fresh interactive hosted login, invitation
email delivery, real Turnstile submission, physical offline field validation,
or STAGE/PRODUCTION deployment. Earlier dated records retain their original
scope; this deployment supersedes the older TEST availability observations.

## November 23, 2026: pre-need and Unknown interment verified in local DEV

Local DEV includes the pre-need creation/editing fix and migration **523**.
The Record status selector allows Pre-need inscription; Interment may remain
Unknown or not applicable before an actual burial. Pre-need and memorial records
are excluded from capacity counts. Recording a second actual interment beside
an existing urn still requires Urn under the two-urn policy.

The running DEV API and Vite server use the updated source, API health reports
DEV with database connectivity, and migration 523 is applied. A rollback-only
rehearsal of an existing pre-need record's change from Urn to Unknown passed all
constraints and preserved the saved record. Disposable database checks verified
creation, later interment, incompatible type rejection and migration
rollback/reapply. This verification does not establish hosted TEST deployment.

## November 20, 2026: scoped-policy deployment verified

Read-only live checks found hosted TEST already running **`f08cc5987ad4dde6b5bd53153c1b2c1acff045e0`**
([PR #882](https://github.com/scpeterson/CemeteryMapping/pull/882)), version
**0.3.0**, built **`2026-11-19T19:17:22Z`** (November 19, 2:17:22 p.m. EST).
Migrations **521/522** are applied. This is a v0.3.0-based main deployment;
it does not establish deployment of the immutable v0.3.0 tag. No deployment,
live migration, live policy save or service restart was performed for this review.

The exact revision's aggregate CI passed. All **1,775** deployed manifest files
matched their recorded SHA-256 hashes. Auth0 and the restricted `cemetery_api`
role are active, anonymous policy/map requests return 401, the API has zero
restarts, and the Liquibase lock is clear. All four policy metadata/history/claim
tables grant runtime SELECT without INSERT/UPDATE/DELETE; the guarded
SECURITY DEFINER change function is executable with its fixed search path.
There is one API container with a process-local preview key; another replica
would require a shared private preview secret as documented in
[Location policies](location-policies.md#deployment-and-preview-secrets).

Retained November 19 evidence records migration apply/rollback/reapply,
84 original table fingerprints preserved through the migration, successful
isolated permission/concurrency checks, live rollback-only previews and conflict
rejection. Its final preservation comparison matched 83 original tables exactly;
only the expected last-active timestamp changed in the activity table. The
756-file media inventory was preserved. These are dated retained results,
distinct from the fresh November 20 checks. Private reports and recovery
materials remain on the host; no settings or cemetery records are published here.

Fresh November 20 rehearsal restored the retained pre-policy backup into a
disposable database, applied 521/522, rolled back both, reapplied both and
validated the changelog. All **84 original table fingerprints matched**. A fresh
live TEST dump was then restored into that isolated database: Liquibase reported
it up to date and **21 policy integration/unit checks passed**, including
inheritance, ancestry, restoration, competing burial writes, guarded previews,
permission forgery, scoped history, stale edits and concurrent saves. The
disposable database was removed. All **90 live table fingerprints** matched
before/after the review; no live database mutations or service restarts occurred.
Private snapshot, logs and report are retained under the host's protected
`staging/policy-review-20261120` directory.

Local lint, **934 server/unit checks**, production TypeScript/build and bundle
budgets passed (adjusted core **695.37 / 702 KiB gzip**). The documentation site
built and changed-document file links passed. The policy browser profile now
excludes the API-dependent `app.spec.ts`, which remains in the main E2E suite;
see [the harness clarification](adr/0219-admin-location-policies.md#rehearsal-harness-clarification--november-20-2026).
All **49 isolated policy/adjacent browser checks passed** with one worker,
including the six policy-editor cases at desktop and phone widths. An earlier
parallel run had a marker scroll-tracking failure that passed both serial runs;
parallel timing remains a test-stability observation, not a proven runtime defect.

Host capacity on November 20 was **81% used, approximately 15 GB available**.
This supersedes the older capacity observation, without claiming a new backup
retention or offsite restore audit. Physical offline field work and the older
fresh-login/invitation/Turnstile verification gaps remain outside this review.

## November 18, 2026: pre-release marker baseline verified on TEST

Before preparing the named release, hosted TEST was verified at
**`5b17c362332850c0ec62615a95be4a31f9fa5a94`**
([PR #878](https://github.com/scpeterson/CemeteryMapping/pull/878)), package
**0.2.5**, build **2026-11-18T21:21:54Z** (4:21:54 p.m. EST), schema **520**.
The merged feature baseline is already deployed, including the enhanced report,
UI/map fixes, stacked graves and marker changes. This supersedes the older
pending-report status; the November 15 record below retains its historical scope.

Blank marker IDs and Primary/Spans saves passed deployed rollback-only checks.
Live signed-in forms confirmed the first-marker Primary default, Section G's
flat-only options and protection of the existing spanning G-0001 marker, and
broader choices in Section C. Existing markers, burials, geometry, links, source
history, accounts and media were preserved. The checks created no permanent
marker or burial, and did not refresh TEST from DEV. Protected backup, rehearsal
and recovery evidence is in the private operations repository; no private records
or backup material is published here. This baseline is not evidence of a named
v0.3.0 deployment; record that exact tag/SHA/build after cutover.

## November 15, 2026: Inspection face controls and source attribution deployed to TEST

At this November 15 verification, hosted TEST was **`60d628543781a7aa574264bd419d43137e3ac329`**
([PR #868](https://github.com/scpeterson/CemeteryMapping/pull/868)), package
**0.2.5**, build **`2026-11-15T18:41:27Z`**. Each inspection face has exclusive
Illegible/Blank controls, with corrected checkbox/label alignment and protection
for legitimate text. Current marker reading identifies its latest source
inspection independently of an older visit selected for review. Source history
remains separate and preserved. The earlier November 15 `018adb8` release
([PR #867](https://github.com/scpeterson/CemeteryMapping/pull/867)) added the
corresponding stored marker-face controls.

The release passed exact-commit CI and backup/candidate/cutover checks. The existing
system-admin TEST session verified layout, flags, text protection, attribution
and history in an unsaved draft, which was discarded. Six isolated desktop/phone
browser regressions and 14 deployed rollback-only database round trips passed.
No live inspection save or new account/permission changes were made. In the final
84-table comparison, only normal authenticated activity changed; business data
and source history matched. See the [deployment scope](hosted-test.md#november-15-2026-inspection-face-controls-and-source-attribution).

Schema is through **migration file 518**; PostgreSQL **18.6**, PostGIS/topology
**3.7.0** and legacy TIGER **3.6.4** remain in place. This code release did not
restart the database or apply a migration. The production core budget is now
**702 KiB**, explicitly allowing bounded application growth for this feature
([ADR 0213](adr/0213-inspection-face-status-and-reading-source.md)); this is not
a third-party exemption. Earlier disk/backup observations retain their dates
and are not new capacity audits. No STAGE/PRODUCTION deployment is claimed.

At this November 15 deployment, the unreadable-inscription report searched text
rather than structured Illegible status. Empty flagged faces did not themselves
match. The pending enhanced report above addresses that coverage in source,
without changing this dated deployment record.

## November 14, 2026: Assignment, PostGIS and grave feature lookups deployed to TEST

The separate completed releases assigned C-0384 to C-88 without changing its
geometry/marker (`cc38a6c`, [PR #865](https://github.com/scpeterson/CemeteryMapping/pull/865)),
upgraded PostGIS/topology to 3.7.0 while retaining legacy TIGER compatibility
(`81c8a07`, [PR #848](https://github.com/scpeterson/CemeteryMapping/pull/848)), and
added system-admin management of shared grave feature lookups (`abe04ce`,
[PR #866](https://github.com/scpeterson/CemeteryMapping/pull/866)). These supersede
the November 12 application/database versions below. See the [sanitized release
summary](hosted-test.html#november-14-2026-assignment-postgis-and-lookup-releases)
for verification limits; private recovery evidence remains in operations records.

## November 12, 2026: Security, dependency and MapLibre updates deployed to TEST

TEST is healthy on **`3763e2f062d88de9beb135c5023fe73f09b21d06`**, built
**`2026-11-12T16:22:52Z`**, with Node 24.22.3, patched request-parser dependencies,
nginx 1.30.6, cloudflared 2026.11.0 and MapLibre 6.18.0. The deployed production
npm audit reports zero known vulnerabilities. Liquibase stays at 4.33.0 and
TypeScript at 6.0.3. No database or media changes occurred.

All 84 application tables, schema metadata and 756 media-file hashes were
preserved. Runtime/manifest, public HTTPS, anonymous access denial and deployed-map
browser checks passed; fresh interactive login was not exercised. MapLibre growth
is reported as allowed. The hosted adjusted core has a small 0.13 KiB budget
overage (previously 0.10 KiB), and host disk usage remains high at 97% after
reclaiming build cache. See the [deployment record](hosted-test.md#november-12-2026-security-dependency-and-maplibre-release)
for scope, recovery files and follow-ups. Production is unchanged.

## November 11, 2026: What's new deployed to TEST

TEST is healthy on the exact merged main revision
**`87833b366068968920468c2d643c5ad6b51fa0fd`**, built
**`2026-11-12T01:29:22Z`**. This is a **v0.2.5-based main build**, not a new tag;
the existing v0.2.5 release tag remains unchanged. The version badge opens
installed-release notes for all roles and retains its original hover details.
See the [deployment record](hosted-test.md#november-11-2026-whats-new-test-deployment).

Exact-commit CI, candidate/hosted health, manifest checks and deployed-asset browser
fixtures passed. All 30,294 business rows, nine protected tables, identities,
schema metadata, settings and 756 physical media files were preserved; all 755
canonical originals matched SHA-256 hashes. Browser fixtures verified click,
hover, keyboard/focus and 320-pixel layout without sending writes; they did not
exercise fresh live authentication.

The original 701 KiB production budget remains unchanged and passed. A separate
configured TEST measurement was **99 gzip bytes over** that core threshold;
TEST-specific bundle sizing remains a follow-up. The retained media recovery
archive leaves about **3 GB free (97% disk use)**, requiring capacity/retention
follow-up. Historical evidence and pending live login/image-download/invitation/
replay/offline/Turnstile verification gaps remain intact. Publishing these two
documents to TEST changes documentation only.

## November 11, 2026: DEV API and frontend running v0.2.5

DEV's checkout was current, but its long-running API still reported v0.2.4.
The existing DEV services were restarted from main; API health and served frontend
version definitions both verified **v0.2.5**, revision **`9b9db34d5565`**, with
build/start metadata **`2026-11-11T21:34:56.217962Z`**. API verification passed
at **4:35:13 PM EST**. See the [DEV runtime update record](hosted-test.md#november-11-2026-dev-v025-runtime-update).

All 30,294 business rows, nine protected tables, user identities and schema were
unchanged. Nine DEV configuration/environment file hashes and existing launch
settings were preserved apart from intended version metadata. No migration,
dependency upgrade or source change was needed. TEST's application remained on
its existing v0.2.5 release. Historical records and pending live verification gaps
remain intact; publishing this record to TEST changes documentation only.

## November 11, 2026: deployed TEST documentation aligned with DEV

The deployed runbook and release-status copies were synchronized with DEV and
verified at **4:23:17 PM EST**. The [documentation sync record](hosted-test.md#november-11-2026-deployed-documentation-sync)
details the original-file backups, hashes and preservation checks. All 1,666
tracked non-environment files then matched DEV; the 1,664 non-target files,
202 running API files, 30,294 business rows, nine protected tables and eight
configuration files were unchanged.

TEST remains healthy on v0.2.5 at `d595d1c3c404ef1934e5b56d7e03362817f3b086`.
This is a documentation-only publication. Historical records and pending live
login/image-download/invitation/replay/offline/Turnstile gaps remain intact.

## November 11, 2026: complete business-data parity with DEV

TEST's **30,294 rows across all 76 business/reference tables** now match DEV
exactly, including UUIDs, timestamps, nested content and deleted history.
Independent read-only verification completed at **3:44:53 PM EST**. See the
[complete reconciliation record](hosted-test.md#november-11-2026-complete-dev-authoritative-business-data-reconciliation)
for scope, canonical ID changes, safeguards and private recovery evidence.

Twenty-four tables required changes: 2,683 creates, 1,988 shared-row updates and
2,464 TEST-only row removals. This includes ownership, burial, monument, grave/lot,
place, feature, NHG and historical inspection/photo data. Earlier TEST-local keys
were replaced with DEV's canonical business identities; old TEST audit payloads
remain intact. The nine protected authentication/operational/audit/migration tables
and eight host configuration files were preserved. All 41,230 existing audit
events remained unchanged, with 7,135 new import events appended.

A validated full backup and rollback rehearsal preceded commit. Audit triggers
and native constraints remained enabled; temporary non-audit trigger suspension
was transaction-local and all original trigger/schema state was restored. Exact
full-row comparison, 158 foreign-key checks, deployed repository reads and report
role/cemetery checks passed. DEV's business data and files were unchanged.

All 755 DEV original media files now match TEST by hash; only two missing files
(23,996,555 bytes) needed copying. All 754 pre-existing TEST files were preserved.
Ownership counts now match (57 active events, 70 parties, 147 rights), as do all
other business tables. The unreadable-inscription report remains at 51 monuments.

All 1,401 compared deployed source files match DEV. TEST remains **v0.2.5** at
`d595d1c3c404ef1934e5b56d7e03362817f3b086`, healthy with anonymous media denied (401).
Historical records and pending live login/image-download/invitation/replay/offline/
Turnstile verification gaps remain recorded.

## November 11, 2026: remaining inspections and photos reconciled; report returns 51

DEV-authoritative reconciliation is complete across all active monuments:
**566 latest inspections and 729 active photo associations** now match in DEV and
TEST after local identity normalization. See the
[remaining reconciliation record](hosted-test.md#november-11-2026-remaining-inspection-and-photo-reconciliation)
for scope, verification and protected recovery evidence.

Updated 31 existing latest inspections; added G-0001, its link to the existing
G-001 gravesite and its October 23 inspection. The automatically generated
baseline remains deleted to match DEV. Copied 22 original JPEGs (251,363,126 bytes)
and their media/link/context records, corrected five face assignments and copied
327 Primary flags. TLC-HS-0506's byte-identical TEST photo was retained under its
existing ID. Existing IDs/history, all 732 pre-existing files and unrelated records
across 83 public tables were preserved; DEV was unchanged.

A validated full backup and rollback rehearsal preceded the audited transaction.
Post-commit checks at **10:00:41 AM EST** and independent inventories found zero
substantive latest-inspection, active association or compared link-field
differences. API-user file hashes and deployed repository checks passed. The
unreadable-inscription report now returns the same **51 monuments** in both
environments, with independent SQL and role/cemetery checks passing.

TEST remains **v0.2.5** at `d595d1c3c404ef1934e5b56d7e03362817f3b086`; origin health
was healthy and anonymous media access remained denied (401). No code, schema,
configuration or protection changed. Earlier report counts/findings and pending
live login/image-download/invitation/replay/offline/Turnstile gaps remain recorded.

## November 11, 2026: 27 active inspection photos reconciled to TEST

TEST now has the **27 active inspection-photo associations** from DEV for
**25 of the 26 reconciled monuments**, verified read-only at **9:36:26 AM EST**.
See the [photo reconciliation record](hosted-test.md#november-11-2026-active-inspection-photo-reconciliation)
for scope, checks and protected recovery paths.

Imported 27 original JPEGs (318,970,966 bytes), 27 media records, 27 monument links
and 27 contexts mapped to TEST's local inspection/Front/Top face IDs. Primary
flags and display order match DEV. The deleted DEV association was excluded;
TLC-HS-0568 had no active photo association and remained unchanged.

Fresh comparison found **zero active association differences**. All source/target
file hashes match; the API runtime user can read all 27 files, and the deployed
photo-context and monument-detail repositories return all 27 associations/photos.
All 705 existing TEST files retained their hashes/ownership/permissions; unrelated
records across 83 public tables, inspection content, NHG data and accounts were
preserved. DEV was unchanged. A validated full backup and targeted import/file
manifests were retained, and 81 audited creates were verified.

The unreadable-inscription report remains at **48 monuments**, matching independent
SQL, with power-user/reader/cemetery policy checks passing. Anonymous media access
still returns 401; fresh authenticated live-browser login/download was not exercised.
TEST remains v0.2.5 with no code, schema, configuration or protection change.
Historical records and pending live login/invitation/replay/offline/Turnstile
verification gaps remain intact.

## November 11, 2026: latest inspections reconciled; report returns 48 monuments

TEST's **26 latest-inspection differences** were reconciled using DEV as
authoritative. Post-commit read-only verification passed at **8:55:39 AM EST**.
The [reconciliation record](hosted-test.md#november-11-2026-dev-authoritative-latest-inspection-reconciliation)
details the changes, preserved local identities and protected recovery material.

The October 21, 2026 observation dates, differing conditions/notes, inscriptions
and face content now match DEV. TEST inspection and existing Front-face IDs were
retained, and TLC-HS-0515 gained its Top face with a local UUID. All target
observations are marked manually edited to preserve the authoritative content.
Exactly 26 audited updates were verified. Unrelated records across 83 public
tables, older inspections, other manual edits, root monument records/faces,
NHG decisions and all existing photo associations were preserved. DEV was unchanged.
DEV's inspection photo links were not transferred; this is not photo parity.

Fresh read-only report comparisons now return **the same 48 monument IDs in DEV
and TEST**, including all 26 reconciled monuments. TEST's independent latest-
inspection SQL and power-user/reader/cemetery-scope policy checks passed. Rerun
**Reports → Data maintenance → Unreadable monument inscriptions** to refresh.
The earlier v0.2.5 deployment's 22-result report remains historical evidence.

No deployment/version/configuration/schema/protection change was made; TEST stays
on immutable v0.2.5. Fresh authenticated live login, invitation delivery, token
replay, offline synchronization and a real Turnstile submission remain pending.

## November 10, 2026: v0.2.5 adds the unreadable-inscription report

TEST runs immutable tag **v0.2.5** at
`d595d1c3c404ef1934e5b56d7e03362817f3b086`, built at 5:09:55 PM EST and verified
healthy at 5:12:19 PM EST. See the
[deployment record](hosted-test.md#november-10-2026-unreadable-inscription-report-release)
for exact-tag commands, CI, role/result verification, preservation and recovery.

Refresh TEST, then open **Reports → Data maintenance → Unreadable monument
inscriptions**. Deployed read-only policy checks confirmed power users can list/
run it, readers cannot, higher-role catalog access works and cemetery/mixed-role/
no-assignment restrictions hold. Results were **22 distinct monuments**, matching
an independent latest-inspection PostgreSQL query. Each row has inspection and
monument navigation metadata. These checks and release browser regressions do
not constitute a fresh authenticated live Access/Auth0 login.

DEV returns 48 matches. Read-only comparison explains the difference: 26 monuments
have different latest 2026 inspection text/face data; all exist in both environments,
with no TEST-only matches. This is separate from the reconciled NHG source records.
Those inspection differences were left unchanged to preserve TEST data and remain
for a separately authorized review/reconciliation.

Release PR and exact-main CI passed without rerun. Frontend/API metadata agrees
on TEST, 0.2.5, full SHA and build time, including public browser evaluation.
All 200 runtime hashes, 44 field URLs and 83 unchanged table fingerprints passed,
along with account/media/settings/protection preservation, restricted-role reads,
zero API restarts, invalid-token rejection without records and burst/cooldown.
Schema remains 518 changesets through file 516; no migration, database tag, data
repair/refresh/restore or configuration reset ran. Existing NHG reconciliations
were preserved.

Fresh live login, invitation delivery, token replay, disconnected offline
synchronization and a fresh real Turnstile submission remain pending. Earlier
dated records retain their scope; this does not establish STAGE/PROD deployment.

## November 10, 2026: v0.2.4 puts E-0567 first in main suggestions

TEST now runs immutable tag **v0.2.4** at
`880650634483dc6709e67c9dd6bd8b746fe989a0`, built at 11:57:25 AM EST and
verified healthy at 12:00:18 PM EST. See the
[v0.2.4 deployment record](hosted-test.md#november-10-2026-nhg-suggestion-priority-release)
for exact-tag commands, CI evidence, preservation results and recovery paths.

The deployed Readings repository returns **E-0567 at position 1 in Possible
existing matches** for page 230's final **UNKNOWN (6E, 3, s)** reading in the
latest default batch. Exact location is true; E-0567 and marker TLC-HS-0567 both
have empty evidence and zero saved decisions. Refresh TEST and filter Admin >
Readings to page 230; E-0567 no longer requires expanding the extra suggestions.
Verification used deployed code and a restricted database-enforced read-only
connection, with no confirmation or fresh authenticated UI login. Automated
regressions retain existing candidates, ordering and completed/pending review state.

Release PR and exact-main CI passed. The earlier PR run was superseded after
reopening delayed checks; no code correction was needed. Frontend/API identity
matches on TEST, 0.2.4, full SHA and build time, including fresh public browser
metadata evaluation. Checks passed for 198 runtime hashes, 44 field URLs, 83
unchanged table fingerprints, preserved accounts/media/settings/protections,
restricted-role reads, zero restarts, invalid-token rejection without records
and edge burst/cooldown. Schema remains 518 changesets through file 516. No
migration, database tag, repair, refresh or configuration reset ran.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline synchronization and a fresh real Turnstile submission remain pending.
Prior dated evidence is retained; this does not establish STAGE/PROD deployment.

## November 10, 2026: v0.2.3 suggests E-0567 from its NHG location

TEST now runs immutable tag **v0.2.3** at
`7f0d31d92bc8da9901b3104caef55846ff0cea7e`, built at 11:01:38 AM EST and
verified healthy at 11:04:28 AM EST. The
[v0.2.3 deployment record](hosted-test.md#november-10-2026-nhg-location-matcher-release)
contains exact-tag commands, CI evidence, preservation checks and recovery paths.

The deployed Readings repository returns **E-0567** and marker **TLC-HS-0567**
for page 230's final **UNKNOWN (6E, 3, s)** reading, in the latest default import
batch under **Show more possible matches**. Both remain unconfirmed, with empty
evidence and zero saved decisions. Refresh TEST, filter Admin > Readings to page
230 and expand the extra suggestions on that reading. This was verified through
deployed repository code with a restricted, database-enforced read-only connection;
no link or data correction was submitted and no fresh authenticated UI login ran.

Release PR and exact-main CI passed without rerun. Frontend/API metadata agrees
on TEST, 0.2.3, full SHA and build time, including fresh public browser evaluation.
All 198 runtime hashes, 44 field URLs and 83 unchanged table fingerprints passed,
along with account/media/settings preservation, restricted-role reads, zero API
restarts, invalid-token rejection without stored records and edge burst/cooldown.
Schema remains 518 changesets through file 516; no migration, database tag, data
refresh, repair or configuration reset was performed. Existing match paths and
authentication/edge/origin protections are preserved.

Fresh live Access/Auth0 login, invitation delivery, token replay, disconnected
offline synchronization and a fresh real Turnstile submission remain pending.
Historical verification scope is retained; this does not establish STAGE/PROD
deployments.

## November 10, 2026: v0.2.2 moves release identity into the header

TEST now runs immutable tag **v0.2.2** at
`4f3f0c2827750dc24621e4cff877c83c1d7aa199`, built at 10:08:18 AM EST and verified
healthy at 10:10:56 AM EST. Environment/version information is beside **Cemetery
Map**, outside the map, and remains visible in phone Search/Details. See the
[v0.2.2 deployment record](hosted-test.md#november-10-2026-header-placement-release)
for exact-tag commands, validation and protected recovery paths.

Full release PR and exact-main CI passed without rerun. Runtime frontend/API
metadata agrees on TEST, 0.2.2, full SHA and build time. Post-deployment checks
verified 198 runtime hashes, 44 field URLs, unchanged counts/fingerprints across
83 tables, existing configuration/accounts/media/protections, restricted-role
reads, zero API restarts, invalid-token rejection without stored records, and
edge burst blocking/cooldown. Schema remains 518 changesets through file 516;
no migration, database tag, data refresh or configuration change was performed.

The header placement is covered by automated browser regressions; the deployed
public metadata was separately evaluated in a fresh browser without submitting
a form. Fresh authenticated live login, invitation delivery, token replay,
disconnected offline synchronization and a fresh real Turnstile submission remain
pending. Previous release records retain their original scope. Refresh TEST to
load the new header layout; this does not establish STAGE/PROD deployments.

## November 10, 2026: v0.2.1 fixes TEST label and shows versions

TEST now runs immutable tag **v0.2.1** at
`4aaf0504a40a708a2359c0d6c69a1757bd27fb64`, built at 9:27:15 AM EST and verified
healthy at 9:29:41 AM EST. The [patch deployment record](hosted-test.md#november-10-2026-environment-label-and-version-badge-fix)
contains source/CI evidence, exact-tag command, preservation checks and recovery paths.

The frontend now resolves TEST from the selected build mode when environment files
are removed. Existing explicit overrides and hosted configuration are unchanged.
The map badge shows the environment and version in DEV/TEST/STAGE/PROD, stacking
them on phones; its tooltip retains SHA/build/API details. A fresh browser
evaluation of the deployed public metadata confirms TEST, version 0.2.1 and the
same full SHA/build time as the API. This closes the inherited label discrepancy
recorded for v0.2.0 without moving that tag.

Full PR and exact-main CI passed. Post-deployment checks verified 198 runtime
hashes, 44 field URLs, unchanged fingerprints across 83 tables, preserved settings,
accounts/media/protections, restricted-role reads, zero API restarts, invalid-token
rejection without stored records, and edge burst blocking/cooldown. Schema remains
518 changesets through migration file 516; no database or configuration changes ran.

Fresh authenticated login, real invitation delivery, live token replay,
disconnected offline reload/save/reconnect synchronization and a fresh real
Turnstile submission remain pending. The public metadata probe did not submit a
form or exercise a new login; STAGE/PROD label builds are not live deployments.

## November 10, 2026: v0.2.0 deployed to hosted TEST

The exact published tag **`v0.2.0`**, commit
`ed2266812b9bd852134c31c7c56a2a8cff3d57a1`, is deployed to TEST. Build time is
`2026-11-10T13:51:40Z` (8:51:40 AM EST); post-cutover health was verified at
8:54:50 AM EST. The [November 10 runbook record](hosted-test.md#november-10-2026-versioned-test-deployment)
contains the command, retained reports and recovery paths.

Exact-revision CI, candidate checks, 196 runtime hashes, 44 field URLs,
restricted-role reads across three cemeteries, 83 unchanged table fingerprints,
account/media/settings preservation, public/private routing and zero API restarts
passed. Schema remains at 518 applied changesets through file 516; no migration,
data refresh, database release tag or configuration reset ran. Missing/forged
Turnstile tokens created no records, and existing edge burst blocking/cooldown
remained effective.

Frontend/API **version, SHA and build time match**. The frontend still labels the
environment **DEV**, as did the retained previous build; API environment is TEST.
Hosted frontend settings omit `VITE_APP_ENV`, and the sanitized release build
does not load the tracked `.env.test` label. This pre-existing discrepancy remains
open for a separate reviewed fix; existing configuration was preserved.

Source follow-up: the frontend now derives a missing label from its Vite mode and
shows the version directly in the map badge in every environment. Explicit label
overrides and hosted protection settings are preserved. This source fix is not
part of the immutable v0.2.0 tag; the recorded live discrepancy remains until a
subsequent versioned release is deployed. See the
[frontend identity guide](frontend-development.md#environment-and-version-identity).

Fresh interactive login, invitation delivery, live token replay, disconnected
offline reload/save/reconnect synchronization, and a fresh real Turnstile-backed
submission were not verified by this deployment. Prior evidence remains dated;
this release does not establish STAGE/PROD availability or close pending gaps.

## November 9, 2026: 0.2.0 source release baseline

Version **0.2.0** establishes the first named source release; publication and
deployment are separate actions. See the [0.2.0 release notes](https://github.com/scpeterson/CemeteryMapping/blob/main/CHANGELOG.md)
and [current versioning policy](adr/0016-versioned-releases.md#november-9-2026-current-release-policy).
No deployment of 0.2.0 is established by its release-preparation PR or Git tag.

At release preparation, the latest recorded hosted TEST code was `0b6d9c9`, package **0.1.0**, built
November 9 at 12:05:48 PM EST. The [November 9 deployment record](hosted-test.md#november-9-2026-refactoring-and-draft-recovery-release)
documents preserved data/settings, schema through 516, 196 runtime hashes,
44 field URLs and zero API restarts. The later Cloudflare burst rule was a
separate edge configuration change, not a new application deployment.

Fresh hosted login after the dependency updates, real invitation delivery, live
Turnstile replay rejection, and disconnected offline reload/save/reconnect
synchronization remain pending. Dated sections below preserve earlier evidence
and its original scope; they do not close those gaps or establish STAGE/PROD.

## November 7, 2026: hosted TEST dependency release

The latest recorded hosted TEST deployment is
`3c5609f685d30a0c3104dd91eab27bc827b4f2e2`, built November 7 at 9:55:41 AM EST.
It includes PRs #802–#806: concurrently 10.0.6, Lucide React 1.67.0, Node types
26.6.6, JWT middleware 1.11.0 and Auth0 React 2.30.0. TypeScript stays at 6.0.3.
PR #806 also consolidates three shared chunks; local production-build core
JavaScript decreased from 700.28 to 699.46 KiB gzip under the unchanged 700 KiB
budget. See the [detailed November 7 TEST record](hosted-test.md#november-7-2026-dependency-and-bundle-release).

Exact-revision main CI and the normal backup/candidate/cutover release checks
passed. No migrations were required (schema remains through 516). Health,
196 runtime file hashes, HTTPS, anonymous API denial, zero API restarts,
account/media preservation, release-lockfile dependency versions, installed JWT
middleware and all 43 field-shell/manifest asset URLs passed verification.
Recovery paths and retained reports are in the detailed record.

**Offline reload remains pending:** real network-disconnected reload, a device
save while offline, and authenticated synchronization after reconnection. Fresh
interactive login and synchronization were not repeated after the November 7
Auth0/JWT updates. The November 6 connected reload/synchronization and automated
CI offline tests do not close this gap. Resume using the
[pending offline test steps](hosted-test.md#pending-hosted-offline-reload-test).

The dated DEV and earlier TEST records below retain their original verification
scope. This deployment does not establish STAGE or PROD availability.

## November 6, 2026: DEV

DEV was deployed at `9aec56d2b4bde06dde2491d530e78b30b12b32a6`.
The API health response identified this revision and the DEV database after the
dependency installation, DEV build and service restart. This is a dated deployment
record; later source merges do not automatically update running services.

| Change                                    | Merged PR                                                      | DEV availability                                           |
| ----------------------------------------- | -------------------------------------------------------------- | ---------------------------------------------------------- |
| Cemetery member administration            | [#789](https://github.com/scpeterson/CemeteryMapping/pull/789) | Administration → Members                                   |
| Concurrent edit protection                | [#790](https://github.com/scpeterson/CemeteryMapping/pull/790) | Version checks and explicit conflict reload                |
| Encrypted field collection                | [#791](https://github.com/scpeterson/CemeteryMapping/pull/791) | Field workspace; offline shell requires a built deployment |
| Cemetery onboarding and reviewed imports  | [#792](https://github.com/scpeterson/CemeteryMapping/pull/792) | Administration → Onboarding                                |
| Deleted-record recovery and person merges | [#793](https://github.com/scpeterson/CemeteryMapping/pull/793) | Administration → Recovery                                  |
| CSV and GeoJSON extracts                  | [#794](https://github.com/scpeterson/CemeteryMapping/pull/794) | Export                                                     |
| Assigned maintenance work and reminders   | [#795](https://github.com/scpeterson/CemeteryMapping/pull/795) | Tasks                                                      |

The feature release first reached DEV at `96dc8675c43bb99684f35c1e4a7b928fc519ada8`.
Migrations 513–516 were applied after a database/media backup, restricted API grants
were refreshed, and API/web services were restarted. PostgreSQL 18.6/PostGIS 3.6.4
remained in place. The later dependency-only release required no new migrations.

| Installed dependency | Version | PR                                                             |
| -------------------- | ------- | -------------------------------------------------------------- |
| Vite                 | 8.3.5   | [#796](https://github.com/scpeterson/CemeteryMapping/pull/796) |
| MapLibre GL          | 6.16.0  | [#797](https://github.com/scpeterson/CemeteryMapping/pull/797) |
| Lucide React         | 1.66.0  | [#798](https://github.com/scpeterson/CemeteryMapping/pull/798) |
| ESLint               | 10.14.0 | [#799](https://github.com/scpeterson/CemeteryMapping/pull/799) |

TypeScript remains 6.0.3. PR #273 was subsequently closed without merging, and
PR #801 ignores TypeScript 7.x Dependabot updates. See
[ADR 0204](adr/0204-maplibre-runtime-budget.md) for measured map runtime growth
and its bounded allowance; application chunk limits remain unchanged.

## Verification and limits

Each merged feature/dependency PR passed its final CI checks. Feature validation
included 310 fresh-database regressions; final dependency validation passed 854
server/unit checks. Live DEV read checks passed for members, imports, recovery,
merge search, field markers, task queues/reminders, CSV/GeoJSON exports and
protected media. Browser checks loaded the field workspace and the existing
sign-in screens for protected pages without application errors.

These deployment smoke checks did not perform a fresh interactive identity login
or write to real cemetery records. DEV's Vite server supports encrypted drafts
but does not provide the built offline shell. The observed DEV API used disabled local authentication; the frontend still
showed its sign-in screen. Personal task assignment/reminder checks require a
registered account and API authentication; a disabled-auth local session uses
the cemetery queue. A frontend login screen alone does not establish
API token validation. See [API security](https://github.com/scpeterson/CemeteryMapping#api-security)
and the [field workflow](operator-workflows.md#offline-field-collection).

## Promotion to TEST

Hosted TEST promotion completed on November 6, 2026 at
`8c01749e00129a88dcaa08bf9bedb518c5b22e6e`, including feature PRs #789–#795,
dependency PRs #796–#799, the plot-marker quality fix (#807), and the offline asset
manifest correction (#808). TypeScript remains 6.0.3; #801 suppresses TypeScript
7.x Dependabot updates. See the [detailed TEST deployment record](hosted-test.md#november-6-2026-hosted-test-release)
for the exact release metadata, preservation results and protected recovery paths.

Migrations 513–516 passed on an isolated hosted database copy before live
application. Existing-column fingerprints across all 79 existing application
tables were preserved, media was preserved, runtime grants were refreshed, and
no pending migrations remained. No DEV data refresh or demo reset was performed.
The final revision passed main CI and the normal candidate/backup/cutover release
procedure. Health, runtime/source integrity, HTTPS, anonymous API denial, account
and media preservation, and restricted-role read checks passed. All 46 checked
field-shell/manifest asset URLs were available after the manifest correction.

Fresh user-assisted Cloudflare Access/application login and field account
verification passed. Offline preparation completed; a downloaded marker and an
unchanged-value queued save survived a **connected** reload and encrypted
workspace unlock. Reauthentication and synchronization succeeded with zero
pending actions. No photo upload was included.

**Pending:** real network-disconnected reload, device save while offline, and
synchronization after reconnection. The user deferred this check because Wi-Fi
could not be disconnected. The prepared Trinity workspace remains in the browser
profile for later testing. Follow the [pending offline test steps](hosted-test.md#pending-hosted-offline-reload-test);
do not mark this check complete based on connected reload or CI simulation.

Interactive mixed-role authorization, conflict recovery, reviewed import approval,
person-merge/recovery mutations, photo synchronization and assigned reminder
behavior remain outside this live smoke verification. This promotion establishes
hosted TEST availability, not local TEST, STAGE or PROD deployment. Use the
[release workflow](operator-workflows.md#environment-promotion-workflow) for later
promotions.
