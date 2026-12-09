---
---

# Requesting and Approving Access

Cemetery records require an approved, active account with at least Read-only
access. There is no anonymous map or burial browsing in production.

## Applicant

Open `/request-access` on the application's website and provide your name, email,
cemetery of interest, and reason for access. Complete the Cloudflare verification
when shown, then submit once. If verification expires or fails, complete it again
before retrying. A temporary capacity message means you should wait and retry;
it does not mean an administrator rejected your application. An administrator must
review the request before you can sign in to view records. The confirmation is
not an approval or proof that an account exists. Existing users should contact
an administrator about access problems rather than submit another request.

Do not send a password or private documents through the form. After approval,
follow the account verification/password setup instructions sent to you, then
return to the application's sign-in page.

## Administrator

1. Sign in as a global Admin and open **Admin → Users**. Check **Access requests**;
   the application does not currently email administrators about new requests.
2. Read the submitted details. Use **Reject request** for an unwanted request,
   or **Set up user** to populate the user form. New applicants default to
   **Read-only**; choose higher privileges only deliberately. Under **System
   access**, use **Cemetery member** and **Add cemetery** for each approved
   membership, choosing its role independently. Every non-admin applicant needs
   at least one membership, including Read-only users; system admins are exempt.
   Saving without a required assignment is blocked before
   automatic Auth0 provisioning or request approval.
3. Keep the request's email and **Active user** enabled. Leave Auth0 user ID blank
   to use the configured find/create workflow, or enter the verified identity
   from the correct environment's Auth0 tenant if provisioning is manual.
4. Choose **Save user**. The application saves the user and approves the request
   together. A failed save leaves the request pending. **New user** exits the
   selected request without approving it.
5. Confirm password setup/invitation delivery. Automatic invitations require
   `AUTH0_PASSWORD_RESET_CLIENT_ID` and working Auth0 email delivery. Finding an
   existing identity does not resend an invitation; arrange a password-reset
   email when needed. A failed save after Auth0 creation can leave an identity
   without application access until you retry successfully.
6. Check **Admin → Users → Cloudflare Access**. With
   [automatic synchronization configured](cloudflare-access-sync.md), the saved
   active user is queued for gateway access automatically. Wait for **synced**
   before notifying the user. If synchronization is disabled, follow the manual
   allowlist steps below. A failed sync can be retried without re-approving or
   recreating the account.

### Add an approved user to the hosted TEST Cloudflare allowlist

Hosted TEST uses Cloudflare Access as a gateway in front of the application.
These manual steps apply while automatic synchronization is disabled; see
[setup and recovery](cloudflare-access-sync.md) for automated approval/deactivation.
The request form is publicly reachable, but an approved user must also be on
the Cloudflare Access allowlist before they can use the protected application.

1. Sign in to the Cloudflare dashboard with an account that can manage the
   hosted TEST Access application.
2. Open **Zero Trust → Access controls → Applications**.
3. Select the self-hosted application for `test.nhcemeteries.org`.
4. Open its **Policies** and choose **Configure** on the existing **Allow**
   policy.
5. Add an **Include** rule with selector **Emails** and enter the user's exact
   email address. Use **Emails**, not **Emails ending in**, for an individual
   user.
6. Save the policy. Check the policy order for any higher-priority Block or
   Exclude rule that could override the new allowance.
7. Use the Cloudflare policy tester, when available, to test the user's exact
   email before asking them to sign in.

Cloudflare Access and the application account are separate controls. Adding an
email to Cloudflare allows the user through the gateway; it does not approve
the application request or create an application account. See Cloudflare's
[Access policies](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/)
and [policy management](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/policy-management/)
documentation for the current dashboard terminology and policy tester.

### New-user sign-in and email verification

After an administrator approves the request and saves the new active user, the
application provisions or finds the user's identity in the environment's Auth0
tenant. A new user is prompted to create their account or set up a password,
then must use the verification or password-setup link sent to their email
address. They should complete that email step before returning to the hosted
TEST sign-in page.

The administrator should confirm that the setup email was delivered. If the
application found an existing Auth0 identity, it does not automatically resend
an invitation; arrange a password-reset or verification email when needed. The
user still needs both a verified Auth0 identity and an active application user
record with the required cemetery assignment.

The queue shows pending/hourly counts and warns at 80% of capacity. Check this regularly during onboarding.
The queue shows the oldest 200 pending requests; refresh after reviewing them to
load more. Reviewed requests remain stored for accountability. A repeat public
submission never overwrites a request or reopens a rejected request. If you
reconsider a rejection, provision the user through normal Admin → Users setup;
that does not rewrite the historical rejection.

## Hosting and release requirements

Apply migration 416 and rerun API database grants before restarting the API.
Deploy the API and frontend together. The public route is `/request-access`
(and `/request-access/`); the public POST endpoint is `/api/access-requests`.
Serve the SPA entry and its static assets for the public page. No public cemetery
lookup is needed because cemetery interest is entered as text.

Configure hosting so an unauthenticated browser can reach that page and submit
its form. If a gateway protects the host, arrange narrowly scoped routing for
this page, its assets, and the submission endpoint; do not broadly expose
`/api/*` or `/media/*`.

Apply migration 438 before releasing abuse protection. Create a managed Turnstile
widget for the request form and configure:

- Frontend build: `VITE_TURNSTILE_SITE_KEY` (public key). Hosted TEST also sets `VITE_TURNSTILE_REQUIRED=true`; STAGE/PROD always require the widget.
- Protected API runtime: `TURNSTILE_SECRET` and `TURNSTILE_HOSTNAMES` (comma-separated exact frontend hostnames).
- Hosted TEST allowlist: `test.nhcemeteries.org`; PROD: `nhcemeteries.org`. Do not include local domains or test keys in hosted API configuration.
- The supplied loopback Nginx/Tunnel deployment sets `ACCESS_REQUEST_TRUST_PROXY=loopback`; Nginx overwrites `X-Access-Request-IP`. Never enable this behind an externally exposed origin or a proxy that preserves client-supplied headers.

Hosted TEST with Auth0, STAGE and PROD reject unverified submissions even when configuration
is missing. Local DEV without a secret, and local TEST with authentication disabled and no Turnstile secret
can use the form without a widget; browser CI exercises it using an offline mock.
Turnstile scripts/frames need access to `https://challenges.cloudflare.com` if
adding a Content Security Policy. The normal map does not load the widget script.

Limits: 20 attempts per visitor and 100 total per API process per ten minutes;
Nginx five per visitor per minute (burst five), 30 total per minute (burst ten);
100 new stored requests per rolling hour and 200 pending across all instances.
API rate/capacity limits return 429 with Retry-After. A busy database lock asks
for a five-second retry; full queue/hourly capacity asks for one hour. Nginx can
return 429 before the API and does not currently add a Retry-After header.
Reviewing pending requests frees queue
space, while the hourly count naturally ages out. Already stored requests remain
available for review. The database-backed limits survive API restarts.

Since November 9, 2026, the Cloudflare edge also blocks a client IP for 10 seconds
when it exceeds 5 requests in 10 seconds to the exact `/api/access-requests` path.
This Free-plan rule applies across the `nhcemeteries.org` zone, including TEST,
and to all methods on that path. It does not match the `/request-access` page or
its assets. Enforcement can lag the threshold; the origin limits remain required.
See the [saved rule and verification record](hosted-test.md#november-9-2026-cloudflare-burst-protection)
for the rule ID, real Turnstile submission, bounded burst test and recovery steps.

Monitor Cloudflare rate-limit events, the admin queue warning, Nginx 429 counts,
and Turnstile Analytics. Distinguish Cloudflare rate-limit pages from origin 429
responses before changing thresholds. If the edge rule blocks legitimate traffic,
follow the runbook's recovery steps for that named rule while retaining Turnstile,
Access and all origin limits. No
per-rejection database logs or automatic emails are created. At release, submit
one real verified request, check that its token cannot be replayed, and confirm
missing/forged tokens produce no database rows.

In a signed-out browser, verify the page loads, a request succeeds, and cemetery,
search, photo, and admin endpoints still deny access. Then review a test request
and verify an approved Read-only account can browse while edits and deed/owner
information remain restricted.

For hosted TEST routing, tester assignments, and preservation of TEST users during
DEV data refreshes, see [Hosted TEST](hosted-test.md).
See [ADR 0076](adr/0076-public-access-requests.md) and [ADR 0088](adr/0088-access-request-abuse-protection.md).

## Deployed verification status — October 10, 2026

Hosted TEST has the real widget and protected runtime secret installed. Full CI,
an isolated index-migration rehearsal, missing/forged-token rejection, anonymous
private/admin endpoint denial, and a controlled burst returning 429 passed. A
fresh real token successfully submitted a synthetic request; the request was
subsequently rejected without granting account access.

Live replay rejection remains unverified: automatic approval review blocked
exporting the captured token for the check. Automated tests cover replay failure,
but are not evidence of live single-use validation. Complete that check using a
trusted test client that keeps the token in memory and sends it only to the
protected endpoint; never print tokens or the widget secret into logs or chat.
This deployment did not verify a new Auth0 login or invitation-email delivery.
Production hostname configuration is documented, but this is not a PROD deployment.

See the [security deployment record](hosted-test.md#october-10-2026-security-deployment)
for the hosted release and migration scope.
