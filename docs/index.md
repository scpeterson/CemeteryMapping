---
---

# Cemetery Mapping Documentation

Find help for your role. Start with the User Guide for everyday cemetery work;
installation and development instructions are kept in the Technical Guide.

## Choose your guide

| Guide                                             | What you can do                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **[User Guide](user-guide.md)**                   | Sign in, find graves and people, understand records, add photos and inspections, manage ownership where permitted, and work offline. |
| **[Administrator Guide](administrator-guide.md)** | Approve access, manage members, review records and imports, recover deleted records, and schedule maintenance notifications.         |
| **[Technical Guide](technical-guide.md)**         | Develop, deploy, secure, back up and maintain the application; consult architecture decisions and release records.                   |

**New to the application?** [Start with the User Guide](user-guide.md).
Your permissions determine which actions are available in the application.

Search starts within the guide you are reading. Choose **All guides** to search
the complete documentation. Existing articles and links remain available.

<details markdown="1">
<summary>Complete documentation directory and existing rebuild notes</summary>

This site explains how to use, maintain, rebuild, and extend the Cemetery Mapping application.

**New to using the app? Start with [Start Here: Power Users](power-user-start-here.md)** for account setup, a first tour, everyday tasks, and guidance on when to ask an administrator for help.

The site is configured for GitHub Pages using Jekyll, a custom documentation layout, sidebar navigation, and previous/next page links.

## Start Here

- [Start Here: Power Users](power-user-start-here.md)
- [Getting Started: Developer Setup](getting-started.md)
- [Rebuild Guide](rebuild.md)
- [Release Status and Deployment Checks](release-status.md)
- [Operational Readiness Plan](operational-readiness-plan.md) — five risks, authoritative environment and repeatable data review
- [PostgreSQL upgrades, query benchmarks and spatial repair previews](postgresql-18-upgrade.md)
- [Measured SQL efficiency changes](adr/0196-measured-sql-efficiency.md)
- [Application and Third-Party Services](service-architecture.md) — hosting, sign-in, external data and backup/recovery diagrams
- [Encrypted backups and retention](backup-retention.md) — Spaces/restic protection, schedules and restore procedure
- [Frontend Development](frontend-development.md)
- [Automatic formatting](code-formatting.md)
- [Admin panel development](admin-panel-development.md)
- [API response contracts](api-response-contracts.md)
- [Database test fixtures](database-test-fixtures.md)
- [Runtime performance measurement](runtime-performance.md)
- [Architecture Decision Records](adr/)
- [Data Source Register](data-sources.md)
- [Data Model](data-model.md)
- [Geometry Model Proposal](geometry-model.md) — observed locations, working footprints and independent diagrams
- [Map Layout and Passageways](map-layout-and-passageways.md)
- [Passageway Review Evidence](adr/supporting/passageway-review-2026-10-29/README.md)
- [Synthetic Cemetery Data Coverage Plan](test-data-coverage.md)
- [Admin Workflow Roadmap](admin-workflows.md)
- [Operator Workflows](operator-workflows.md)
- [Database Auditing](database-auditing.md)
- [Auth0 Test Tenant Setup](auth0-test-tenant.md)
- [Hosted TEST Deployment](hosted-test.md)
- [Cloudflare Access token, group and activation checklist](cloudflare-access-sync.md#one-time-hosted-test-setup)
- [DEV and TEST Consistency](environment-consistency.md)
- [Requesting and Approving Access](access-requests.md)
- [Auth0 Production Checklist](auth0-production-checklist.md)

## Architecture Decisions

The ADR index includes the documentation process, software inventory, and accepted decisions:

- [ADR index](adr/)
- [ADR template](adr/0000-template.md)

Every pull request that changes architecture, schema, import behavior, validation policy, deployment/rebuild behavior, or source data assumptions must add or update an ADR.

## Rebuild Summary

```bash
npm ci
APP_ENV=test npm run db:up
APP_ENV=test npm run db:validate
APP_ENV=test npm run db:rollback:test
APP_ENV=test npm run db:migrate
APP_ENV=test npm run db:configure-api
APP_ENV=test npm run db:seed:demo
npm run lint
npm run build:test
APP_ENV=test npm run test:e2e
```

See the [full rebuild guide](rebuild.md) for prerequisites, real data imports, and validation steps.

## Data Sources

The [Data Source Register](data-sources.md) tracks known source paths, source owners, stewardship placeholders, import commands, and known limitations.

- [Location policies, rule inventory and operational rollout](location-policies.md)

- [System maintenance windows and user notifications](system-maintenance.md)

</details>
