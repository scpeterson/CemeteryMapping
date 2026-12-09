---
layout: default
title: ADR 0227 — Cloudflare Access synchronization
---

# ADR 0227 — Cloudflare Access synchronization

Status: Accepted; live activation pending server-side credentials and deployment.

## Context

Application approval currently leaves an independent manual Cloudflare Access
email allowance step. Approval and deactivation should update the gateway without
making local authorization depend on Cloudflare availability.

## Decision

Use a transactional, coalescing PostgreSQL outbox populated by account triggers.
A background API worker serializes group reconciliation with an advisory lock,
reads current active accounts, updates a dedicated environment-specific Access
group, and verifies readback. It does not edit application policies or other
groups. Only system administrators can inspect sync status or request a retry.
Safe outcomes appear in system events. Changes arriving during an HTTP call stay
pending, and ambiguous outcomes replay idempotently. A periodic reconciliation
repairs email-membership drift.

Keep the API credential server-side and opt in explicitly. Group ID, exact name,
default status and email-only rules are checked before writes. Retain separately
managed operator access. Application deactivation denies API access immediately;
gateway removal is asynchronous and existing gateway sessions may persist until
refresh. Auth0 provisioning, invitations and cemetery roles are independent.

## Verification and rollout

Database integration checks cover approval, failed approval, deactivation with an
existing identity, reactivation, email replacement, outages, retries, audit
outcomes, concurrent work and replica locking. Client and HTTP checks cover
readback validation, fail-closed group checks, safe errors and admin-only routes;
browser checks cover status/retry behavior at desktop and phone widths.
Cloudflare HTTP responses are simulated. A live token was unavailable; live
policy attachment, synchronization and fresh gateway sign-in remain pending.

See the [setup, validation limits and rollback runbook](../cloudflare-access-sync.md).
