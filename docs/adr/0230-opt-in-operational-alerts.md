---
layout: default
title: ADR 0230 — Opt-in operational email alerts
---

# ADR 0230 — Opt-in operational email alerts

Status: Accepted; code and secure setup prepared, provider/delivery activation pending.

## Decision

Use a separate root-operated Python monitor with verified SMTP TLS, dedicated
private credentials, and primary/backup recipients held only in server-side
configuration. Default delivery off. Check backup outcomes/freshness, disk
thresholds and persistent Cloudflare sync health using fixed read-only probes.
Preserve the backup command's original exit code when recording its outcome.

Persist first-seen and acknowledged-delivery state atomically, serialize scheduled
runs, suppress duplicates and send daily reminders/recovery. Failed or partially
refused mail remains unacknowledged for retry. Messages contain bounded status
summaries, never application records, secret values or private exception text.
Delivery is at least once; SMTP acceptance does not prove inbox receipt.

## Verification and consequences

Unit checks cover thresholds, sync freshness/target, persistence, retry/recovery,
TLS-before-login, recipient refusal, header injection, private-file ownership and
backup exit preservation. A read-only hosted probe reported no conditions.
No provider credential, mail delivery, cron activation or inbox receipt is yet
verified. Independent host-down monitoring and replacement-host recovery are
separate readiness requirements. Follow the
[secure setup and delivery checklist](../operational-alerts.md).
