---
layout: default
title: Operational email alerts
---

# Operational email alerts

**Active on hosted TEST as of December 11, 2026, 14:53 UTC.** Cloudflare Email
Service delivers over **HTTPS/443** from `test@alerts.nhcemeteries.org` to the
privately configured system administrator and backup recipient. The operator
confirmed the labeled delivery test arrived in **both inboxes**. Monitoring is
scheduled every five minutes. See the
[deployment record](hosted-test.md#cloudflare-operational-email-alerts).

The **system administrator and designated backup recipient receive every
operational condition, reminder and recovery notice**. Configure these two
addresses privately; application readers, editors and cemetery administrators do
not automatically receive host alerts. Access-group membership is not an email
subscription or Email Service destination verification. Role-based cemetery/work
notifications are a separate future feature.

The monitor uses Python's standard library and verified HTTPS (or optional legacy
SMTP TLS). It does not send mail through Auth0, change Access groups, create
users, alter retention or transmit application records. Its fixed read-only
query checks synchronization health without reporting token values, identities
or private logs. No application UI notification preferences are added.

## Conditions and delivery behaviour

| Condition                          | Threshold / behaviour                                                                                                         |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Backup command failed              | The backup wrapper records the exit code. A monitor-recording failure never masks the original backup exit code.              |
| Offsite daily backup missing/stale | Missing/invalid verification or older than 26 hours. This checks recorded verification freshness, not a new restore.          |
| Disk pressure                      | Warning below 15 GiB free; critical below 10 GiB.                                                                             |
| Cloudflare sync unhealthy          | Queue/error/target mismatch or last periodic success older than ten minutes; alert after ten minutes of observed persistence. |
| Probe could not complete           | A generic critical monitor-check condition; private exception text is excluded.                                               |

One combined email goes to the configured primary and backup recipients on a
condition/severity change, recovery, or a daily reminder while an incident
persists. State is atomically stored in mode-0600 files under
`/var/lib/nhcemeteries-alerts`; a lock prevents overlapping scheduled dispatches.
Failed or partially refused deliveries are not acknowledged and retry on the
next run. This is at-least-once delivery: a lost provider acknowledgement or partial
recipient acceptance can cause a duplicate. API or SMTP acceptance is not inbox receipt. Queued Cloudflare recipients are
accepted for later delivery; bounces, suppression, incomplete status, HTTP errors
and invalid responses leave the incident unacknowledged for retry. Partial
acceptance can resend to an already accepted recipient. Repeated configuration
failures require operator intervention; private error contents are never logged.
An on-host monitor cannot notify during complete host/provider failure; independent
external monitoring and replacement-host recovery remain separate readiness work.

## Cloudflare setup

1. In **Compute → Email Service → Email Sending**, onboard the sending subdomain
   `alerts.nhcemeteries.org` under the existing domain. Review the DNS changes:
   bounce-subdomain MX/SPF, DKIM and DMARC. Preserve existing website and root-domain
   mail records. Confirm **Sending status: Enabled / DNS records: Configured**.
   Use sender `test@alerts.nhcemeteries.org` for hosted TEST.
2. In **Email Routing → Destination addresses**, add the primary and backup
   addresses. Each owner opens Cloudflare's verification email and verifies the
   address. This is separate from Cloudflare Access login approval. Verified
   destinations currently qualify for free sending on Workers Free/Paid; no paid
   upgrade is required for these recipients. Confirm current plan terms before
   future expansion. Sending remains a beta service.
3. Create a **separate** account-scoped API token with **Email Sending: Edit**
   only. Keep Access synchronization credentials unchanged. Store the token
   directly on the host in `/etc/nhcemeteries-alerts/cloudflare-api-token`, owned
   by root with mode **0600**, inside a root-owned **0700** directory. Keep a
   recoverable copy in the approved password vault/private credential inventory.
   Never put it in Git, chat, VITE variables, application runtime.env, command
   arguments or shell history. Token creation/credential entry is performed by
   the operator in the provider dashboard and secure server editor.

   In the current token editor, use **Start from scratch → Account policy**,
   select the specific account, search for **Email Sending**, then check **Edit**
   under **Email & Messaging** (not Read and not a bulk permission selection).
   Restrict use to hosted TEST's outbound IPv4 **67.205.168.195/32**. A 90-day
   lifetime is the initial recommendation; record the actual expiry privately
   and arrange rotation at least one week before it. The monitor does not warn
   before token expiry, and an expired or IP-mismatched token prevents sending.
   Repeat delivery verification after any rotation or server IP change.

DigitalOcean blocks standard outbound SMTP ports, including Cloudflare SMTP's 465. Use the HTTPS REST endpoint, not SMTP, on this Droplet. The monitor fixes the
API host/path, verifies TLS, refuses redirects and limits response size. No
Cloudflare SDK or extra Python dependency is required.

## Secure host installation and acceptance

1. On hosted TEST as root, preserve the installed backup wrapper in the private host
   maintenance backup directory. Install the monitor first, then the wrapper:

   ```sh
   cd /srv/nhcemeteries/app
   install -m 0755 deploy/test/operational_alerts.py /usr/local/sbin/nhcemeteries-test-operational-alerts
   install -m 0755 deploy/test/backup.sh /usr/local/sbin/nhcemeteries-test-backup
   install -d -m 0700 /etc/nhcemeteries-alerts /var/lib/nhcemeteries-alerts
   ```

   Retain the existing backup-retention executable, credentials and daily backup
   schedule. Do not add a second daily backup or run retention/pruning as a test.

2. If no configuration exists, install `deploy/test/alerts.env.example` as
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
   ALERT_PROVIDER=cloudflare
   CLOUDFLARE_EMAIL_ACCOUNT_ID=<existing Cloudflare account ID>
   CLOUDFLARE_EMAIL_TOKEN_FILE=/etc/nhcemeteries-alerts/cloudflare-api-token
   ALERT_FROM=test@alerts.nhcemeteries.org
   ALERT_TO=<system administrator email>,<backup email>
   ```

3. Create the private token file if absent, then enter the token with Nano:

   ```sh
   test -e /etc/nhcemeteries-alerts/cloudflare-api-token || install -m 0600 /dev/null /etc/nhcemeteries-alerts/cloudflare-api-token
   chown root:root /etc/nhcemeteries-alerts/cloudflare-api-token
   chmod 0600 /etc/nhcemeteries-alerts/cloudflare-api-token
   nano /etc/nhcemeteries-alerts/cloudflare-api-token
   stat -c '%a %U %n' /etc/nhcemeteries-alerts.env /etc/nhcemeteries-alerts/cloudflare-api-token
   ```

   Config/secrets must be private regular files owned by root; symlinks are
   rejected. Inspect permissions only, never print secret contents.

4. Run the read-only check before enabling delivery:

   ```sh
   /usr/local/sbin/nhcemeteries-test-operational-alerts check
   ```

   Review each reported condition privately. A successful check does not prove
   email delivery, a full restore, or current recipient access.

5. Set `ALERTS_ENABLED=true` using the secure editor, keeping the monitor cron
   uninstalled/commented. Run a bounded delivery test:

   ```sh
   /usr/local/sbin/nhcemeteries-test-operational-alerts send-test
   ```

   Confirm receipt in **both** recipient inboxes, including spam filtering. The
   command reports provider acceptance and immediate/queued recipient counts. Do not declare activation successful
   without receipt evidence and a backup recipient who can act on alerts.

6. Use `send-test --scenario backup-failed`, `backup-stale`, `disk`,
   `cloudflare-sync` and `recovery` one at a time for clearly labeled synthetic
   condition emails. Confirm both recipients receive the expected labels. These
   tests do not fill disks, break backups, change accounts or modify real monitor
   conditions. Unit tests cover probe thresholds, persistence, deduplication,
   retries, recovery, private-file checks and backup exit-code preservation.
7. After acceptance, run `run` once and install the reviewed entry from
   `deploy/test/alerts.cron.example` to run every five minutes. Keep the log
   root-owned mode 0600. Install `deploy/test/alerts.logrotate.example` as
   `/etc/logrotate.d/nhcemeteries-alerts` (root-owned mode 0644) for seven daily
   rotations; verify it with `logrotate --debug /etc/logrotate.d/nhcemeteries-alerts`.
   Exercise duplicate
   suppression/recovery in an isolated fixture; do not induce a production outage.
   Verify the next real backup writes `backup-outcome.json` and the monitor remains
   scheduled. Record activation time, provider, secret location, receipt evidence,
   responsible recipients and credential rotation date privately.

## Disable or rotate

Set `ALERTS_ENABLED=false` to stop mail and comment/remove only the monitor cron
entry. Keep normal backups, the backup-outcome recorder, retention and Access
synchronization running. Preserve state/logs for investigation. Rotate the
provider credential through the protected token file; repeat API and inbox
verification before re-enabling. The application API does not need a restart.

See [backup/recovery](backup-retention.md),
[operational readiness Phase C](operational-readiness-plan.md#phase-c-recover-without-depending-on-one-person)
and [ADR 0230](adr/0230-opt-in-operational-alerts.md).

## Optional SMTP compatibility

Existing installations without `ALERT_PROVIDER` retain SMTP behavior. To use it
explicitly, set `ALERT_PROVIDER=smtp`, `SMTP_HOST`, `SMTP_PORT`,
`SMTP_TLS_MODE=starttls|ssl`, `SMTP_USERNAME` and a private absolute
`SMTP_PASSWORD_FILE`. The provider's TLS port must be reachable from the host.
No insecure/plaintext mode is supported.

References: [Cloudflare REST API](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/),
[verified destinations and pricing](https://developers.cloudflare.com/email-service/platform/pricing/),
[DigitalOcean SMTP restrictions](https://docs.digitalocean.com/support/why-is-smtp-blocked/).

## December 14 follow-up: external monitoring and credential deadlines

An external DigitalOcean HTTPS Uptime check targets the already-public
`https://test.nhcemeteries.org/request-access` page every 60 seconds from
**USA East and USA West only**. The check is independent of the Droplet's
on-host monitor and exercises public DNS, TLS,
Cloudflare Tunnel and frontend availability. It does not prove database health,
protected API availability or successful login; the on-host checks cover those
separate layers. No protected path is made public for monitoring. The first
Uptime check uses the account's included check; additional checks require a
separate cost review.

The administrator and backup must be verified DigitalOcean team contacts before
they can be selected as Uptime email notification recipients. Preserve the owner
contact and billing settings. Check creation is separate from enabling an alert
rule and verifying email delivery. Use probe success below 1 for five minutes,
with recovery notifications and four-hour unresolved reminders. Record actual
activation and test results before calling alert delivery complete.

Both installed Cloudflare API tokens were verified active on December 14.
Access synchronization expires March 10, 2027 at 11:59 p.m. Eastern;
Email Sending expires March 11, 2027 at 11:59 p.m. Eastern. A device-local Codex
reminder is scheduled for March 3 at 9 a.m. Eastern. This is an operator reminder,
not an unattended server-side rotation or guarantee while the Mac is offline.
Rotate through the provider dashboard, preserve the existing narrowly scoped
permissions and approved outbound IPs, update all protected consumers and the
approved vault, then verify synchronization and inbox receipt before revoking
the previous token. Do not copy secrets into source, public docs or frontend
configuration.

The December 14 normal daily backup completed at 03:38 UTC with exit code zero
and matching fresh offsite verification; the operational probe reported no
conditions. This closes the previously pending scheduled outcome-file check.

## Independent DigitalOcean outage-alert acceptance

The external Uptime rule is separate from the on-host Cloudflare email monitor.
Use the retained four-region check for `/request-access`; normal settings are
`do.uptime.probe_success < 1` for five minutes with four-hour unresolved reminders.
Keep the verified administrator and backup contacts attached to the email channel.

For a bounded delivery test, record the saved rule ID, metric, resource, threshold,
evaluation period and notification channel before changing anything. A successful
save does not demonstrate a firing event. Wait through the entire evaluation
period and inspect **Insights → Alerts → All Alerts** for the labeled firing
instance and its observed metric value. Only then ask the operator to confirm
that the same event reached both inboxes, including spam folders. Separate
single-recipient tests do not establish shared-channel delivery. Do not attribute
a missing message to filtering without provider-event or delivery evidence.

Restore the normal name, metric, threshold, evaluation period and channel after
the bounded test, read them back, and verify the synthetic condition is no longer
active. Leave the application available throughout; do not create a real outage
or broaden gateway access as part of email verification.

December 14 acceptance passed: a fresh uniquely labeled DigitalOcean firing
instance with value 1 / threshold `> 0` reached both recipients through the same
shared channel, as confirmed by the operator. The temporary rule was disabled
and deleted, normal settings were read back, and no active alerts remained.
The [investigation record](hosted-test.md#december-14-combined-digitalocean-alert-investigation)
distinguishes observed asynchronous rule/event behavior from the unproven exact
cause of the earlier missing message.
