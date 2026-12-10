---
---

# Auth0 Production Checklist

Use this checklist when preparing a production Cemetery Mapping deployment. The application already supports Auth0 production mode; production setup is mostly tenant configuration, environment variables, and user mapping.

## Auth0 Tenant

- Create or select the production Auth0 tenant.
- Keep production separate from DEV, TEST, and STAGE tenants unless there is a documented operational reason to share one.
- Record the production tenant domain:

```text
<your-auth0-prod-tenant>.auth0.com
```

## API Resource Server

- Create an Auth0 API for the production Cemetery Mapping API.
- Set the API identifier. This value becomes `AUTH0_AUDIENCE` and `VITE_AUTH0_AUDIENCE`.
- Enable RBAC.
- Enable adding permissions to access tokens.
- Add these API permissions:
  - `read:cemetery`
  - `write:cemetery`
  - `read:deeds`
  - `write:deeds`

## Auth0 Roles

Create these Auth0 roles:

- `reader`
- `power-user`
- `cemetery-admin`
- `admin`

Assign permissions:

- `reader`: `read:cemetery`
- `power-user`: `read:cemetery`, `write:cemetery`, `read:deeds`, `write:deeds`
- `cemetery-admin`: `read:cemetery`, `write:cemetery`, `read:deeds`, `write:deeds`
- `admin`: `read:cemetery`, `write:cemetery`, `read:deeds`, `write:deeds`

You can configure the API permissions and roles with the existing setup script:

```bash
AUTH0_DOMAIN=<your-auth0-prod-tenant>.auth0.com \
AUTH0_AUDIENCE=<prod-api-identifier> \
AUTH0_MANAGEMENT_CLIENT_ID=<machine-to-machine-client-id> \
AUTH0_MANAGEMENT_CLIENT_SECRET=<machine-to-machine-client-secret> \
npm run auth0:configure
```

The machine-to-machine client needs `read:resource_servers`, `update:resource_servers`, `read:roles`, `create:roles`, and `update:roles`.

## SPA Application

- Create a production Single Page Application in Auth0 for the React frontend.
- Record the production SPA client ID. This value becomes `VITE_AUTH0_CLIENT_ID`.
- Configure allowed callback URLs for the production site URL.
- Configure allowed logout URLs for the production site URL.
- Configure allowed web origins for the production site URL.
- If the Auth0 dashboard requires authorizing the SPA for the API, authorize it for the production API identifier.

## Production Environment Variables

Set server-side values:

```bash
AUTH_MODE=auth0
AUTH0_DOMAIN=<your-auth0-prod-tenant>.auth0.com
AUTH0_AUDIENCE=<prod-api-identifier>
```

Set frontend build/runtime values:

```bash
VITE_AUTH0_DOMAIN=<your-auth0-prod-tenant>.auth0.com
VITE_AUTH0_CLIENT_ID=<prod-spa-client-id>
VITE_AUTH0_AUDIENCE=<prod-api-identifier>
VITE_AUTH0_SCOPE="read:cemetery write:cemetery read:deeds write:deeds"
```

Optional Admin UI Auth0 user provisioning:

```bash
AUTH0_MANAGEMENT_CLIENT_ID=<machine-to-machine-client-id>
AUTH0_MANAGEMENT_CLIENT_SECRET=<machine-to-machine-client-secret>
AUTH0_MANAGEMENT_CONNECTION=Username-Password-Authentication
AUTH0_PASSWORD_RESET_CLIENT_ID=<prod-spa-client-id>
```

The Management API client needs `read:users` and `create:users` for user lookup/create workflows.

## Administrator MFA and browser policy

Review the [administrator MFA evidence and Access enrollment checklist](browser-security.md#administrator-mfa-review-december-10-2026).
Administrator/dashboard MFA and application-user MFA are separate controls.
Verify each environment's headers and identity origins before promotion; the
resource CSP starts in report-only mode and hosted HSTS starts at five minutes.
Do not assume an Allow policy or a synced group proves MFA enforcement.

## Cloudflare Access gateway

If PROD will use Cloudflare Access in front of the application, complete the
[environment setup matrix and provisioning checklist](cloudflare-access-sync.md#environment-setup-matrix)
in addition to Auth0 setup. Auth0 and the Cloudflare gateway are separate controls.

- Record the actual PROD hostname, owning Cloudflare account, dedicated group
  UUID, protected backend secret location and deployment/secret-reload procedure
  before enabling. These infrastructure values are pending provisioning.
- Use exact group name **`CemeteryMapping PROD approved users`** with
  `APP_ENV=prod`, a separate API token and `CLOUDFLARE_ACCESS_SYNC_ENABLED=false`
  during bootstrap. Never copy TEST/STAGE credentials or share their groups.
- Preserve operator access, review all active PROD accounts, deploy migration
  528 and the supported API, then activate and verify synchronization.
- Rehearse approval/deactivation/reactivation and fresh group-only gateway
  admission/denial in STAGE first. Record PROD acceptance results and any limits;
  an independent manual allowance can hide a managed-group failure.
- Preserve protected configuration during normal releases; record token
  expiration/rotation and recovery instructions without storing secret values.

If PROD will not use an Access gateway, leave Cloudflare synchronization disabled
and document that decision. Approved application users, Auth0 authentication and
application cemetery authorization remain required.

## Application User Mapping

Auth0 authenticates the user. Cemetery Mapping authorizes the user from local database rows.

For each production user:

- Create or invite the user in Auth0.
- Configure the intended Auth0 token/API permission context; Auth0 roles do not replace local membership authorization.
- Copy the Auth0 `user_id`, such as `auth0|abc123`.
- Create or update the local `app_users` row:
  - `external_subject` must exactly match the Auth0 `user_id`.
  - `role_name = 'admin'` grants system-wide administration; other allowed values (`reader`, `power-user`, `cemetery-admin`) are compatibility summaries.
  - `is_active` must be `true`.
- Prefer **Admin → Users → Cemetery member → Add cemetery** for non-admin accounts. At least one membership is required when creating or saving them; several are supported, with an independent role per cemetery.
- Each `app_user_cemetery_access` row needs an explicit `role_name` (`reader`, `power-user`, `cemetery-admin`) and corresponding `can_edit` (`false` for readers, `true` for editable roles). Scoped writes and deed/owner access check the target cemetery, even if another membership has a higher role. System admins do not require memberships.

## Production Database Access

- Keep the API on its service database account.
- For direct database access, create unique PostgreSQL login roles per person or automation.
- Grant those login roles through group roles that mirror the application roles:
  - `cemetery_reader`
  - `cemetery_power_user`
  - `cemetery_admin`
  - `cemetery_system_admin`
- See [Database Auditing](database-auditing.md) for the direct-access role pattern.

## Smoke Test

- Start the API with `AUTH_MODE=auth0`.
- Open the production frontend URL.
- Confirm the Auth0 sign-in screen appears.
- Create a `reader` without an assignment and confirm saving is blocked; assign one cemetery and confirm saving succeeds. Repeat the missing-assignment check when updating an account.
- Sign in as that `reader` and confirm the map opens at the preferred or first assigned cemetery, assigned cemeteries are selectable, and deed/owner sections and editing remain unavailable.
- Sign in as a `power-user` or `cemetery-admin` with cemetery access and confirm assigned cemetery edits work.
- Verify a mixed-role account (cemetery-admin in A, reader in B): it can administer A but cannot edit B, view B's deeds/owners, edit B's inspections, delete B's photos or manage B's Members/Policies. System Users and shared Lookups remain unavailable.
- Sign in as an `admin` without a preferred cemetery and confirm the initial map fits all cemeteries and user management and audit/system event tabs are visible. A preferred active cemetery sets its initial scope.
- Run the [assignment audit](hosted-test.md#cemetery-assignment-audit) after deployment or account-data restores. Correct legacy unassigned users before reactivation; the release does not backfill assignments.
- Confirm an audit event records the application user fields and database user/session fields after an edit.

## Access requests and private browsing

Production requires approved application users for all cemetery browsing. Deploy
the public request page and admin review described in [Requesting and Approving Access](access-requests.md).
Verify public form reachability separately from protected record access, configure
submission rate limiting at the edge, and test invitation delivery before launch.
