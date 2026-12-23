---
---

# ADR 0189: Retry only transient startup failures and cancel abandoned loads

- Date: 2026-10-30
- Status: Accepted

## Decision

Only the startup map GET retries automatically. A write can succeed even when
the client receives no confirmation, so the shared API client never replays
writes or uploads.

### December 22, 2026 update

[PR #1076](https://github.com/scpeterson/CemeteryMapping/pull/1076) replaced
the linear delay with exponential backoff. The map can make five attempts
including the first, each limited to 20 seconds or the remaining portion of
a 45-second budget. The budget includes delays.

Network failures, request timeouts and HTTP 408, 429, 500, 502, 503 and 504
qualify for retry. Use the longer of the backoff delay and the server's
`Retry-After` value. Stop if the delay exceeds 10 seconds or would consume
the remaining budget. This avoids retrying earlier than the server permits.
Sign-in failures, other HTTP errors and invalid JSON stop immediately.

Unmounting cancels the caller's wait for a token, fetch, response read or
backoff without interrupting shared sign-in work. Keep stale-response guards.
See [API deadlines and retries](../frontend-development.md#api-deadlines-and-retries)
for the client defaults.

## Validation and recovery

Run the deadline and retry regressions from the repository root.

```sh
node --test scripts/api-deadlines.test.mjs scripts/api-client-errors.test.mjs
BROWSER_SUITE=fixture npx playwright test startup-retry.spec.ts api-reliability.spec.ts
```

Verify that a temporary outage recovers, a 403 produces one request, and
cancellation stops pending work. Reverting the client and retry changes
requires no database rollback.
