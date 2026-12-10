---
layout: default
title: ADR 0227 — Cloudflare Access synchronization
---

# ADR 0227 — Cloudflare Access synchronization

Status: Accepted; deployed and active on hosted TEST December 10, 2026.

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
Those implementation checks used simulated Cloudflare HTTP responses. The
December 10 hosted TEST rollout subsequently verified the real worker and API
for group add/remove/re-add on approval/deactivation/reactivation, leaving its
synthetic fixture inactive. A fresh user-assisted Cloudflare/Auth0 login confirmed
Power user / Trinity record access. At that verification, the real account retained an independent
manual gateway allowance, so group-only fresh gateway admission/revocation was
not independently verified. Synthetic authorization checks exercised middleware
after its JWT-validation boundary; production JWT validation was unchanged.
See the [deployment and verification record](../hosted-test.md#december-10-2026-baa797b-deployment-and-cloudflare-access-activation)
for exact release, migration rehearsal, preservation, recovery and external
parcel-layer warning. DEV/local TEST were not redeployed by this hosted rollout.

See the [setup, validation limits and rollback runbook](../cloudflare-access-sync.md).

The later December 10 security release **46ded80** aligned all three runtimes and
completed ordinary-user manual allowlist cleanup while retaining administrator
recovery. Group readback and the policy tester passed; fresh ordinary-user
OTP/Auth0 admission/revocation was not repeated. See the
[completed transition](../hosted-test.md#december-10-2026-runtime-security-maintenance-and-access-cleanup).
