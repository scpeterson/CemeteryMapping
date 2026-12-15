---
---

# ADR 0232: Maintainability and performance validation

- Status: Accepted; implemented on main. Environment deployment is tracked separately.
- Date: 2026-12-15
- Owners: Project maintainers
- Related changes: [PR #1008](https://github.com/scpeterson/CemeteryMapping/pull/1008), [#1009](https://github.com/scpeterson/CemeteryMapping/pull/1009), [#1010](https://github.com/scpeterson/CemeteryMapping/pull/1010), [#1011](https://github.com/scpeterson/CemeteryMapping/pull/1011), [#1012](https://github.com/scpeterson/CemeteryMapping/pull/1012), [#1013](https://github.com/scpeterson/CemeteryMapping/pull/1013)
- Related decisions: [ADR 0078](0078-application-coordination-boundaries.md), [ADR 0181](0181-parallel-ci.md), [ADR 0196](0196-measured-sql-efficiency.md)

## Context

Compressed files and broad component responsibilities increased review effort.
Response interfaces could drift from SQL projections, and some database tests
selected arbitrary existing records. CI repeatedly installed browser dependencies.
Performance changes also needed comparable measurements rather than assumptions.

A repository-wide formatting rewrite, a complete API schema conversion and broad
component rewrites would enlarge review scope. Timing gates on shared runners
would introduce noise without proving user-visible regressions.

## Decision

Adopt these safeguards incrementally:

1. Use the version/digest-pinned Playwright Noble image for browser jobs, including
   Chromium and the separate runtime benchmark job. The database-browser job keeps
   provisioning on its ephemeral host and runs browser/API work in that image.
   Node 24.24.0 and Playwright 1.66.0 were the adopted browser-job versions.
2. Pin Prettier 3.10.3 and format whole changed maintained files, including
   benchmarks. Enforce the check in CI, including documentation-only PRs. Preserve
   exclusions for migrations, source data, private runtime files and archived
   evidence; leave untouched legacy files for gradual adoption.
3. Separate the Admin shell, navigation, workflow orchestration and typed view
   adapters. Keep existing hooks mounted across tabs to preserve selections and
   drafts; retain lazy-loading boundaries and server-side authorization. This
   decision does not claim that every large component has been refactored.
4. Share burial and marker Overview wire types and validate unknown JSON at the
   selected boundaries. Strictly check the dependency-free JavaScript parsers.
   Preserve historical date text, custom lookup classifications and optional
   nullable fields. Do not infer burial status from dates. Require classification
   SQL aliases in marker summaries; reject malformed responses with recoverable,
   non-sensitive feedback. Other endpoints retain their existing contracts.
5. Build current-schema integration records with shared cemetery/grave/marker
   fixtures. Reuse migration-seeded lookups rather than business records. Wrap
   sequential repository tests in outer rollback transactions with nested
   savepoints. Keep specialized schemas and cleanup for concurrency tests and
   historical migrations.
6. Measure before optimizing: retain map-update and selection samples, request
   counts, main-thread task duration, query counts and JSON sizes. Publish
   synthetic browser reports/traces through a separate benchmark workflow.
   Enforce correctness/request budgets, without elapsed-time gates. Keep actual
   database plans and parameters private and use read-only runtime-role pools.

The module boundaries, compatibility rules and commands are detailed in
[Admin panel development](../admin-panel-development.md),
[API response contracts](../api-response-contracts.md),
[database fixtures](../database-test-fixtures.md),
[formatting](../code-formatting.md) and
[runtime performance](../runtime-performance.md).

## Consequences

Changes become smaller to review, malformed selected API responses are detected,
and integration setup no longer depends on arbitrary imported rows. Gradual
adoption means legacy formatting and unvalidated API boundaries still exist.
Fixture builders require a migrated TEST database and caller-owned rollback;
they are not a substitute for tests of real concurrent commits.

Runtime artifacts permit comparisons on matching environments. Local development
and synthetic CI measurements do not establish hosted latency, Core Web Vitals,
production React render cost or population p95. The December 15 baseline alone
introduced no production optimization, database tuning, schema or data change.
Merging these changes does not establish deployment or signed-in verification
on DEV or either TEST environment.

## Rebuild Notes

Use the locked dependencies and the [CI setup](../rebuild.md#ci-validation-paths):

```sh
npm ci
npm run format:check
npm run lint
npm run typecheck:contracts
npm run test:server
npm run build:prod
```

Run `APP_ENV=test npm run test:db-rules` against a migrated TEST database for
fixture/repository coverage. Use `npm run benchmark:runtime` for synthetic browser
measurements and `npm run db:benchmark -- --env dev --runs 9` from a configured
local checkout for read-only database measurement. Browser benchmarking requires
the matching installed Chromium or the pinned container. See the runtime guide
for private artifact locations and interpretation limits.

Validation covers contract compatibility and malformed-response recovery, Admin
navigation/state retention, fixture rollback after success and failure, real
PostgreSQL projections, browser request budgets and production bundle limits.
The implementation PRs contain their exact validation results; this ADR records
the adopted approach rather than replacing deployment records.

## Update Triggers

Update or supersede this record when formatting scope, component lifetimes,
contract validation policy, fixture transaction behavior, benchmark interpretation
or CI gating changes. When Playwright changes, update tag/digest references in
both workflow files alongside the lockfile and rerun the container preflight.
Extend focused tests when adding response boundaries or fixture consumers.
