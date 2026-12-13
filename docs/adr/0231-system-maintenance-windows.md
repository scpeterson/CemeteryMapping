---
---

# ADR 0231: System maintenance windows and user notifications

Date: 2026-12-12

Status: Implemented in source; live activation and delivery verification pending

## Decision

Provide a system-administrator workflow for a title, purpose, start/end instants,
named time zone and draft/scheduled/cancelled status. Published notices are visible
to signed-in users. Saving never sends email; an explicit confirmed action queues
one immutable batch per window revision to active application users. Operational
alerts remain restricted to the administrator and backup under ADR 0230.

Use Cloudflare Email Service REST from the API with separate opt-in server-side
configuration. Non-production sends require a controlled recipient allowlist.
A durable per-recipient outbox records acceptance separately from actual inbox
receipt, serializes worker sends and excludes inactive or superseded work.
Persist a sending claim before HTTP; interrupted/ambiguous outcomes become unknown
and do not automatically replay. Only definite rejections can be explicitly retried.
Use private individual messages, bounded HTTP requests and no credential-bearing
redirects. Audit window, batch and delivery changes; protect edits with versions.

Migration 529 is required before startup. These tables contain environment-specific
maintenance schedules and notification receipts and must be excluded from
DEV-authoritative cemetery-business-data synchronization. They do not control
application availability or discard offline work.

The map entry's measured notice integration exceeds the previous 50 KiB individual
cap by approximately 0.06 KiB. Allocate 0.25 KiB to that entry, retaining the total
707 KiB adjusted-core budget and existing third-party accounting. Admin controls
remain lazy; notices are fetched only after sign-in.

## Verification and rollout

Use isolated database fixtures and browser tests for permissions, draft/public
visibility, schedule validation, stale edits, explicit notification, cancellation,
recipient selection and ambiguous delivery handling. See the
[user workflow and secure activation guide](../system-maintenance.md).
Live rollout, provider setup and controlled inbox receipt are separate steps;
no real-user email is sent during implementation verification.
