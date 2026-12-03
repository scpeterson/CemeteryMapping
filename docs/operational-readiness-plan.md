---
---

# Operational readiness: five risks and a prioritized plan

Assessment and plan date: **December 1, 2026**, following the v0.4.0 rollout.
Status: **proposed remediation plan; implementation and operational gates remain open**.
Staging approach updated December 1, 2026: use temporary staging to rehearse
Trinity’s DEV-to-PROD promotion; defer permanent staging until after cutover.
The plan documents work to undertake, not a declaration that PROD is configured
or that a production promotion has been authorized or performed.

The central risk is entering records faster than their authority and correctness
can be established. Functional screens, successful saves and passing CI do not
establish that a historical interpretation is correct or that the service is ready
to become the cemetery's operational authority.

## Assessment scope and evidence

The assessment examined repository code, dated deployment/recovery records and a
read-only query of Trinity's DEV data. It was not a penetration test, load test,
fresh hosted backup audit or replacement-host recovery exercise. Historical
observations retain their dates; current deployment evidence is in
[release status](release-status.md#december-1-2026-v040-published-and-deployed-to-dev-and-test).

The December 1 DEV query through `listDataQualityDashboard` found:

| Review category | Count |
| --- | ---: |
| Markers flagged for review, source conflict or low confidence | 50 |
| Burials flagged for review, source conflict or low confidence | 4 |
| Historical North Hills readings without confirmed marker/gravesite links | 1,006 |
| Source-person records needing matches | 93 |

These are separate category counts, not a distinct-record total, confirmed-error
count or target for automatic cleanup. An unlinked source can legitimately remain
unresolved. Do not create a burial or force a match just to reduce a dashboard count.

## The five weaknesses

| Risk | Evidence and limitation | Credible failure | Required response |
| --- | --- | --- | --- |
| R1: uncertain evidence can become apparently authoritative data | The review backlog above is unresolved. Ownership creation inserts party records for events rather than resolving a stable person identity across all deeds. Historical party snapshots can be appropriate; their existence is not itself a duplicate-data defect. OCR suggestions require human interpretation. | A correctly uploaded PDF leads to the wrong current owner, effective date, address or burial-right scope, and later staff trust the structured result. | A repeatable source-based entry/review process, explicit unresolved outcomes, duplicate review and independent review of ownership changes. |
| R2: real authoritative records remain in a development workflow | [Environment consistency](environment-consistency.md) makes DEV authoritative for reviewed refreshes; DEV runs working-tree source. The [coverage plan](test-data-coverage.md#purpose-and-boundaries) identifies a separate production-promotion requirement. | Entry occurs in multiple environments, a refresh loses target-only work, or exploratory code/import changes affect authoritative records. | Choose and establish one operational system of record; reconcile target-only changes and rehearse scoped promotion before cutover. |
| R3: map presentation implies more certainty than the evidence supports | Current entities generally have one geometry. Evidence, operational and schematic classifications do not create independent representations. Polygons affect workflows; [ADR 0220](adr/0220-evidence-operational-and-schematic-geometry.md) is still proposed. | A diagram adjustment changes operational geography, or an estimated footprint is mistaken for a measured burial location. | Visible uncertainty, controlled geometry changes, field/source verification and reviewed separation of representations. |
| R4: recovery depends too heavily on an attentive operator | [Backup records](backup-retention.md) establish logical recovery rehearsals. Status scripts log without delivering alerts; replacement-host, tunnel and public-login recovery are outside the recorded rehearsal. | Backup failure or disk growth goes unnoticed, or recoverable files cannot be turned into a usable service without one person's machine and knowledge. | Delivered alerts, explicit recovery objectives, independent credential access and a second-person replacement-host rehearsal. |
| R5: administrator success substitutes for independent operational acceptance | [Release limits](release-status.md#december-1-2026-v040-published-and-deployed-to-dev-and-test) retain login/invitation/token/offline gaps. [Offline collection](adr/0199-offline-field-collection.md) acknowledges browser eviction, clearing and forgotten-passphrase risks. | Volunteers cannot gain access, interpret records inconsistently, or believe device-only work has synchronized. | Representative multi-user acceptance, failure/recovery exercises, training and representative synthetic regression scenarios. |

The implementation evidence for R1 is
[`createOwnershipEvent`](https://github.com/scpeterson/CemeteryMapping/blob/v0.4.0/server/cemeteryOwnershipMutations.mjs).
This plan proposes identity review before automatic merging; it does not propose
collapsing historical party snapshots or inferring that matching names identify
the same person.

## Priority and dependency order

Priorities express work order and operational gates, not delivery-date estimates.
Roles below are proposed responsibilities; named owners and availability must be
recorded at kickoff. Scott is the proposed cemetery decision owner, not the assumed
sole reviewer, recovery operator or future maintainer.

| Priority / phase | Risks | Proposed accountable role | Deliverable and dependency | Completion gate |
| --- | --- | --- | --- | --- |
| P0 / A: establish authority | R2 | Cemetery decision owner, supported by technical maintainer | Temporary staging rehearsal of scoped Trinity DEV-to-PROD promotion and reviewed cutover plan. Permanent staging follows cutover. Begin first. | One declared operational write target, reviewed data/media reconciliation, recovery proof and signed cutover record. |
| P0 / B: establish data review | R1 | Cemetery data steward and independent reviewer | Entry standard, private batch register and representative pilot. Begin alongside A. | Pilot passes review, every record has a disposition and significant corrections are rechecked. |
| P0 / C: prove recovery and alerting | R4 | Operations owner and a second recovery operator | Recovery objectives, delivered alerts and replacement-host rehearsal. Can proceed alongside A/B. | Failed-backup/disk alerts reach a recipient; independent recovery meets agreed objectives before operational cutover. |
| P1 / D: independent acceptance | R5 | Two representative operators, supported by maintainer | TEST acceptance record, onboarding guide and failure/recovery scenarios. Requires the B review standard; use A's chosen configuration shape. | No unresolved critical data-loss, access or ownership-integrity defects; lower-severity gaps have an owner and explicit disposition. |
| P1 / E: control geography | R3 | Cemetery location reviewer and technical maintainer | Immediate geometry safeguards, then reviewed ADR 0220 implementation slices. | Immediate safeguards precede operational cutover; full representation separation precedes broad geometry redesign or reliance on editable diagrams. |

Do not turn this into five simultaneous feature projects. The first milestone is
**a protected authoritative environment plus a proven entry/review process**.
Complete C, D and E's immediate safeguards before expanding operational access.
Full geometry redesign can follow without blocking carefully reviewed non-spatial
historical entry.

## Phase A: establish the authoritative environment

1. Inventory DEV, local TEST, hosted TEST and any STAGE/PROD resources: code SHA,
   schema/grants, business records, media, identities, access and recovery material.
   Record where new entries currently occur and identify target-only changes.
2. Establish a dedicated operational PROD runtime with reviewed releases and
   production identities. Use a **temporary, isolated staging environment** to
   rehearse promoting **Trinity’s DEV records and related media**, not the entire
   DEV database. **Defer permanent staging until after production cutover**; it is
   not a prerequisite for the initial release. Assess cost, stewardship and recovery
   before provisioning. Do not silently relabel hosted TEST as PROD.
3. Until cutover, document the existing DEV authority and designate one temporary
   entry target. Inventory and reconcile existing work elsewhere. Treat other
   copies as non-authoritative; do not discard their edits or silently change
   permissions as part of this documentation task.
4. Prepare a scoped promotion manifest selecting Trinity and all related records
   and referenced media. Exclude synthetic cemeteries and configure operational
   identities separately. Preserve UUIDs, sources, uncertainty, history and audit
   attribution. Do not substitute a whole-DEV database restore for that manifest.
5. Provision temporary staging with production-shaped configuration, separate
   credentials, restricted access and outbound notifications disabled. Restore
   protected source copies there and rehearse the scoped promotion manifest using
   the [controlled refresh safeguards](environment-consistency.md#controlled-dev-to-test-refresh).
   Validate Trinity dependencies, collisions, fingerprints, media hashes, exclusion
   of synthetic cemeteries, account isolation, schema/grants, representative reads,
   reviewed write/correction workflows and recovery. Record the exact source
   snapshot, code and procedure; resolve failures before cutover. A separate
   disposable instance is preferred. Existing TEST may serve temporarily only
   with its testing paused, data/settings backed up, and a documented restoration
   plan; protect its existing edits. Temporary staging is never authoritative.
6. Schedule cutover: quiesce writers, reconcile the final delta, take verified
   backups, apply the rehearsed plan to PROD and verify exact release/data identity. Keep
   the prior authoritative copy recoverable and prevent competing live writers.
   Resume entry only after the cemetery decision owner accepts the result.
7. Define post-cutover rollback before accepting writes. A code rollback is not
   a data rollback: preserve and reconcile newly entered operational records before
   switching authority back. Never restore an old dump over new work without a
   separately reviewed recovery decision.
8. After accepted cutover, declare PROD the sole operational write authority.
   Retain protected rehearsal evidence and recovery material, then decommission
   temporary staging (or restore its prior TEST role) once its recovery purpose
   is satisfied. Remove temporary credentials and data through a reviewed cleanup.
9. After cutover, assess when permanent staging is warranted for migrations, imports
   or significant workflow changes. Establish it from a protected, appropriately
   minimized or de-identified snapshot of current PROD with separate identities,
   secrets and notification controls. Document refresh/reconciliation rules; never
   promote staging test edits back into authoritative production records. Permanent
   staging can remain deferred while isolated rehearsals meet the review needs.

**Evidence to retain:** environment decision, responsible people, promotion
manifest/hash, temporary staging configuration and lifecycle, rehearsal results,
private recovery locations, final reconciliation, cutover time, write target,
rollback conditions, acceptance sign-off and post-cutover staging decision.

## Phase B: make review repeatable before scaling entry

The first deliverable is a procedure using existing forms and a private review
register. The following batch states are **proposed process states**, not claims
that matching application fields, approval enforcement or queues already exist:
**received → entered → awaiting review → accepted**, with **needs clarification**
and **rejected/superseded** dispositions. Track mappings to existing application
review/confidence fields; do not invent database enum values.

For each batch:

1. **Register evidence.** Assign a batch ID and identify its cemetery, source,
   source date/page or document reference, intended records, entrant and reviewer.
   Preserve originals. Keep names, addresses and private source documents out of
   public GitHub documentation and issue descriptions.
2. **Resolve identity and target before creation.** Search existing people,
   parties, deeds, lots and gravesites, including alternate identifiers. Record
   why a match was accepted or why a new record was necessary. A shared surname,
   mailing address or PDF is not sufficient proof of identity or rights.
3. **Enter evidence faithfully.** Distinguish deed grantee from current owner,
   inscription from actual interment, partial date from exact date, document
   association from ownership scope, and estimated geometry from measured location.
   Keep source conflicts explicit. OCR drafts receive the same review as manual entry.
4. **Review independently.** Check every ownership creation/transfer/correction,
   burial placement and geometry change against its evidence with a second person.
   Initially review all pilot entries; only consider risk-based sampling of routine
   transcription after measured pilot results. If no independent reviewer is
   available, record the work as awaiting review rather than self-certifying it.
   This is a procedural control until approval enforcement is implemented.
5. **Correct and recheck.** Use audited application corrections; record the reason,
   affected IDs and reviewer disposition. Preserve source evidence and historical
   event snapshots. Refer ambiguous identity/rights cases to the data steward;
   do not automatically merge records or force unresolved evidence into a match.
6. **Close and reconcile.** Account for every planned item as accepted, deferred
   with a reason, or rejected/superseded. Verify shared links, representative reports
   and record readback. Record entrant/reviewer, timestamps and outstanding questions.

The private register should contain batch ID, source reference, target environment,
record UUIDs, entrant, reviewer, entry/review dates, disposition, correction reason
and unresolved question. Avoid unnecessary copies of personal information.

**Pilot:** use 10–20 source-backed cases including a shared deed across G-1/G-2,
multiple holders, an abbreviated surname, partial dates, a historical grantee who
is not the current owner, a possible duplicate, conflicting sources and a pre-need
inscription. Reuse appropriate existing records; new test mutations belong in
isolated TEST and must not manufacture operational ownership for demonstration.

**Exit gate:** all pilot cases have traceable evidence and a disposition; accepted
high-risk cases have independent review; no unexplained target, rights or identity
mismatches remain; corrections are rechecked. Measure entry time, review time,
rework rate and backlog age. Set a sustainable batch size and weekly review capacity
from those measurements. Do not set record-count quotas that reward premature acceptance.

**Software follow-up after the pilot:** identify gaps in review queues, reviewer
attribution, source links and duplicate candidates. Design stable identity/contact
handling separately from historical ownership snapshots. Validate proposed identity
rules against homonyms, joint owners and changed names before implementing merges.

## Phase C: recover without depending on one person

- Agree maximum acceptable data loss (RPO) and time to usable service (RTO).
  Daily backup scheduling alone does not establish either target; account for
  unsynchronized device work and media as well as database rows.
- Deliver backup-failure, stale-backup and disk-threshold notifications to an
  accountable recipient and backup recipient. Exercise each condition safely,
  record receipt and escalation, and verify current offsite freshness/capacity.
- Have a second operator retrieve credentials through independent recovery access
  and restore database, media, configuration and roles onto an isolated replacement
  host. Re-establish tunnel/DNS/identity configuration in a safe rehearsal scope,
  demonstrate permitted login and protected document access, and measure recovery.
- Test a missing operator laptop and inaccessible original host. Record runbook
  corrections, actual RPO/RTO and remaining provider/account dependencies. Never
  redirect live traffic or overwrite the operating database during rehearsal.

Gate: demonstrated alert delivery and a usable independent recovery within the
agreed objectives. Existing logical restore evidence is a foundation, not a reason
to skip this gate. Follow [backup and retention procedures](backup-retention.md).

## Phase D: independent operational acceptance

Use at least two operators other than the primary developer/decision owner, on
their own representative desktop/phone devices and dedicated TEST accounts.
Test least-privilege cemetery access, fresh login, invitation delivery, revoked
access/token replay, manual entry, deed review, shared-PDF viewing, correction
and an interrupted upload. Verify that failures preserve drafts and cannot write
outside the account's scope.

Where field collection is intended, disconnect/reload, reopen encrypted work,
reconnect with the correct identity, resolve a stale-edit conflict, retry an
uncertain synchronization and verify committed server records and photo bytes.
Demonstrate device-only loss limits and retain original photos until confirmed
synchronization. Define support and escalation for lost access and ambiguous data.

Record expected/observed outcomes, device/build, defects and retest evidence.
Convert meaningful missed cases into synthetic database/browser regressions,
using the [coverage plan](test-data-coverage.md). Do not label a successful health
probe or automated disabled-auth test as a fresh public login test.

## Phase E: prevent misleading or destructive map changes

Immediate safeguards: inventory estimated/schematic geometry; make limitations
visible to operators; require source references and independent review for geometry
changes; preserve before/after coordinates and verify affected relationships and
spatial behavior. Staff must verify location from appropriate records and field
evidence before burial placement; display precision does not establish accuracy.

Then review [ADR 0220](adr/0220-evidence-operational-and-schematic-geometry.md)
and implement bounded slices: immutable observations, reviewed operational
revisions, independent schematic layouts and explicit publication/rollback.
Rehearse imports against post-import corrections so reruns cannot silently erase
them. Demonstrate that changing a diagram does not alter operational containment,
ownership links or stored evidence. The proposed model is not implemented by this plan.

## Progress and closure

At kickoff assign a named owner, reviewer, target milestone and evidence location
for each phase. Keep private operational evidence in the protected operations
store; this public plan should contain summaries and safe references only.

Review weekly: authoritative-target exceptions, batches awaiting review and their
age, independently accepted high-risk changes, correction/rework rate, delivered
backup alerts, recovery evidence and unresolved acceptance defects. Report records
entered and records accepted separately. Baseline metrics are not completion proof.

Close a risk only when its gate has observed evidence and a named reviewer accepts
it. If a gate cannot pass, narrow the supported operating scope and document the
remaining limitation. Publishing this plan or another release does not close any
of these five risks.
