---
---

# ADR 0226: Fix ExcelJS archive dependencies while preserving XLSX importers

- Status: Implemented; deployed to DEV, local TEST and hosted TEST on December 7, 2026
- Date: December 7, 2026
- Deployment evidence: [Release, synchronization and signed-in verification](../release-status.md#december-7-2026-all-three-environments-synchronized-at-942655f)
- Related: [ADR 0210](0210-retain-exceljs-pending-reevaluation.md), [ADR 0225](0225-package-reliability-and-incremental-map-updates.md)

## Decision

Retain ExcelJS **4.4.0** as a development/operator dependency and keep both XLSX
import commands, worksheet selection, cell interpretation and generated records.
Use scoped npm overrides for its archive dependencies:

- `exceljs` → `unzipper` **^0.12.5**, locked **0.12.5**. This removes the obsolete
  `fstream` → `rimraf` → `glob` dependency path.
- `archiver-utils` → `glob` **^14.0.6**, locked **14.0.8**. Both installed versions
  of `archiver-utils` use the compatible synchronous glob entry point. Keep their
  existing major versions and the existing archiver/zip-stream versions.

The previous six moderate package findings propagated from
[GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g), involving
ignored paths under brace-containing directories. Resolve the installed vulnerable
packages rather than suppressing the advisory or downgrading ExcelJS. Full and
production-only npm audits now report zero vulnerabilities. Deprecated packages
elsewhere in ExcelJS remain a maintenance consideration; this does not claim that
upstream ExcelJS maintenance has resumed.

This is the owner-requested reevaluation permitted by ADR 0210. It does not replace
the spreadsheet reader. Keep these overrides under review when upstream packages
change, and rerun the compatibility checks before changing them.

## Current-schema importer repair

A real command-line dry run in a disposable copy of the current database exposed
an existing headstone importer failure: new burials omitted the required
`burial_record_status_type_id` introduced by migration 120. Explicitly select
`interred`, matching that migration's backfill for legacy imports. Do not infer a
new status from missing death years or change the existing casket assumption,
year-only date storage, generated IDs/geometry or burial replacement behavior.

Export the existing workbook normalization and burial replacement functions for
regression coverage. Deed-registry parsing and database writes remain unchanged.
No schema migration is needed.

## Compatibility evidence

Compare complete results with the unchanged dependency tree on the available
private source workbooks; do not commit those workbooks or their row contents:

| Source | Before/after result |
| --- | --- |
| Corrected headstone GPS workbook | 557 normalized rows; 536 markers and 663 generated gravesites; identical cells, physical row numbers, people, provenance, IDs and geometry |
| Original GPS workbook | 132 normalized rows; zero importable markers in both versions; its existing title/header layout is unchanged |
| Deed registry: Original 2017 | 245 rows; identical owner/note/date fields and parsed allocations |
| Deed registry: Investigated | 13 rows; identical owner/note/date fields and parsed allocations |
| Deed registry: Updated 2022 | 258 rows; identical owner/note/date fields and parsed allocations |

Synthetic XLSX regressions cover default/named sheets, missing sheets, sparse
physical rows, note-only rows, Unicode, rich text, hyperlinks, cached/uncached
formulas, formula errors, merged cells and historical dates under both Excel date
systems. Preserve existing semantics, including cells requiring later operator
review; this update does not redefine ambiguous spreadsheet values.

Exercise ExcelJS's streaming archive writer/reader, which actually uses the
unzipper override, and both archiver-utils consumers' file expansion/ignore APIs
inside a directory containing braces. The application importers use ExcelJS's
buffered workbook reader.

Run both actual importer CLIs with synthetic workbooks against a disposable
restore of the current database, leaving live environments untouched:

- Headstones: dry-run rollback, committed readback of one marker/grave/burial,
  historical years and point geometry, then rerun with stable marker identity
  and no duplicate marker.
- Deed registry: all three worksheets, dry-run rollback of batches/entries/
  allocations, then committed readback of three batches, six entries and fifteen
  allocations, including owner names, note-only rows, dates and source row numbers.

The permanent current-schema integration regression verifies required Interred
status, year-only dates, marker/burial links, repeat burial replacement and deed
allocations inside a rollback transaction. `npm run test:server` includes the XLSX
compatibility tests; `npm run test:db-rules` includes this integration regression.

Validation passed: clean lockfile reinstall, full and production-only audits
with zero findings, all **962** server/script tests, the current-schema database
regression, both importer CLI checks, lint, production build/bundle budgets and
documentation build/link validation.

## Rollout and rollback

[PR #956](https://github.com/scpeterson/CemeteryMapping/pull/956) merged as
`942655f77f649a343af4a5b7910bd11c66a952c5` after PR checks passed. The exact merged
commit also passed CI before deployment to DEV, local TEST and hosted TEST on
December 7, 2026. All three run version **0.4.0** at that revision. The linked
deployment record includes build times, recovery locations and signed-in checks.
The later DEV-authoritative business-data/media synchronization was a separate
reviewed operation; the package/importer deployment itself did not refresh data,
accounts, access settings or media, and required no schema migration.

Install operator dependencies with `npm ci --include=dev`. ExcelJS remains absent
from production API installs. For future dependency changes, stop managed local
services before changing their shared dependency tree and use the normal
selected-ref deployment process.

Roll back by reverting the package/lockfile and importer changes and reinstalling
the prior lockfile. Preserve normal backups and validate the intended schema;
reverting the importer repair also restores its known missing-status failure.
