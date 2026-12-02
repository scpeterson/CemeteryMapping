---
---

# ADR 0223: Cemetery-specific rule references

- Status: Accepted for implementation
- Date: December 1, 2026

## Decision

Replace the hard-coded Trinity header reference with **Cemetery rules**. In a
single-cemetery scope it opens that cemetery's reference. In All cemeteries it
requires a local cemetery choice without changing the application filter.
An unpublished cemetery shows an explicit empty state, never Trinity's rules.

Migration 527 stores one current source document reference, optional HTTPS source
URL, effective date and plain-text summary per cemetery. It seeds the former
Trinity Exhibit B summary using Trinity's existing facility ID, not its name.
No source URL is invented. Other cemeteries begin unpublished.

Authenticated readers can read these references, consistent with cemetery map
visibility. System administrators and editable cemetery administrators can save
within their scope. Power users and readers cannot save. The guarded database
function rechecks the active account and cemetery assignment, serializes saves
on the cemetery, requires the loaded revision and records actor, reason and
before/after history. Runtime table writes are denied; refresh restricted grants
following migration. Failed/stale saves keep the browser draft. Navigation away
from an edit asks before discarding it.

This reference is separate from enforced location policies and written gravesite
exceptions. Publishing a summary does not change either. The source and deed
remain the operational references. Summaries render as text, not HTML; source
links accept HTTPS without embedded credentials. The API does not fetch URLs.
Document upload/version storage is outside this change; admins can reference an
existing document by title and optionally link its protected or public HTTPS URL.

## Rollout and recovery

Apply migration 527 and refresh restricted API grants before activating web/API
code. Follow the reviewed migration rehearsal and backup procedure for each
persistent environment. This implementation does not deploy or migrate TEST.
Retain database backups and rule history; rolling back 527 drops the new current
reference/history tables, so export or restore-plan new rule changes first.

## Validation

Route validation/authorization tests, rollback-only database checks for seed,
stale writes, actor rejection, history and runtime write privileges, and browser
checks for cemetery selection, empty references, focus, mobile editing and
failed-draft retention accompany the change.
