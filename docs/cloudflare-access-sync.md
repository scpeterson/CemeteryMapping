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

## Environment setup matrix

Each environment that uses Cloudflare Access needs its own one-time group/policy
setup and server-side secret installation. The application synchronizes approved
active users after activation; it does not create its own Cloudflare token,
group or application policy. If STAGE or PROD will not use an Access gateway,
leave synchronization disabled and document that deployment decision instead.

| Setting | Hosted TEST | STAGE | PROD |
| --- | --- | --- | --- |
| `APP_ENV` | `test` | `stage` | `prod` |
| Protected application hostname | `test.nhcemeteries.org` | **TBD at provisioning** | **TBD at provisioning** |
| Exact dedicated group name | `CemeteryMapping TEST approved users` | `CemeteryMapping STAGE approved users` | `CemeteryMapping PROD approved users` |
| `CLOUDFLARE_ACCESS_ACCOUNT_ID` | Account owning the TEST Access application/group | Account owning the STAGE application/group; record at provisioning | Account owning the PROD application/group; record at provisioning |
| `CLOUDFLARE_ACCESS_GROUP_ID` | Configured TEST group UUID | New STAGE group UUID; **TBD** | New PROD group UUID; **TBD** |
| Separate API token name | `CemeteryMapping hosted TEST Access sync` | `CemeteryMapping STAGE Access sync` | `CemeteryMapping PROD Access sync` |
| Backend secret location | `/srv/nhcemeteries/app/deploy/test/runtime.env` (mode `0600`) | Protected backend runtime file or secret-manager entry; **TBD at provisioning** | Protected backend runtime file or secret-manager entry; **TBD at provisioning** |
| Deployment/secret reload procedure | Hosted TEST release procedure; recreate API after environment-file changes | Record STAGE deployment and secret-reload commands before activation; **TBD** | Record PROD deployment and secret-reload commands before activation; **TBD** |
| Activation status | Enabled and verified December 10, 2026 | Not provisioned/verified; start disabled | Not provisioned/verified; start disabled |

The exact group name comes from `APP_ENV`; do not substitute TEST's name in a
STAGE or PROD configuration. Environments may use the same Cloudflare account,
but **never share a managed group, group UUID or API token** between their
workers. Each worker replaces its group's membership from its own database.
Tokens are account-scoped; separate tokens support independent rotation and
revocation, not a claim of group-level Cloudflare credential isolation. Never
copy TEST's token or runtime file into another environment.

### Provisioning and promotion checklist

1. Decide whether the environment uses Cloudflare Access. Before activation,
   replace every relevant **TBD** above with reviewed hostname, account/group
   references, protected secret location and environment-specific deployment /
   secret-reload instructions. Keep secret **values** out of this documentation.
2. Adapt [steps 1–5 below](#one-time-hosted-test-setup) to that environment: preserve
   operator access, create the exact dedicated group, attach it only to the
   intended application's Allow policy, create a separate account-scoped token
   with group read/write permission, and securely install all four
   `CLOUDFLARE_ACCESS_*` settings with `CLOUDFLARE_ACCESS_SYNC_ENABLED=false`.
   TEST's host path and Docker commands are examples for TEST only; do not assume
   STAGE/PROD use the same host, directory or container layout.
3. Deploy the approved release with migration 528 and restricted API grants.
   Review that environment's complete active-account list; the first run
   reconciles all of those accounts. Enable synchronization and reload its
   backend secret environment using the recorded deployment procedure.
4. Verify synced status and exact group membership, approval, deactivation,
   reactivation, application authorization, operator access, public request-form
   reachability and System events. Use a controlled disposable identity to test
   fresh gateway admission/denial with **no independent manual Allow rule**;
   existing gateway sessions can persist until refresh. Retain existing
   operator allowances separately. Record any uncompleted checks explicitly.
5. Document the environment, exact deployed revision/migration, activation time,
   verification results, recovery locations and token rotation date (not token
   value). Complete STAGE before PROD, following the
   [promotion workflow](operator-workflows.md#test-to-stage) and
   [production checklist](auth0-production-checklist.md#cloudflare-access-gateway).

This is a one-time bootstrap per environment. Subsequent releases should preserve
its protected configuration. Expiring/rotated tokens, changed target resources
or server replacement require a reviewed secret/configuration update and reload.
Application approval does not eliminate that operational credential maintenance.

## One-time hosted TEST setup

Follow these steps for **hosted TEST only**, protecting `test.nhcemeteries.org`.
Keep the existing administrator allowance in place throughout setup. Merging the
implementation or these instructions does not deploy or activate synchronization.

### 1. Record the existing policy and account ID

1. Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/) and select
   the account containing `nhcemeteries.org`.
2. Open **Zero Trust → Access controls → Applications** and select the protected
   application for `test.nhcemeteries.org`. Save a rollback copy or screenshots of
   its current policies, including existing Include/Require/Exclude rules and
   administrator allowances.
3. Copy the **Account ID**. Dashboard search supports **Copy account ID**. Use the
   account ID, not the zone ID; see [Cloudflare's account ID instructions](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/).

### 2. Create the dedicated Access rule group

1. Go to **Zero Trust → Access controls → Policies → Rule groups → Add a group**.
2. Name it exactly **`CemeteryMapping TEST approved users`**. The name is checked
   by the worker. Do not reuse an administrator group or share this group with
   another database/environment.
3. Add one initial rule:

   | Rule type | Selector | Value |
   | --- | --- | --- |
   | Include | Emails | Your existing approved, active administrator email |

4. Leave **Require** and **Exclude** empty. Do not make this the default group.
   Save it. Use an exact email, not an email domain or Everyone rule.
5. Record the **group UUID**, distinct from the policy/application ID. Copy it
   from the group details if available; if it is not exposed clearly, retrieve
   the exact named group using the API after the token is installed.

The application owns the group's entire email membership and will replace this
initial list with all active application accounts. Separate administrator access
remains in the existing policy. See [Cloudflare rule groups](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/groups/).

### 3. Attach the group to the TEST Allow policy

1. Return to the application protecting `test.nhcemeteries.org` and edit its
   existing **Allow** policy.
2. Add an additional **Include** rule using selector **Rule groups** and value
   **CemeteryMapping TEST approved users**. This adds another way to satisfy the
   policy's inclusion rules; do not add it as a Require rule.
3. Retain authentication settings, existing Require/Exclude rules and deliberate
   administrator email allowances. Keep public access-request exceptions
   unchanged. Check whether a reused policy also applies to other applications
   before editing it; the managed group must authorize only the intended TEST
   application.
4. Save. If a new policy is necessary, create a reusable policy and attach it to
   the TEST application. See [Cloudflare policy management](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/policy-management/).

### 4. Create the API token

1. Open [My Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens),
   select **Create token**, then **Create Custom Token** or **Start from scratch**.
   In the newer Settings view, use **User settings → API credentials → API tokens**.
2. Name the token **`CemeteryMapping hosted TEST Access sync`**.
3. Create an **Account** permission policy, including only the specific account
   recorded in step 1. Do not select all accounts or use the zone ID.
4. Select **Access: Groups → Edit** if available. The API permission name is
   **Access: Groups Write**. If only the older combined permission is offered,
   select **Access: Organizations, Identity Providers, and Groups → Edit**.
   Edit supplies group read/write access. No DNS or application-policy editing
   permission is needed. The token is account-scoped; the application's ID/name
   checks constrain its writes to the configured group.
5. Choose an expiration you can maintain, for example **90 days**, and record
   the rotation date securely. Optional client-IP restrictions must use the
   hosted server's verified outbound IP; an incorrect restriction blocks sync.
6. Review the summary and create the token. Save the secret immediately in your
   password manager; Cloudflare displays it only once.

**Never paste the token into chat, a PR, screenshots or logs.** Do not use a global
API key. See [token creation](https://developers.cloudflare.com/fundamentals/api/get-started/create-token/)
and [accepted group-update permissions](https://developers.cloudflare.com/api/resources/zero_trust/subresources/access/subresources/groups/methods/update/).

### 5. Install the server-side configuration, initially disabled

Using a secure server-side editor, preserve existing entries and add these to
**`/srv/nhcemeteries/app/deploy/test/runtime.env`** on hosted TEST:

```dotenv
CLOUDFLARE_ACCESS_SYNC_ENABLED=false
CLOUDFLARE_ACCESS_ACCOUNT_ID=<account ID from step 1>
CLOUDFLARE_ACCESS_GROUP_ID=<group UUID from step 2>
CLOUDFLARE_ACCESS_API_TOKEN=<token secret from step 4>
```

Keep the file mode at **`0600`** and restrict access to the host administrator.
Keep the token out of Git, frontend/VITE configuration and shell commands/history.
Leave synchronization disabled until deployment and the active-user review are
complete. Share only the account ID, group UUID and confirmation of the protected
server file location when handing off deployment; never share the token itself.

### 6. Deploy and activate

1. Review all active application accounts before enabling. The first run includes
   **all active accounts**, including existing users, not just newly approved
   applicants. Use a distinct group for each environment.
2. Follow the [hosted TEST deployment procedure](hosted-test.md) to deploy the
   release containing PR #972, migrate through **528-cloudflare-access-sync** and
   refresh restricted API-role grants. Startup requires the new schema even
   when synchronization is disabled. Do not perform a new-user approval trial
   until the candidate application/database health checks pass.
3. In the protected runtime file, change `CLOUDFLARE_ACCESS_SYNC_ENABLED` to
   `true`. Enabled startup rejects incomplete credentials or invalid IDs.
4. From the hosted deployment directory, recreate the API container:

   ```bash
   cd /srv/nhcemeteries/app/deploy/test
   docker compose up -d --no-deps --force-recreate api
   ```

   A plain container restart does not reload `runtime.env`. This configuration
   change does not require a separate frontend rebuild once the PR #972 release
   has been deployed.
5. In hosted TEST, open **Admin → Users → Cloudflare Access**, choose **Retry
   Cloudflare synchronization**, and wait for **synced**. Confirm the dedicated
   group's emails match the reviewed active-account list. In **System events**,
   filter source `cloudflare-access-sync` and confirm a succeeded outcome.

### 7. Verify approval, deactivation and reactivation

Use a separate test email you control, not your administrator account. Ensure it
is not already admitted by another manual email/domain/group Allow rule. Retain
your normal administrator browser session throughout the trial.

1. Use the Cloudflare policy tester, when available, to check a known approved
   email and an unapproved email. Confirm the unapproved email has no unintended
   alternate allowance. Check that the public access-request form still loads.
2. Submit an access request with the test email. Confirm a pending request alone
   does not add the email to the managed group. Approve it through the normal
   active-user workflow, assign the intended cemetery/role, and save.
3. Wait for **synced**, then confirm the email appears in the dedicated group
   without manually adding it. Complete Auth0 password setup if needed.
4. In a separate/private browser session, perform fresh Cloudflare and
   application sign-in. Confirm only the approved cemetery/role is available.
5. Deactivate the test account. Confirm its next protected application API use
   is denied, including with its existing valid application session. Wait for
   **synced**, then confirm the email disappears from the managed group.
6. Verify a fresh gateway authentication attempt no longer qualifies under the
   managed group. Cloudflare policy propagation/session refresh can delay this;
   group removal does not immediately revoke existing Cloudflare sessions.
   Distinguish this delay from an independent Allow rule still admitting it.
7. Reactivate the account, wait for **synced**, and confirm the email returns and
   fresh sign-in works. Deactivate the disposable account again when finished,
   confirm final group removal, and retain its audit history.

Record the deployed revision, verification date/time, sync status, group
membership readback, fresh sign-in/denial outcomes and System event references.
Keep token values, authentication codes and session credentials out of evidence.
If synchronization fails, review its safe error/status and correct the token,
account/group IDs or group shape before retrying. Approval/deactivation remains
saved; do not recreate the account or approve the request again.

### 8. Complete the allowlist transition

After successful verification, review and remove obsolete individual allowances
for ordinary users from the old manual policy. Otherwise, those rules can
continue allowing gateway access independently after managed-group removal.
Retain documented operator/break-glass allowances and verify administrator access
again. The worker never edits policies or other groups.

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

**Hosted TEST was deployed and activated on December 10, 2026**, at
0.4.0 / `baa797b9c72ee468cdeb45135562b436ebd8e1a3`, with migration 528.
Live worker/API readback verified automatic group additions on approval,
removal on deactivation and restoration on reactivation. The disposable account
was left inactive. Final health was ok and the managed group matched all four
active application accounts with synchronization enabled/synced.

A fresh user-assisted Cloudflare/Auth0 login also passed, confirming the existing
account's Power user / Trinity scope and record access. At that verification,
the account still had a manual gateway allowance, so group-only fresh admission/revocation was not
independently tested. Synthetic authorization checks ran after the JWT-validation
boundary, not through a real synthetic Auth0 login. The external county parcel
layer warning remained after retry. See the [deployment evidence and limits](hosted-test.md#december-10-2026-baa797b-deployment-and-cloudflare-access-activation).
DEV and local TEST were not deployed or resynchronized by this hosted rollout.

Later on December 10, release **46ded80** was deployed to all three environments.
The three ordinary-user manual email allowances were removed after confirming
the managed group matched all four active users. Saved-policy readback retained
only that group and administrator recovery; the policy tester allowed its three
available last-seen identities. Hosted synchronization remains enabled/synced;
local synchronization remains disabled. This did not repeat a fresh ordinary-user
OTP/Auth0 login or deactivate a real user. See the
[completed transition and verification record](hosted-test.md#december-10-2026-runtime-security-maintenance-and-access-cleanup).

For rollback, set `CLOUDFLARE_ACCESS_SYNC_ENABLED=false` in the protected runtime
file and **recreate** the API container using the command in step 6; a plain
restart does not reload that file. Queued work remains durable. Restore the
reviewed policy/manual allowlist if needed.
Keep migration 528 while running this API version. To roll back the migration,
stop the worker/API first and deploy the previous API version together with the
schema rollback; never drop the outbox underneath a running worker.
