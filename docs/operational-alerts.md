---
layout: default
title: Operational email alerts
---

# Operational email alerts

**Prepared, not activated.** No SMTP provider or credential is configured on
hosted TEST, and no delivery/receipt has been verified. The operator supplied a
primary and backup recipient privately. Install their addresses only in the
protected server configuration; do not publish them or secrets in this guide.

The monitor uses Python's standard library and verified SMTP TLS. It does not
send mail through Auth0, change Access groups, create users, alter backup
retention or transmit application records. Its fixed read-only database query
checks sync health without reporting token values, identities or private logs.

## Conditions and delivery behaviour

| Condition | Threshold / behaviour |
| --- | --- |
| Backup command failed | The backup wrapper records the exit code. A monitor-recording failure never masks the original backup exit code. |
| Offsite daily backup missing/stale | Missing/invalid verification or older than 26 hours. This checks recorded verification freshness, not a new restore. |
| Disk pressure | Warning below 15 GiB free; critical below 10 GiB. |
| Cloudflare sync unhealthy | Queue/error/target mismatch or last periodic success older than ten minutes; alert after ten minutes of observed persistence. |
| Probe could not complete | A generic critical monitor-check condition; private exception text is excluded. |

One combined email goes to the configured primary and backup recipients on a
condition/severity change, recovery, or a daily reminder while an incident
persists. State is atomically stored in mode-0600 files under
`/var/lib/nhcemeteries-alerts`; a lock prevents overlapping scheduled dispatches.
Failed or partially refused deliveries are not acknowledged and retry on the
next run. This is at-least-once delivery: a lost SMTP acknowledgement or partial
recipient acceptance can cause a duplicate. SMTP acceptance is not inbox receipt.
An on-host monitor cannot notify during complete host/provider failure; independent
external monitoring and replacement-host recovery remain separate readiness work.

## Secure setup after choosing a provider

1. Choose a provider supporting authenticated SMTP with verified STARTTLS or
   implicit TLS. Establish a verified sender address and a dedicated, restricted
   sending credential. Confirm provider/domain requirements and costs directly.
   Do not reuse a personal mailbox password or put mail credentials in VITE,
   Git, chat, shell history, application runtime.env or command arguments.
2. On hosted TEST as root, preserve the installed backup wrapper in the private host
   maintenance backup directory. Install the monitor first, then the wrapper:

   ```sh
   cd /srv/nhcemeteries/app
   install -m 0755 deploy/test/operational_alerts.py /usr/local/sbin/nhcemeteries-test-operational-alerts
   install -m 0755 deploy/test/backup.sh /usr/local/sbin/nhcemeteries-test-backup
   install -d -m 0700 /etc/nhcemeteries-alerts /var/lib/nhcemeteries-alerts
   ```

   Retain the existing backup-retention executable, credentials and daily backup
   schedule. Do not add a second daily backup or run retention/pruning as a test.
3. If no configuration exists, install `deploy/test/alerts.env.example` as
   root-owned mode **0600** `/etc/nhcemeteries-alerts.env`. Preserve existing entries
   when editing. Create it without overwriting an existing file:

   ```sh
   test -e /etc/nhcemeteries-alerts.env || install -m 0600 deploy/test/alerts.env.example /etc/nhcemeteries-alerts.env
   chown root:root /etc/nhcemeteries-alerts.env
   chmod 0600 /etc/nhcemeteries-alerts.env
   nano /etc/nhcemeteries-alerts.env
   ```

   Keep `ALERTS_ENABLED=false` while configuring:

   ```text
   ALERTS_ENABLED=false
   SMTP_HOST=<provider SMTP hostname>
   SMTP_PORT=587
   SMTP_TLS_MODE=starttls
   SMTP_USERNAME=<dedicated sending username>
   SMTP_PASSWORD_FILE=/etc/nhcemeteries-alerts/smtp-password
   ALERT_FROM=<provider-verified sender address>
   ALERT_TO=<primary email>,<backup email>
   ```

   For implicit TLS use the provider's port (commonly 465) and `SMTP_TLS_MODE=ssl`.
   Certificate verification cannot be disabled. The config/password must be
   regular files owned by root with mode 0600 or stricter; symlinks are rejected.
4. Use a secure server-side editor or secret manager to place the sending secret
   in the password file. Keep an independently recoverable copy in the approved
   password vault and update the private recovery inventory when it changes.
   Do not echo it into a terminal command. Confirm ownership
   and permissions using `stat`, without displaying file contents. Create a new
   password file privately and edit it directly on the server:

   ```sh
   test -e /etc/nhcemeteries-alerts/smtp-password || install -m 0600 /dev/null /etc/nhcemeteries-alerts/smtp-password
   chown root:root /etc/nhcemeteries-alerts/smtp-password
   chmod 0600 /etc/nhcemeteries-alerts/smtp-password
   nano /etc/nhcemeteries-alerts/smtp-password
   stat -c '%a %U %n' /etc/nhcemeteries-alerts.env /etc/nhcemeteries-alerts/smtp-password
   ```
5. Run the read-only check before enabling delivery:

   ```sh
   /usr/local/sbin/nhcemeteries-test-operational-alerts check
   ```

   Review each reported condition privately. A successful check does not prove
   SMTP delivery, a full restore, or current recipient access.
6. Set `ALERTS_ENABLED=true` using the secure editor, keeping the monitor cron
   uninstalled/commented. Run a bounded delivery test:

   ```sh
   /usr/local/sbin/nhcemeteries-test-operational-alerts send-test
   ```

   Confirm receipt in **both** recipient inboxes, including spam filtering. The
   command reports only relay acceptance. Do not declare activation successful
   without receipt evidence and a backup recipient who can act on alerts.
7. Use `send-test --scenario backup-failed`, `backup-stale`, `disk`,
   `cloudflare-sync` and `recovery` one at a time for clearly labeled synthetic
   condition emails. Confirm both recipients receive the expected labels. These
   tests do not fill disks, break backups, change accounts or modify real monitor
   conditions. Unit tests cover probe thresholds, persistence, deduplication,
   retries, recovery, private-file checks and backup exit-code preservation.
8. After acceptance, run `run` once and install the reviewed entry from
   `deploy/test/alerts.cron.example` to run every five minutes. Keep the log
   root-owned mode 0600 and rotate it under normal operations. Exercise duplicate
   suppression/recovery in an isolated fixture; do not induce a production outage.
   Verify the next real backup writes `backup-outcome.json` and the monitor remains
   scheduled. Record activation time, provider, secret location, receipt evidence,
   responsible recipients and credential rotation date privately.

## Disable or rotate

Set `ALERTS_ENABLED=false` to stop mail and comment/remove only the monitor cron
entry. Keep normal backups, the backup-outcome recorder, retention and Access
synchronization running. Preserve state/logs for investigation. Rotate the
provider credential through the protected password file; repeat relay and inbox
verification before re-enabling. The application API does not need a restart.

See [backup/recovery](backup-retention.md),
[operational readiness Phase C](operational-readiness-plan.md#phase-c-recover-without-depending-on-one-person)
and [ADR 0230](adr/0230-opt-in-operational-alerts.md).
