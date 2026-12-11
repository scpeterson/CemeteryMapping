---
layout: default
title: ADR 0230 — Opt-in operational email alerts
---

# ADR 0230 — Opt-in operational email alerts

Status: Accepted; Cloudflare HTTPS operational alerts activated on hosted TEST December 11, 2026.

## Decision

Use a separate root-operated Python monitor with verified Cloudflare HTTPS/443 (or legacy SMTP TLS), dedicated
private credentials, and primary/backup recipients held only in server-side
configuration. Default delivery off. Check backup outcomes/freshness, disk
thresholds and persistent Cloudflare sync health using fixed read-only probes.
Preserve the backup command's original exit code when recording its outcome.

Persist first-seen and acknowledged-delivery state atomically, serialize scheduled
runs, suppress duplicates and send daily reminders/recovery. Failed or partially
refused mail remains unacknowledged for retry. Messages contain bounded status
summaries, never application records, secret values or private exception text.
Delivery is at least once; provider acceptance does not prove inbox receipt.

## Verification and consequences

Unit checks cover thresholds, sync freshness/target, persistence, retry/recovery,
TLS-before-login, recipient refusal, header injection, private-file ownership and
backup exit preservation. A read-only hosted probe reported no conditions.
The dedicated token authenticated successfully; the operator confirmed the labeled
delivery test in both inboxes before the five-minute cron was installed. The
initial real monitor run found no conditions and sent no unnecessary email. Independent host-down monitoring and replacement-host recovery are
separate readiness requirements. Follow the
[secure setup and delivery checklist](../operational-alerts.md).

## Cloudflare transport update — December 11, 2026

Use Cloudflare Email Service REST delivery from hosted TEST because DigitalOcean
blocks standard SMTP ports. A separate Email Sending token and isolated alert
subdomain preserve Access synchronization and existing domain mail. Recipient
membership is explicitly the system administrator plus designated backup, not
all users in the Access group. Both receive every operational condition and
recovery. Retain provider-neutral state/deduplication; acknowledge only complete
recipient acceptance and require both inboxes for activation evidence. Reject
redirects, malformed/oversized responses, partial acceptance, bounces and
suppression. Queued status does not prove inbox receipt.
