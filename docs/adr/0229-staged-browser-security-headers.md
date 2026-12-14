---
layout: default
title: ADR 0229 — Staged browser security headers
---

# ADR 0229 — Staged browser security headers

Status: Accepted; initial staged deployment December 10, 2026; reviewed resource
CSP promoted to enforcement and hosted-only HSTS increased to one day in all
three active environments December 14, 2026 (PR #1000).
HTTP/release/parity and hosted signed-in/PDF/widget browser verification passed.

## Decision

Enforce same-origin framing and base-URL restrictions, preserving authenticated
blob PDF previews. Send a separate report-only resource CSP before enforcing
script/connection/worker restrictions. Share the policy builder between Vite and
nginx and check actual pinned-nginx responses in CI, including protected/error
responses. Permit field camera/GPS only from self and disable unused microphone,
payment and USB capabilities. Preserve existing no-store, nosniff and referrer
controls. Start hosted-only HSTS at 300 seconds without includeSubDomains/preload.

## Verification and consequences

Chromium, Safari and iPhone WebKit checks cover same-origin previews, rejected
cross-origin framing and report-only behaviour. Map, deed and built offline
regressions passed locally. Inspect real Auth0, Turnstile and signed-in flows
before promoting the resource CSP or HSTS lifetime. Browser console/events are
the observation mechanism; no CSP report collector is activated.

Administrator MFA was verified separately for Cloudflare dashboard, GitHub,
DigitalOcean and Auth0. Cloudflare Access independent MFA remains an explicitly
unactivated, enrollment/recovery-gated follow-up. See the
[browser policy and MFA checklist](../browser-security.md).

PR #981 deployed as **306a796**. Final-head and post-merge CI passed all 11 jobs,
including 55 Safari/iPhone checks without individual retries. The initial Linux
nginx test-fixture permission issue was fixed before merge. See the
[deployment results and limits](../hosted-test.md#december-10-2026-browser-security-headers-deployed-and-alerting-prepared).


The [December 14 deployment and verification record](../hosted-test.md#december-14-2026-security-follow-up-deployment-and-isolated-recovery) supersedes the initial report-only resource policy and five-minute HSTS settings. MFA remains deferred.
