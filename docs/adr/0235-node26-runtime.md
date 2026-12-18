---
---

# ADR 0235: Adopt Node 26 LTS

- Status: Accepted
- Date: 2026-12-18
- Supersedes: Node runtime selection in [ADR 0228](0228-runtime-and-host-security-maintenance.md)

## Context

The isolated Node 26.15.0 evaluation passed application and native dependency
checks. The runtime upgrade needs consistent development, build, CI and deployed
API versions rather than a container-only change.

## Decision

The December 18 security patch raises the minimum to 26.15.1 for the
[Node.js JSON parsing fix](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability).

Require Node **>=26.15.1 <27**, select **26.15.1** in `.nvmrc` and every CI Node
setup, align Node types to major 26 and pin the hosted API base to
`node:26.15.1-bookworm-slim@sha256:7aca44a7e957ff8170d0ea1fcfdc4c5828cd31927abd829007d4e5b668ad207e`.
Keep the existing locked Playwright image and browsers; setup-node installs the
reviewed Node version inside it, and preflight rejects unsupported Node versions.
Historical performance measurements retain their original runtime metadata.

## Validation and rollout

Run `nvm install && nvm use`, `npm ci`, `npm run lint`, `npm run test:server`
and `npm run build`. Require full PR and exact-merge CI, including database
startup/restore, DB-backed browser tests and Safari/iPhone. Deploy DEV first,
verify it, then local TEST and hosted TEST using the
[managed rollout and rollback procedure](../hosted-test.md#december-18-2026-node-26-runtime-upgrade-procedure).
Preserve data, media, secrets and prior runtime/release artifacts. No database
migration or data refresh is required. MFA remains deferred.

## Consequences

Local launch services must be regenerated under the Node 26 executable; changing
`.nvmrc` alone does not change an already-running process. Native modules must be
installed from the lockfile under the target runtime. Deployment acceptance still
requires signed-in authentication, records/maps/photos and importer verification;
CI success alone is not a claim that live rollout is complete.
