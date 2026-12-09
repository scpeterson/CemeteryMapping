---
layout: default
title: Cloudflare Access synchronization
---

# Cloudflare Access synchronization

Automatic synchronization replaces the manual gateway allowlist step after an
administrator saves an approved active application user. It is **disabled by
default** and requires the one-time hosted setup below. Local DEV/TEST do not need
a Cloudflare gateway or token. Auth0 invitations and application cemetery roles
continue to work independently.

## One-time hosted setup

1. In the correct Cloudflare account, inspect the Access application and existing
   Allow/Block policies for the target hostname. Export a rollback copy of the
   policies and review the existing allowlist. Retain a separately managed
   administrator allowance so a configuration error cannot lock out operators.
2. Create a **dedicated Access group** named exactly
   `CemeteryMapping TEST approved users` for hosted TEST (use `DEV`, `STAGE` or
   `PROD` to match `APP_ENV` elsewhere). It must not be the default group or shared
   with another environment. Use exact email Include rules only; no Require or
   Exclude rules. The worker owns the entire membership of this group.
   For an initially empty group, use Include Everyone **and Exclude Everyone**
   together: this deliberately matches nobody. Never use Include Everyone alone.
3. Reference this group in the protected application's Allow policy as an
   additional Include rule, retaining the existing gateway authentication and
   other restrictions. Keep the public request-form exceptions unchanged. For a
   new policy use Cloudflare's reusable policy API, then attach it to the app.
4. Create a server-side API token scoped to the intended account with Access
   group read/write permissions. Do not use a global API key, put the token in
   frontend/VITE variables, commit it, or paste it into chat. Set these in the
   protected API runtime secret environment (hosted TEST: `deploy/test/runtime.env`,
   mode `0600`, on the server):

   ```dotenv
   CLOUDFLARE_ACCESS_SYNC_ENABLED=true
   CLOUDFLARE_ACCESS_ACCOUNT_ID=<account ID>
   CLOUDFLARE_ACCESS_GROUP_ID=<dedicated Access group UUID>
   CLOUDFLARE_ACCESS_API_TOKEN=<server-side secret>
   ```

5. Deploy the application, migrate through **528-cloudflare-access-sync**, and
   refresh restricted API-role grants with the existing deployment procedure.
   Restart/recreate the API to load the secret environment. Startup rejects an
   enabled integration with incomplete credentials or invalid IDs. Startup also
   requires the new database schema even when synchronization is disabled.
6. Under **Admin → Users → Cloudflare Access**, check status, then choose
   **Retry Cloudflare synchronization** to request immediate reconciliation.
   The first run includes **all active application accounts**, including existing
   accounts; it does not require a new access request. Check that these are the
   intended users before enabling. Use the Cloudflare policy tester for approved
   and unapproved emails, then verify fresh gateway/application sign-in.
7. After successful reconciliation, review and remove obsolete individual user
   Include rules from the old manual allowlist. An independent Allow rule can
   continue granting gateway access after removal from the managed group.
   Retain deliberate operator/break-glass allowances separately and document
   them. The worker never edits policies or other groups.

Current references: [Access group API](https://developers.cloudflare.com/api/zero-trust/access/rule-groups/methods/update/),
[Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/).

## Approval, deactivation and recovery

Saving a user and approving their access request remain one database transaction.
A database trigger queues a durable revision on account creation, deletion, email
change or active-status change. Rollback also rolls back the queued revision.
The background worker checks every two seconds, reads current active accounts,
serializes writes across API replicas using a PostgreSQL advisory lock, and
reconciles only the dedicated group's exact email rules. It reads back the group
before reporting success. Edits arriving during a run remain queued for another
run. A restart or ambiguous HTTP response safely replays current desired state.

The Users panel reports **pending**, **synced**, **failed**, or **disabled** for the
managed group as a whole. Failure does not undo approval or deactivation. Failed
runs retry after 10 seconds with exponential backoff capped at five minutes.
**Retry Cloudflare synchronization** queues an immediate attempt. Successful
runs reconcile again every five minutes to detect membership drift. Safe outcome
messages and administrator retry identity appear in **System events**, source
`cloudflare-access-sync`; existing account changes retain their normal audit log.
Tokens, upstream response bodies and full email lists are not logged.

Deactivation blocks authenticated application API access immediately, including
with an existing valid Auth0 token. Removing the email from the Cloudflare group
is asynchronous and does **not** revoke existing Cloudflare sessions immediately;
policy propagation/session refresh can delay the gateway effect. Separately
managed administrator allowances remain independent. Reactivation re-adds the
email. Changing email removes the old address and adds the current one. Auth0
identity/email management is a separate operation.

The worker refuses a group whose ID/name does not match configuration, that is
default, or that contains non-email or unexpected Require/Exclude rules. Resolve
the configuration before retrying; do not point it at an existing administrator
group. After changing target account/group, status remains pending until readback
of the new target succeeds. Use a distinct group for each database/environment.

## Validation and rollout status

Implementation checks use a disposable PostgreSQL database and simulated
Cloudflare HTTP responses, not live gateway changes. They cover atomic request
approval, failed approval, immediate application authorization denial after
deactivation, removal/re-addition, email changes, failure/backoff/manual retry,
readback mismatch, idempotent replay, cross-replica locking, queued concurrent
edits, administrator-only endpoints, safe error messages and status/retry UI at
390px and 1280px. Local validation passed **967 server/operator tests**, the
**two PostgreSQL integration scenarios** under both the migration administrator
and restricted API role, and **six Chromium browser tests** (new status/retry
checks plus existing profile/user-management regressions). Migration 528 rollback
and reapply, lint, TEST build and the Jekyll documentation build also passed.

**Live activation and fresh gateway sign-in verification remain pending.** No
Cloudflare API token was available during implementation. Creating/attaching the
group, installing the secret and deploying the application are still required;
merging the code alone does not enable automation in hosted TEST. Existing DEV,
local TEST and hosted TEST services/data are not changed by these isolated checks.

For rollback, set `CLOUDFLARE_ACCESS_SYNC_ENABLED=false` and restart the API; queued
work remains durable. Restore the reviewed policy/manual allowlist if needed.
Keep migration 528 while running this API version. To roll back the migration,
stop the worker/API first and deploy the previous API version together with the
schema rollback; never drop the outbox underneath a running worker.
