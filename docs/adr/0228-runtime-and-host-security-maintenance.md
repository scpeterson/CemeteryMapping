---
layout: default
title: ADR 0228 — Runtime and host security maintenance
---

# ADR 0228 — Runtime and host security maintenance

Status: Accepted; rollout verification pending.

## Context

Node 24.24.0 and nginx 1.30.9 address newly published security issues. Hosted
TEST also requires an Ubuntu maintenance reboot. Its connector is one monthly
release behind. Independent email allowances can admit ordinary users even
after removal from the application's managed Access group.

## Decision

Require Node 24.24.0 or a newer Node 24 patch, and pin the API base, nginx 1.30.9
and cloudflared 2026.12.0 images by multi-platform digest. Apply Ubuntu 24.04
package updates while preserving host configuration; do not perform a major
Ubuntu upgrade. Confirm backups, SSH socket activation and Docker restart
policies before rebooting, then verify the running kernel and service recovery.
Roll the connector through a temporary ready replica using the existing token.

Remove duplicate manual email allowances for ordinary active users only after
confirming their managed-group membership. Keep the administrator's separate
recovery allowance, application roles, public request-access exceptions and
existing session policies. Existing Cloudflare sessions can persist until refresh.

Preserve DEV as the business-data source of truth and compare business data,
schema and media across DEV, local TEST and hosted TEST after deployment.
Environment-specific accounts, credentials and operational records stay separate.

## Validation and rollback

Run server and deployment tests, a production build and required CI before
release. Use the guarded hosted deployment backups and candidate checks; retain
the old runtime images for rollback. Keep a ready connector replica until the
replacement is healthy. Host package logs and configuration backups remain on
the host. Record observed versions, reboot recovery, group/policy readback and
parity results in the deployment record after verification.

## References

- [Node 24.24.0 security release](https://nodejs.org/en/blog/release/v24.24.0)
- [nginx advisories](https://nginx.org/en/security_advisories.html)
- [cloudflared 2026.12.0](https://github.com/cloudflare/cloudflared/releases/tag/2026.12.0)
- [Connector upgrade procedure](../hosted-test.md#updating-the-cloudflared-connector)
