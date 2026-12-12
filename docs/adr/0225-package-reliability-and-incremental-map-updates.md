---
---

# ADR 0225: Package reliability and incremental map updates

- Status: Implemented; deployed to hosted TEST on December 7, 2026
- Date: December 7, 2026
- Deployment evidence: [Hosted TEST release and signed-in verification](../hosted-test.md#december-7-2026-6c17e50-test-deployment-and-signed-in-verification)

## Dependency decisions

Upgrade Auth0 React to 2.31.0, MapLibre GL to pinned 6.21.0, ESLint to 10.16.0,
and Playwright to 1.65.2. Align `@types/node` with the Node 24 runtime (locked
24.19.4). Refresh the scoped minimatch overrides to 11.0.10 and the transitive
cross-spawn lock entry to 7.1.2. Retain the TypeScript 6 and Liquibase holds.

Retain ExcelJS 4.4.0 and both importers under ADR 0210, but classify ExcelJS as a
development/operator dependency. The API Dockerfile installs with `--omit=dev`
and does not ship the import scripts; neither the API nor frontend imports ExcelJS.
Operator workstations must install development dependencies (`npm ci --include=dev`)
before running XLSX imports. This changes packaging, not spreadsheet interpretation.

The December 7 npm production-only audit reports zero vulnerabilities. The full
audit retains six moderate package findings in the ExcelJS/archiver/glob/rimraf
chain. These are not six independent root causes. Do not force npm's suggested
ExcelJS downgrade or replace old transitive majors without importer compatibility
validation. Continue reevaluation under ADR 0210.

## December 12 maintenance refresh

The [compatible package refresh](../hosted-test.md#december-12-2026-compatible-package-refresh)
supersedes the initial package versions above: MapLibre 6.22.0, Playwright 1.66.0,
ESLint 10.17.0 and Node types 24.19.5, alongside Lucide React 1.91.0.
TypeScript stays at 6.0.3 because the current typescript-eslint peer range excludes
TypeScript 7. The ExcelJS overrides and importer behavior remain unchanged; the
current full npm audit has zero vulnerabilities, superseding the initial audit
findings above. Deployment is separate from this source maintenance.

## Connection and Safari behavior

Use Auth0's stable `network_error` and `timeout` codes to present retry/connection
guidance with API status 0. Explicit authentication failures still request sign-in
with status 401. Unknown token failures show neutral retry/support guidance.
Cancellation propagates unchanged. No automatic retries or replay of writes are
introduced, and token failure prevents the API request from being sent. Match
codes without eagerly importing the authentication SDK into the shared API client.

Safari does not focus clicked buttons like Chromium. Explicitly focus header
button actions before opening dialogs, and let Escape from a dialog reach the
native dialog cancellation handler rather than closing the mobile header menu.
Dialog focus restoration is verified in desktop WebKit and the iPhone profile.

## Map updates and measurement

Use serialized snapshots and stable feature IDs to detect changes to grave, lot,
and marker sources. Queue updates separately for each actual source instance.
Sparse edits use `updateData`; identical refreshes do no worker work. Initial
loads, duplicate/missing IDs and broad replacements use `setData`. An incremental
failure falls back to a full replacement; failed replacements invalidate the
snapshot so a later request can recover. Source recreation gets a fresh snapshot.

Send explicit removed property names and the next property values. A rendering
regression exposed lost worker properties/IDs with `removeAllProperties`; avoid
that operation. Tests inspect rendered selection and status as well as source
contents, geometry changes, membership changes, sequencing and failure recovery.

`npm run benchmark:map` compares full and incremental worker updates using
synthetic polygon collections, one changed status and seven measured samples per
mode after warm-up. A local Chromium run on macOS with Node 24.22.3 measured:

| Graves | Full replacement median | Complete application updater median |
| --- | --- | --- |
| 1,000 | 3.9 ms | 2.4 ms |
| 5,000 | 20.5 ms | 12.7 ms |

The application measurement includes snapshot creation and comparison. These are
local worker-update measurements in the Vite fixture, not production frame times,
Core Web Vitals or a guarantee of equivalent savings on field devices. Timing is
reported as a benchmark attachment, never enforced as a flaky CI threshold.
No DevTools trace tooling was available for an interaction trace.

## Validation and rollout

`npm run test:webkit` uses actual WebKit with desktop Safari and iPhone device
profiles, isolated fixture APIs and its own local port. CI runs it as a required
job alongside Chromium, database, unit, build and documentation checks. The
fixtures reveal mobile Search before selecting a record, wait for canvas resize,
and choose points outside real overlays; they do not disable touch or substitute
Chromium for WebKit.

Verify production dependency audit, importer/server tests, release-tool tests,
lint, production bundle budgets, rendered map/ownership regressions and the WebKit
suite before release. Keep existing bundle budgets. No database migrations or
persistent record changes are included. Deploy through the standard selected-ref
TEST process after merged-commit CI passes; implementation alone does not deploy.
Recover by reverting the application/package changes and rebuilding, preserving
normal deployment backups and existing data/media.

Local validation passed: 956 server/script tests, 31 Chromium regressions (the
retired Control scenario remains skipped), 45 WebKit/iPhone checks, deployment
tool tests, lint, reproducible production build/bundle checks, documentation
build/link validation, and a clean production-only native Sharp smoke check.

Linux WebKit CI exposed a short-phone search layout where filters exhausted the
panel height and the nested results list collapsed to zero pixels. Mobile Search
now scrolls the complete panel with an intrinsic-height results list. A 390 × 568
regression verifies that results remain selectable after scrolling past filters.
Snapshots retain only serialized feature values, avoiding redundant feature
references while preserving the existing production bundle budget.

## December 7 verification follow-up

The [non-phone verification record](../release-status.md#december-7-2026-non-phone-verification-completed)
adds a desktop Chrome performance trace and repeated synthetic timing results,
plus browser token/API failure injection, built-shell offline/photo recovery and
live read-only network recovery. The earlier missing trace is now supplied for
that desktop fixture scope; physical-phone timing and offline/reconnect remain
outside these results.
