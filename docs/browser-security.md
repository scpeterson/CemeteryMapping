---
layout: default
title: Browser security headers and MFA verification
---

# Browser security headers and MFA verification

## Browser resource policy promotion

The December 14 follow-up promotes the reviewed resource policy to enforcement
and increases hosted-only HSTS to one day (`max-age=86400`), without
`includeSubDomains` or preload. Local HTTP omits HSTS. The implementation blocks
unlisted scripts while retaining Auth0, Turnstile, map imagery/parcels, PDF/photo
previews and same-origin/blob workers. Development retains Vite refresh and
WebSocket allowances. Inline styles remain necessary for React/MapLibre;
production scripts permit neither unsafe-inline nor unsafe-eval.

Promotion checks cover actual nginx public/protected/error responses, blocked
unlisted scripts, same-origin previews and cross-origin framing rejection.
PR #1000 is deployed to DEV, local TEST and hosted TEST at `e3be2c1`. Actual
HTTP header checks, exact-merge CI and all-three code/schema/data/media parity
passed. See the [December 14 verification record](hosted-test.md#december-14-2026-security-follow-up-deployment-and-isolated-recovery)
for recovery, access and outstanding acceptance limits. Roll back to the previous checked-in policy
through the guarded release workflow if a legitimate resource is blocked.
Browsers can retain the new host-only HSTS policy for one day.

## Initial staged policy (December 10)

The header implementation is deployed to DEV, local TEST and hosted TEST at
**0.4.0 / `306a796`**. Actual HTTP/release and exact source/schema/business/media
parity checks passed. Hosted signed-in Chrome verified 784 results, the retained
one-page deed PDF and successful Turnstile widget rendering. See the [deployment record](hosted-test.md#december-10-2026-browser-security-headers-deployed-and-alerting-prepared). The same policy builder configures Vite development/preview and the
checked-in TEST nginx headers. The nginx regression check detects drift.

| Control | Initial policy | Purpose and compatibility |
| --- | --- | --- |
| Enforced Content Security Policy | `frame-ancestors 'self'; base-uri 'self'` | Block cross-origin framing and unexpected base URLs; preserve same-origin deed PDF previews. |
| X-Frame-Options | `SAMEORIGIN` | Framing protection for browsers using the older header. |
| Resource CSP | `Content-Security-Policy-Report-Only` | Observe script, connection, image, frame and worker restrictions before enforcement. |
| Permissions-Policy | Camera and geolocation limited to self; microphone, payment and USB disabled | Preserve field photos/GPS while limiting unused capabilities. |
| Hosted HSTS | `max-age=300`, host only | Start with five minutes on hosted HTTPS. No includeSubDomains or preload; local HTTP servers omit HSTS. |
| Existing protections | nosniff, strict-origin-when-cross-origin, hosted no-store | Preserve MIME checking, referrer limits and authenticated-response cache behaviour. |

The report-only policy allows the configured Auth0 hostname, Cloudflare Turnstile,
known county/imagery origins, same-origin assets, blob PDF/photo previews and
same-origin/blob workers. Inline styles remain available for React/MapLibre.
Development additionally permits Vite's inline refresh script and WebSocket
connection; the production policy does not include those development allowances.
No broad resource policy is enforced yet. Report-only violations appear in browser
console/events; there is no remote CSP collector or claim of server-side alerting.

`shared/browserSecurityHeaders.mjs` is authoritative. For another hosted
environment or a changed Auth0 domain, regenerate/review that environment's nginx
values and test its actual origins. Do not copy TEST's hostname/domain blindly.

## Verification and promotion

- `npm run test:security-headers` starts an isolated pinned nginx container and
  checks headers on HTML, assets, protected API/media and error responses.
- Browser tests verify response headers, same-origin previews, cross-origin
  framing rejection and that resource CSP remains observational. Chromium and
  real Safari/iPhone WebKit are covered.
- Run map, deed-preview, sign-in, request-access/Turnstile and built offline-shell
  checks. Real CAPTCHA completion still requires the operator's action-time
  confirmation; observing widget loading does not submit an access request.
- Review browser console/events on real signed-in flows before promoting the
  resource policy to enforcement. Resolve legitimate origin/worker needs first;
  do not solve warnings by adding wildcard script permissions or unsafe-eval.
- Keep HSTS at five minutes for this initial rollout. A later reviewed change can
  increase its lifetime after sustained HTTPS and recovery verification. Do not
  enable includeSubDomains/preload without reviewing every affected hostname.

Rollback restores the previous checked-in nginx configuration and reloads nginx
only after `nginx -t`, or uses the guarded release rollback. A browser can retain
the initial HSTS policy for up to five minutes; keep HTTPS and certificate
validation working. Local headers follow the prepared Vite release after restart.

## Administrator MFA review: December 10, 2026

Read-only browser verification confirmed enrolled administrator MFA for
**Cloudflare dashboard, GitHub, DigitalOcean and Auth0**. The operator completed
DigitalOcean authenticator enrollment directly; subsequent readback showed the
Authenticator App and Disable 2FA control. No setup secrets, authentication codes
or recovery codes were collected or changed by the assistant.

These administrator accounts are distinct from ordinary application users.
Cloudflare **Access independent MFA is not enabled**: all organization MFA
methods were off and the TEST application's MFA panel explicitly reported it
was not turned on. TEST uses One-time PIN with a 24-hour application session;
its Allow policy retains the managed approved-users group and administrator
recovery email. This review did not change that policy or its session duration.

## Cloudflare Access MFA rollout checklist

1. Keep a working Cloudflare administrator session and independent recovery
   access. Confirm the approved-users group, application/policy association,
   public request-access exceptions and current session settings.
2. In Access settings, review the current organization settings. Enable agreed
   authenticator methods (TOTP, security key and/or biometrics) while leaving
   organization-wide enforcement off during enrollment. Record the actual
   configuration; preserve unrelated applications and policies.
3. Have approved TEST users enroll their own factors through the App Launcher's
   Account page (`https://<team-domain>.cloudflareaccess.com/AddMfaDevice`).
   Users perform credential enrollment themselves and retain recovery access
   privately. Dashboard MFA enrollment is not Access MFA enrollment.
4. Confirm enrollment and recovery for affected users before requiring MFA on
   TEST. Review the TEST application's and matching policy's overrides; a
   Disable MFA override can defeat an assumed organization requirement.
5. Pilot enforcement on hosted TEST using the existing approved-user scope,
   then perform fresh ordinary-user login and deactivation/reactivation checks.
   Verify public access requests, operator recovery and explicit session/token
   revocation procedures. Never broaden Allow rules to get a test to pass.
6. Record observed results and remaining limits before planning STAGE/PROD.
   Keep independent Access MFA and Auth0 application-user MFA decisions explicit
   to avoid unexpected duplicate prompts. This checklist is not activation evidence.

References: [Cloudflare independent MFA](https://developers.cloudflare.com/cloudflare-one/access-controls/access-settings/independent-mfa/),
[MFA precedence](https://developers.cloudflare.com/cloudflare-one/access-controls/policies/mfa-requirements/),
[Auth0 administrator MFA](https://support.auth0.com/center/s/article/Requiring-MFA-for-Tenant-Dashboard-Members).
See [ADR 0229](adr/0229-staged-browser-security-headers.md).
