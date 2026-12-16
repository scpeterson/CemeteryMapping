---
---

# ADR 0234: Application Help opens the User Guide

- Status: Accepted; deployed and verified on DEV, local TEST and hosted TEST on 2026-12-15.
- Date: 2026-12-15
- Owners: Project maintainers
- Related: [ADR 0233](0233-documentation-audience-guides.md)

## Context

The audience-focused documentation needs an entry point from the application.
Users must be able to consult it while retaining their selected record and any
unsaved work.

## Decision

Add a Help link styled alongside the shared application-header actions, available
to every signed-in role. On narrow screens it appears in the existing Menu.
Open the published User Guide at
`https://help.nhcemeteries.org/user-guide.html` in a new tab using a
native anchor with `target="_blank"` and `rel="noopener noreferrer"`. Announce the
new-tab behavior in the accessible name and tooltip.

Help does not trigger application navigation, draft discard/reset, or a save. The
application tab and its current state remain available when the user returns.
The documentation tab cannot access the application's window through an opener.
No iframe, application route, new hostname or role-dependent documentation URL is
needed. Existing documentation addresses remain unchanged.

## Validation and consequences

Header browser checks cover keyboard activation, the target URL and new-tab
attributes, an isolated opener, retained selection and unsaved burial edits,
absence of save requests, and continued draft protection afterward. Read-only
visibility and narrow/desktop layouts are covered. The existing header suite
also runs in Safari and the iPhone profile.

Documentation requires connectivity and is not added to the offline application
cache. Opening Help is not a save or synchronization operation. If the published
guide address changes, update the header link, browser expectations and this
record together. See the [completed deployment and verification record](../hosted-test.md#december-15-2026-help-deployed-to-dev-and-both-test-environments) for build identities and final CI results.

## Compact placement update — December 15, 2026

The initial Help action crowded the main action row and could push Admin onto
another line. Move it beside Sign out as a compact **? Help** link above 760px;
keep it inside Menu at 760px and below. Share the same native-link definition and
hide the alternate placement with CSS so there is only one visible/focusable Help
link. Reserve room for account actions at intermediate desktop widths and keep
long identities truncated. Authentication-disabled development still exposes Help
without inventing account controls.

Preserve the destination, new-tab label, opener isolation and draft behavior.
Verify placement, non-overlap, the wide action row, narrow menus and new-tab draft
preservation in the header browser suite. PR #1020 deployed this placement update to DEV, local TEST and hosted TEST on
December 15. Signed-in desktop and narrow Menu checks passed, including separate
guide tabs and retained unsaved drafts. All 12 exact-merge CI checks passed on
attempt 1; Safari/iPhone passed 73 tests without retries. See the
[compact Help deployment record](../hosted-test.md#december-15-2026-compact-help-deployed-to-dev-and-both-test-environments)
for build identities, verification scope and recovery evidence. The earlier
record above describes the initial Help implementation.

## Custom-domain deployment — December 16, 2026

PR #1024 deployed **0.4.0 / `1f88d42a`** to DEV and both TEST environments after
all 12 exact-merge CI checks passed. Safari/iPhone passed 73 tests without retries.
Signed-in Chrome checks confirmed Help opens the custom-domain User Guide in a
separate tab and retains G-015 and an unsaved burial Notes draft. Each test draft
was canceled without saving. See the
[deployment verification and recovery record](../hosted-test.md#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments).
