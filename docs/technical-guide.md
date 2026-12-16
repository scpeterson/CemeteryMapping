---
layout: default
title: Technical Guide
guide: technical
---

# Technical Guide

For developers and system maintainers who run, deploy, secure and recover Cemetery
Mapping. The [User Guide](user-guide.md) covers everyday work; the
[Administrator Guide](administrator-guide.md) covers access and cemetery operations.

## Set up and develop

- [Developer setup](getting-started.md) and [rebuild guide](rebuild.md).
- [Frontend development](frontend-development.md) and [Admin panel boundaries](admin-panel-development.md).
- [Automatic formatting](code-formatting.md) and [API response contracts](api-response-contracts.md).
- [Database test fixtures](database-test-fixtures.md), [test data coverage](test-data-coverage.md) and [runtime performance measurement](runtime-performance.md).
- [Application and third-party services](service-architecture.md).

## Deploy, secure and recover

- [Help domain configuration and recovery](help-domain.md).
- [Release status and verification records](release-status.md).
- [Hosted TEST deployment](hosted-test.md) and [environment consistency](environment-consistency.md).
- [Operational readiness](operational-readiness-plan.md).
- [Cloudflare Access synchronization](cloudflare-access-sync.md).
- [Browser security and MFA](browser-security.md).
- [Auth0 TEST setup](auth0-test-tenant.md) and [production checklist](auth0-production-checklist.md).
- [Encrypted backups and recovery](backup-retention.md).
- [PostgreSQL upgrades and query review](postgresql-18-upgrade.md).
- [Operational alert configuration](operational-alerts.md) and [maintenance email activation](system-maintenance.md#secure-activation).
- [Physical-phone validation runbook](phone-field-workflow-validation.md).

## Data and architecture references

- [Data source register](data-sources.md), [data model](data-model.md) and [database auditing](database-auditing.md).
- [Geometry proposal](geometry-model.md) and [map layout and passageways](map-layout-and-passageways.md).
- [UI consistency review](ui-consistency-review.md).
- [Architecture Decision Records](adr/) and [documentation organization decision](adr/0233-documentation-audience-guides.md).
- [Complete historical documentation directory](index.md#start-here).

Existing articles, ADRs, evidence, page URLs and heading anchors are retained.
Shared reference articles may appear in more than one guide. Navigation is an
organizational aid, not access control; do not publish secrets or private records.
