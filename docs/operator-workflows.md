---
---

# Operator Workflows

For the proposed system-of-record transition, source-based entry/review procedure
and operational gates, see the [Operational Readiness Plan](operational-readiness-plan.md).

[Documentation Home](index.md)

This guide captures practical workflows for people maintaining Cemetery Mapping day to day. It complements the architecture and database reference docs by focusing on what to click, what to run, what to verify, and what not to change accidentally.

## Workflow Lifecycle

Most workflows fall into one of two phases:

- **One-time cemetery onboarding**: initial setup for a newly added cemetery, including spatial imports, source-data staging, first-pass validation, and any reviewed promotion into production tables. These workflows should be run deliberately and usually only once per cemetery/source snapshot.
- **Ongoing maintenance**: normal application operations after a cemetery is live, including user management, text edits, lookup maintenance, reading/deed evidence review, audit review, marker updates, and soft-delete/restore tasks.

For a brand-new cemetery, start with the one-time onboarding workflows, verify the map and records, then move the cemetery into ongoing maintenance mode. If a source file is later corrected or a cemetery sends a replacement GIS export, treat that as a new onboarding-style data change for that source rather than a routine maintenance edit.

## Ongoing Maintenance Workflows

### Local Database Performance and Spatial Review

Use the [database review tools](postgresql-18-upgrade.md#planner-statistics-and-query-benchmarks)
when investigating local DEV/TEST performance after imports or restores. Confirm
the environment and configured port first. Refresh statistics explicitly after
restoring and migrating data, then compare the private query plans and timings:

```bash
npm run db:benchmark -- --env dev --refresh-statistics
npm run db:benchmark -- --env test --refresh-statistics
```

For a read-only timing run, omit `--refresh-statistics`. Use `--jit-off` for a
session-only comparison; it does not configure the running API or change server
defaults. The [dated benchmark observations](postgresql-18-upgrade.md#local-benchmark-observations-2026-10-30)
show why accurate statistics and measured query plans both matter.

For geometry review, follow the [spatial repair preview workflow](postgresql-18-upgrade.md#reversible-spatial-repair-previews).
Build the offline worker, select one cemetery/section and inspect the original
and proposed layers, displacement, parent containment and fixed marker coverage.
Keep originals and private review artifacts. The [local preview observations](postgresql-18-upgrade.md#local-preview-observations-2026-10-30)
show that removing overlaps can exclude linked markers from their grave polygons.
Do not treat a clean coverage as an approved correction or attempt to apply the
preview files through import/promotion commands. Application of any later
correction requires a separate reviewed, reversible plan.

### Navigation, Search, and Editing

On desktop, search, map, and record details share the workspace. At widths of 760 pixels or less, use the `Search`, `Map`, and `Details` buttons at the top. The initial phone view is Map. Selecting a record opens Details; switching views keeps mounted editors and their drafts available. Picking a new marker location switches to Map and returns to Details after the point is chosen. This navigation is available now; the dedicated Field Collection concept described later remains future work.

The application header shows Cemetery Map, the cemetery count, Reports/Control/Admin actions (subject to your permissions), and signed-in account controls. On phones, open Menu to reach application actions from any workspace view; Escape closes the menu. Search and filters start directly at the top of the search panel. Map view and feature-selection modes stay above the map. Zoom, fit, and measurement controls occupy a separate column, with measurement instructions in the map toolbar.

Search announces progress and the result count. If the remote search fails, the app labels results from the currently loaded map data and offers `Retry search`. Those fallback matches are not a complete substitute for remote burial/owner search. An empty successful search shows `No matching records`; try another term or enable more status filters. Status buttons expose whether each filter is enabled.

Administration, Reports, Control, and full-history photos open as dialogs. Tab and Shift+Tab stay inside the active dialog; Escape closes that dialog and returns focus to its opener. A nested confirmation closes independently of its parent. Use the close button or Escape for the photo viewer; clicking its backdrop does not close it.

Editors using draft protection warn before a guarded record/tab change, cancel/close action, or leaving the page. Choose Cancel in the warning to keep editing; confirming discards the tracked unsaved changes. Successful saves establish a new baseline, while failed saves retain the draft. Most drafts are held in memory. Inspection drafts can be resumed on this browser after reload; they are not automatically submitted. Save work before changing tasks, even when a particular control does not display a warning.

### Editing cemetery rules

Open **Cemetery rules** and choose the cemetery if prompted. If you have permission to edit, select **Edit rules**, update the relevant fields, enter a **Change reason**, and select **Save rules**.

While the editor is open, the browser may warn you before you leave the page. If saving fails, your draft stays in the editor and the warning remains active. Copy any text you want to keep before choosing **Reload latest rules**, which replaces the draft after you confirm.

To abandon an edit, select **Cancel** in the form and confirm the discard. To keep editing, cancel the confirmation instead. A successful save or confirmed discard clears the warning for this draft.

### Feature Overview

Selecting a gravesite or marker opens its read-only `Overview`, including when selecting the same feature again. It shows the primary photo when selected, otherwise the newest available photo, names and dates, current owners when your access permits, and related features. If no photo or person record exists, the overview says so explicitly; an absent burial record does not imply an available grave.

Gravesite previews use photos from linked monuments and identify the monument shown. Select the photo to enlarge it, then use Close photo or Escape to return. Photo ordering follows the gallery: primary photos first, then newest capture date (or upload date when capture date is absent), then display order. A legacy marker photo URL is a fallback when no photo assets exist.

Use `View burial records` or `View ownership records` to open **People and ownership**, or select an associated marker to open its Overview. Marker overviews group people and current owners by linked gravesite. Explicit marker-to-burial links determine the displayed people when available; otherwise the summary labels them as people in linked gravesites. A failure to load linked records shows an error and Retry instead of claiming that no records exist.

Editing remains in the detailed views: use `Location` for the gravesite record and lot assignment, **People and ownership** for burial and ownership records, `Monuments` for gravesite markers/photos, and a marker's `Details` tab for its editing and relationship controls. Saving within these views keeps the current tab. Ownership visibility and editing permissions still apply.

### Viewing Gravesite Deeds and Approved Exceptions

Review the approved burial and marker exceptions on **Overview**. Select
**View deed and approvals** when available, or open **People and ownership**
directly. Under **Gravesite deeds**, use **View** to read a deed PDF in a pop-up
or **Download** to save it. A successful upload automatically checks
**Deed on file** for the gravesite. Cemetery and system administrators can use
the same tab to upload deeds and edit approved exceptions within their access.
See [gravesite deed and approval instructions](location-policies.md#gravesite-deeds).

### Adding a Burial to an Existing Gravesite

When the deployed version includes **Add burial**, a power user or cemetery
administrator for that cemetery (or a system administrator) can record a burial
in a purchased gravesite without transferring the deed.

1. Select the existing gravesite and confirm its cemetery and record ID.
2. Open **People and ownership** and check existing burials. If the same person already has a
   pre-need record, edit that record instead of creating another.
3. Select **Add burial**. Under **Person to record**, choose a current deed holder
   to prefill their name, or leave **Enter a new person** selected for a family
   member or another person. For an unstructured joint owner name, enter the
   individual person's name yourself.
4. Review the name and choose **Record status**. Use **Pre-need inscription** for
   someone named on the headstone who is not yet buried. Leave **Interment** as
   **Unknown or not applicable** while no burial has
   occurred, and leave the burial date blank. An existing urn does not force a
   pre-need record to specify Urn. When recording the actual interment, an existing
   urn means the second interment must be Urn under the two-urn policy. Use
   **Interred** only after burial; enter dates and other known details.
5. Select **Add burial** to save. Pre-need inscriptions do not consume burial capacity
   or make the gravesite occupied. Review the record;
   a gravesite already marked Needs review retains that status.

The deed holders and ownership history remain unchanged. Record a separate deed
transfer only if one actually occurs. Marker associations are also unchanged.
Capacity policies still apply. A failed save keeps the draft; retrying an unchanged
request after a lost response returns the original burial. If a matching person
already exists, review that record or ask an administrator about recovery rather
than creating a duplicate. After a stale-record conflict, preserve your notes,
close the form, reload the gravesite and review the current records before retrying.

### Recording People Names and Dates

Select a gravesite, open `People`, and edit the burial record. Keep structured name fields separate from the exact inscription stored on the marker.

| Field                                    | When to use it                                                                                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Prefix / Title`                         | A title before the name, such as `Rev.`, `Reverend`, or `Dr.`.                                                                                                                                                                  |
| `First name`, `Last name`, `Maiden name` | The supported biographical name components; do not put titles in the first-name field.                                                                                                                                          |
| `Suffix / Credentials`                   | Text after the name, such as `Jr.`, `M.D.`, or `Ph.D.`. This replaces the former Title / Credentials label.                                                                                                                     |
| `Given name status`                      | Choose `Recorded` when a first name is present; `Unknown / not recorded` when it is missing; `No given name` only with affirmative evidence that the person was never named. A blank inscription alone does not establish that. |
| `Display name`                           | An optional description such as `Infant son of George & Bertie Steele`. It replaces the assembled name in displays, search results, and reports, while retaining the structured fields and marker inscription.                  |

For example, prefix `Rev.`, first name `John`, last name `Smith`, and suffix `Ph.D.` display as `Rev. John Smith Ph.D.` when Display name is empty. Clear Display name to return to the assembled name. For a confirmed unnamed infant, leave First name blank, choose `No given name`, and add a source-supported description if useful. Without a display-name override, the name includes a `No given name` label.

Entering a first name automatically selects `Recorded`. The form rejects `Recorded` without a first name and rejects a first name paired with either other status. Correct the indicated fields, save, and reopen the record to verify the result.

Preserve the precision of known dates: a year such as `1929` should remain a year rather than an invented January 1 date. Impossible dates such as `2002-11-31` produce a field-specific message. Correct the date and save again; a failed save preserves your edits.

### Recovering from Load and Save Errors

A failed load does not mean a record, photo or report is missing. Before
refreshing, signing out or leaving the page, save your edits or copy the values
you need. Most drafts do not survive a reload.

**If a save or upload times out**, the server may have received it even though
the confirmation never arrived. The application won't resend it automatically.
Keep the editor open and check the record or photo list in a new tab after
reconnecting. Only repeat the action if you can confirm it did not complete.
If you're unsure, give an administrator the record, action and approximate time.
For saved fieldwork, use the [original device workspace](#offline-field-collection).

**If you see “This feature couldn’t load,”** choose **Minimize** to keep
working. Save your edits, then select **Feature unavailable** to reopen the
notice. Choose **Refresh page** and confirm when ready. While offline, keep
the page open. Reconnecting enables refresh without reloading the page.

**If the map is still loading**, allow up to 45 seconds for automatic retries.
If a **Cemetery data API** error remains, follow the message. For a connection
problem, reconnect and refresh after saving your work. For an access error,
sign in again or ask an administrator to check your permissions.

| Situation                                                  | Recovery                                                                                                                                                                                    |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Editing choices fail to load                               | Select `Retry editing options`. Dependent selections and saves remain disabled until their options load.                                                                                    |
| A photo fails to load                                      | Select `Retry photo`. Follow sign-in or permission guidance if shown; retrying cannot grant missing access.                                                                                 |
| Reports fail to load or run                                | Use `Retry loading reports` for the catalog, or run the report again. Previously retained results are labeled as stale; do not treat them as the latest successful run.                     |
| Death-place search or verification fails                   | Use `Retry place search` or `Retry place verification`. Locally stored verified places and other burial fields remain available when the external service is unavailable.                   |
| A connection, session, permission, or upload error appears | Restore connectivity, sign in again, request the appropriate access, or reduce the upload size as directed. Correct the cause before retrying.                                              |
| An unexpected server error includes `Reference: …`         | Record the reference ID, time, action, and affected record and give them to an administrator. See [error references](database-auditing.md#unexpected-error-references) for log correlation. |

For stale gravesite edits, follow the reconciliation steps below rather than repeatedly retrying the same save.

### When map records may be out of date

If a map update fails after a save, the application automatically tries to redraw the affected layer from the records it has loaded. If the map says **Some map layers may be out of date**, check the record details before relying on the map.

Select the retry button for each affected layer. Gravesites, lots, markers, boundaries, sections, and restricted areas can each be redrawn independently. **Retry measurement** redraws the measurement from your current points. You do not need to place the points again or repeat a successful save.

The warning clears when all affected layers update successfully. If it persists, report the cemetery, affected layer, and record ID to an administrator. Switching to Diagram view only hides external layers and cannot correct stale record data.

### External Map Layers and Diagram View

PASDA aerial imagery and Allegheny County parcel boundaries can fail independently of the cemetery records. A notice names the affected provider and offers a retry for that layer. Notices clear when the layer recovers.

PASDA image requests pause while the mobile map is hidden (for example, in Search or Details) and while Diagram view hides the imagery. Returning to a visible Geographic map loads the current extent if needed. Duplicate requests for the same extent and image dimensions are combined. A failed request still shows the provider warning; `Retry Aerial imagery (PASDA)` requests the image again even if you have not moved the map. The warning clears only after a successful image load, not merely when you retry or change workspace.

Select `Switch to Diagram view` in the notice, or `Diagram` in the map controls, to hide external layers and continue viewing the cemetery layout. Diagram view changes presentation; it does not move stored markers or gravesite polygons, make estimated boundaries surveyed, or create a separate schematic geometry dataset. Return to `Geographic` to view external layers again.

### Recovering a Conflicting Gravesite Edit

Gravesite detail saves detect when another edit has changed the record since it was loaded. A conflict preserves the current draft and prevents overwriting the other edit.

1. Copy any draft values you want to retain.
2. Select `Reload latest values (discard edits)` to replace the form with the current server values.
3. Compare those values with your intended change, reapply the appropriate edits, and save again.

These steps describe the gravesite editor; the record editors covered below have their own version checks. If you select another record while a save is in progress, its completion does not switch the visible selection back to the original grave.

### Recovering Other Conflicting Edits

Burial, marker-detail, quick owner, profile and account saves also detect concurrent
changes. A conflict keeps your draft. Copy any values you want to retain, then
choose **Reload latest values (discard edits)**. Confirming loads current values;
canceling or a failed reload retains the draft. Reapply only the changes still
needed and save. System account checks also detect changes to cemetery memberships.
Inspection edits and the full ownership editor retain their existing revision
checks. See [ADR 0198](adr/0198-complete-record-edit-conflicts.md) for API version
requirements and recovery behavior.

### Refreshing report results

Changing a filter, cemetery, report or question cancels a pending request.
If you see **Previous results**, the displayed records belong to an earlier
request. Check the inputs and choose **Run** for a saved report or **Ask** for
a guided question. If the request fails, you can still review the earlier
records. Wait for the warning to clear before relying on the output.

Marker burial pages can only be printed when current. While the warning is
visible, **Print** is disabled and the browser print shortcut shows the warning
without the old pages.

### Marker Burial Pages Report

Use `Reports -> Marker burial pages` when you need a printable record for every burial linked to one or more markers. The report is available to readers and higher roles and remains scoped to the cemeteries the signed-in user may access.

1. Open `Reports` from the application header; on phones, open `Menu` first.
2. Select `Marker burial pages` under Burials.
3. Narrow the output with any combination of marker ID, burial name, and section. Marker ID and burial name accept partial text; section matching is case-insensitive.
4. Run the report and review the returned pages before printing. Each marker appears once, followed by every burial associated with it.
5. Confirm the marker photo, marker metadata, associated features such as flag holders, gravesite, burial details, and North Hills Genealogists text are correct. NHG text can come from reviewed evidence linked to either the marker or the burial's gravesite.
6. Wait for the marker photos to finish loading, then select `Print`. The print layout uses letter-sized portrait pages, starts each marker on a new page, renders the marker photo three inches high, and keeps each burial record together when possible.

You can also ask an approved report question such as `Print burial pages for marker TLC-HS-0228`, `Show marker burial pages for Schug`, or `Print marker burial pages for section C`. Use the explicit fields when combining filters or when a name could be interpreted more than one way.

Report photos use the same authenticated download flow as the gallery. Open reports while signed in; a temporary browser `blob:` image URL is not a durable share link. `Photo unavailable` indicates a failed image load and should be investigated separately from a missing linked photo.

No photo or NHG placeholder means no qualifying linked record is currently available; it does not prove that the physical marker lacks a photograph or that NHG contains no relevant entry. Review marker media and NHG evidence links before treating missing report content as a data conclusion.

### Owner Holdings Report

Use `Reports -> Owner holdings` to list the lots and gravesites currently associated with an owner name. The report is available to power users, cemetery admins, and admins and remains scoped to cemeteries the signed-in user may access.

1. Open `Reports` and select `Owner holdings` under Ownership.
2. Enter all or part of the owner name and run the report.
3. Review the owner, target type, lot or gravesite record, effective date, event, document reference, and remarks.
4. For a result from one cemetery, confirm the cemetery shown beneath the report title. The cemetery is not repeated in every row. An admin report spanning multiple cemeteries retains a Cemetery column.

The Date column is the effective date of the deed or ownership event, not the timestamp when the information was entered into the application. Legacy owner rows use their recorded sale date. Remarks come from the ownership event notes for current records and the legacy owner notes for compatibility records.

### Unowned Gravesites Report

Use `Reports -> Unowned gravesites` to find active gravesites for which the application has neither a direct owner nor a current owner inherited through the assigned lot. Filter by section or gravesite status when reviewing a smaller group. The result includes the assigned lot, status, burials, markers, geometry confidence, and gravesite remarks; gravesites without an explicit lot relationship are labeled `No lot assigned`.

An occupied or marked gravesite can still appear in this report because burial and marker evidence does not itself establish ownership. Likewise, `No owner found` means no current ownership record exists in the application; it does not prove that the gravesite was never deeded. Review imported deed evidence, paper records, lot assignment, and nearby ownership before treating a result as available inventory.

### Unreadable Monument Inscriptions Report

Use **Reports → Data maintenance → Unreadable monument inscriptions** to plan
photography or field-review follow-up. Power users and cemetery/system admins
can run it. Select **Cemetery** (all permitted cemeteries or one where you have
power-user/admin authority), **Section** (all, a named section, or Unsectioned),
and **Include plot markers → No** to omit markers classified as plot markers by
either marker type or scope. Cemetery changes reset Section. A cemetery where
you are only a reader cannot be used to run this report.

Under **Show**, choose current illegibility at all extents (the default), Fully
illegible, Partially illegible, or **Current or previous illegibility**. The last
option also shows readings that have recovered and previously unreadable faces
absent from the latest inspection. Each row represents a face or an independent
unassigned reading, rather than labeling an entire multi-face monument with one
condition. A monument spanning sections may appear in each section; the summary
counts distinct monuments.

- **Fully illegible:** a whole-face Illegible status/legibility assessment or an
  exact standalone `[illegible]`, ignoring case/surrounding whitespace. Empty text
  with the structured Illegible checkbox now matches.
- **Partially illegible:** a Partially legible assessment, or unreadable text cues
  mixed with surviving letters/numbers, such as `Name [illegible] 1880` or
  `Name [-] 1880`. Text-derived extent is an inference for review, not a rewrite.
- **Extent unknown:** a bare unreadable fragment such as `[-]` or `[illegible
lines]` without an explicit extent assessment or surviving text. Do not guess
  that an unknown extent is full or partial. Blank surfaces and empty unassessed
  readings are not current illegibility matches.

An explicit Legible or Partially legible assessment takes precedence over mixed
text cues; legacy text cues are used when that assessment is absent.

Latest/previous legibility, **Observed change**, both inspection dates/sources,
both original transcriptions, and the assessment basis support each result.
Improved/Worsened/Same legibility category compare recorded readable, partial and
full states; changed transcription text within the same category is labeled
separately. Scroll the table horizontally for dates, sources and original text.
A transcription without unreadable annotations is labeled Readable / no
illegibility noted; this does not prove every character was read. Missing visits,
unmatched faces, blank/unassessed observations and unknown extents are **Not
comparable**, not automatic deterioration or improvement.

The two most recent non-deleted inspections are ordered by inspection year,
exact date when present, then updated time and stable ID (creation time for
legacy rows without updated time). Year-only dates remain explicitly unknown.
Faces match by stable ID first, then by a unique case-insensitive label. Combined
face text is not counted twice; archived historical transcriptions are not used
as inspection assessments. Open the monument ID to review the dated evidence.
Observed differences may reflect different transcription methods or corrections,
not physical change. A new photograph may not recover an unreadable inscription.

This enhanced report must be deployed before these controls/structured matches
are available. Older deployments, including the separately recorded November 15
release, still use the earlier text-only report. Check the running release; do
not insert dummy text or remove correct face flags to work around an older report.

### Admin User Management

Use `Admin -> Users` when adding, editing, deactivating, or reactivating application users.

1. Open `Admin -> Users` as a system administrator.
2. Enter the person's email and display name. Use the Auth0 lookup/create flow when configured; the Auth0 user ID must match the real identity provider account.
3. Choose **Cemetery member**, then **Add cemetery** for each membership. Assign **Read-only**, **Power user**, or **Cemetery admin** separately for each cemetery. A user can administer one cemetery and be a reader in another. At least one cemetery is required for a non-admin account.
4. Choose **System administrator** only for people who need system-wide administration, including user management. This role applies across all cemeteries.
5. Save the user. Access is checked against database memberships on authenticated requests; refresh the app to update visible permissions.
6. Search the directory by name, email, organization, or cemetery; filter by account status or cemetery. Each entry shows memberships, optional contact details, creation date, and last active time.
7. Use **View activity** to inspect the person's latest 50 changes still retained in the audit log. Last active means authenticated API use and is updated at most once every five minutes; it does not represent a complete login/session history. Activity before this feature was enabled may be absent.
8. Use **Deactivate** to block access without deleting the Auth0 identity, profile, or attribution history. Review memberships before reactivating an account.

Auth0 authenticates the person. An active local account with `app_users.role_name = 'admin'` has system-wide access. For other accounts, that column is a compatibility summary; explicit membership roles and edit permissions authorize target-cemetery edits, ownership access and administrative actions. A cemetery-admin role in A does not upgrade a reader role in B. Existing general record read endpoints retain their visibility rules; the map selector is not a privacy boundary.

### Cemetery Member Administration

System administrators and cemetery administrators can open **Admin → Members**,
choose an administered cemetery, and search its member list. To add a person,
enter their email, optional display name, cemetery role and reason. Existing
accounts are reused; a new account requires configured Auth0 provisioning. The
success message says when an invitation email was actually sent.

Select a member to change their cemetery role or remove their membership, with
a reason. Account identity, activation and other cemetery memberships are
managed separately. Inactive and system-admin accounts require a system
administrator. Cemetery administrators must assign another active cemetery
administrator before removing or demoting the last one; system administrators
can deliberately override that guard. Removing a person's final membership can
leave their active account unassigned with an empty map scope; review this in the
[assignment audit](hosted-test.md#cemetery-assignment-audit).
If a membership changed while editing, retain your notes, reload the member list
and reopen the member before reapplying the change. See [ADR 0197](adr/0197-delegated-cemetery-members.md).

### My Profile

Open **My profile** from the application menu to edit your display name, optional phone and organization, and preferred cemetery. The preferred cemetery must be an active cemetery in your memberships (system administrators may choose any active cemetery). It becomes the default map scope when opening the app; the header lets you switch cemeteries during a session. The profile lists your assigned roles for reference. System administrators manage sign-in email and account status through Users; cemetery administrators can manage their own cemetery's memberships through Members. Profile changes are attributed to your account in the audit log. Unsaved changes prompt before leaving the editor.

### Profile and Membership Deployment

Migration `509-user-profiles-and-cemetery-memberships` introduced independent membership roles and profiles. Current main requires schema contract `522-policy-administration`; apply the full pending changelog in order, then refresh the restricted API grants using `db:configure-api` locally or the hosted runbook's role script before starting the API. Migration 509 copies existing editable assignments to the user's then-current cemetery role and preserves read-only assignments as readers. System administrator access remains global. Profile fields start empty at migration; last-activity tracking begins with subsequent authenticated API requests. See [current schema and release requirements](rebuild.md#current-schema-and-workspace-release) for the distinction between main and the v0.3.0 source baseline.

For verification, use an account with a cemetery-admin membership in one cemetery and a reader membership in another. Confirm it can switch maps, edit only the first cemetery, cannot delete photos or edit inspections in the reader cemetery, and cannot access the system user directory. Save a profile and check its attributed change in **View activity**. Before deployment, run the PostgreSQL integration check with `APP_ENV=test node --test scripts/user-profiles.integration.mjs`; its fixtures and migration rehearsal are rolled back.

### Burial Military Unit / Organization

In the burial editor, select **Veteran** and enter **Military unit / organization** as free text (up to 500 characters). Use the recorded company, regiment, battalion, ship, or other organization, for example `Company E, 136th Pennsylvania Infantry Regiment`. Keep **Military branch** and **War service** as separate selections. Save the burial to display the unit alongside its military service details. Clear the field to remove it; clearing Veteran also clears the unit along with the other military service fields. Changing the branch does not discard the unit text. Existing records start blank, and no regiment identification is inferred automatically.

Deployments require migration `510-burial-military-unit` before restarting the updated API. Refresh restricted API grants after migrating. Updates from older clients that omit the unit field preserve its existing value on veteran records. Run `APP_ENV=test node --test scripts/burial-military-unit.integration.mjs` to verify saving, clearing, legacy-client preservation, and cemetery edit scoping; fixtures roll back.

### Birth and Death Location Verification

Both fields use GeoNames to find and import verified cities and towns. A GeoNames account needs email confirmation **and Free Web Services enabled**; registration alone is insufficient. Configure `GEONAMES_USERNAME` in the backend environment, restart the local API, or recreate the hosted API container when changing its environment file. See [account setup](https://github.com/scpeterson/CemeteryMapping/blob/main/README.md#birth-and-death-location-setup-geonames) and [hosted setup](hosted-test.md#geonames-location-search).

As an authorized editor, search for a city, select **Use …**, then save the burial. Importing a candidate alone does not associate it with a burial. Previously imported verified places remain available during a provider outage. The current search returns populated places rather than hospitals, street addresses, or standalone state/country records.

### Cemetery Records

Use `Admin -> Cemetery Records` for text-only cemetery hierarchy maintenance. This workflow does not edit map geometry.

1. Open `Admin -> Cemetery Records`.
2. Search for and select a cemetery. The cemetery form appears after a cemetery is selected.
3. Edit cemetery text fields such as name, full address, municipality, agency, agency URL, operational hours, contact name, contact phone, contact email, image URL, and notes.
4. Review `created_at` and `updated_at` as read-only context. They are not editable form fields.
5. Save the cemetery before moving to unrelated cemetery edits.
6. Select a section from the section picker. The picker only shows sections for the selected cemetery.
7. Edit the section name, alternate names, and notes. Enter alternate names as separate text values, such as `NA` and `New Annex`.
8. Do not try to edit the section's cemetery relationship by changing text. The cemetery relationship is maintained by IDs in the database.
9. Select a lot from the lot picker after selecting a section. The picker only shows lots for that section.
10. Edit lot text fields that are exposed in the form, then save the lot.

Sections may exist before they have geometry. A section with no geometry can still be edited in Admin, but it will not render on the map until surveyed or imported geometry is added.

### Lookup Maintenance

System administrators use `Admin -> Lookups` to maintain controlled values such as marker types, marker materials, headstone conditions, gravesite statuses, lot ownership event types, military ranks, and grave feature types, subtypes, materials and placements. These lists are shared across all cemeteries; cemetery admins cannot maintain them.

1. Open `Admin -> Lookups`.
2. Choose the lookup table from the dropdown.
3. Edit user-facing labels, descriptions, active status, and source fields where applicable.
4. Keep labels clear for regular users. The hidden code remains the stable import/seed identifier and should not be exposed as the primary admin editing target.
5. Values are listed alphabetically by label. Related values should share a leading term.
6. Mark obsolete values inactive instead of deleting or repurposing them.
7. Use `Show inactive` when reviewing retired values or reactivating one.
8. Use the usage count before deactivating a value. If a value is already used by records, deactivation hides it from new choices but preserves historical data.
9. Use the audit jump link when you need to see who last changed a lookup row.

For grave features, choose **Grave feature types**, **Grave feature subtypes**,
**Grave feature materials**, or **Grave feature placements**. Add a label and
description, then click **Add value**. For a new subtype, select an active
**Feature type**, or **All feature types** for a generic subtype. A saved subtype's
parent stays fixed, including a generic parent, to preserve existing feature
references; create a new subtype when a different parent is needed. Existing
subtypes retain their parent even when that type becomes inactive.

All four lists support label, description and active-status edits, reference counts
across cemeteries, and the audit-history link. Deactivating an in-use value requires
confirmation and retains its existing grave/marker feature records. Deactivating a
type does not change or deactivate its subtypes. Active choices refresh in feature
forms after saving without a page reload. Stable codes are generated when adding
values and do not change when labels are edited. There is no permanent-delete
control; deactivate obsolete values instead.

For military ranks, choose **Military ranks** from the lookup table dropdown. Add a label and description, select the military branch, enter the abbreviation, and choose Enlisted, Warrant officer, or Officer. Pay grade is optional and accepts historical grades such as `4th Grade` as well as modern values such as `E-5`. Click **Add value**. Existing ranks support label, description, abbreviation, pay-grade, rank-group, and active-status edits. Their branch stays fixed to preserve existing burial references; add a new rank for another branch instead. Saved changes refresh burial-form lookup choices without a page reload. Changes use the existing audit log and deactivation confirmation for ranks used by burials.

The Army's **Technician Fourth Grade (Tec 4)** is seeded with the historical `4th Grade`, not modern `E-4`. It is also known as `T/4`; source: [Technician fourth grade](https://en.wikipedia.org/wiki/Technician_fourth_grade).

Gravesite status labels are not all manually assigned. `reserved` and `needs_review` are human workflow flags, while `occupied`, `sold`, `available`, and `unknown` are derived from active burials and current deed or ownership-right records. `sold` means the gravesite has a deed or ownership right, either directly or through its lot, but has no active interred burial. Pre-need inscriptions and memorial records do not make a gravesite occupied; a pre-need inscription without ownership derives reserved status.

After a successful deed/ownership save, correction, release, owner update or
removal of a gravesite ownership connection, the application automatically
refreshes the map data and selected record details. A whole-lot deed can update
multiple graves; editing a deed can affect both its previous and new targets.
Colors use the server's derived statuses, so an occupied grave remains occupied
and manually reserved/review statuses retain their normal precedence. The page
and map instance stay open, with map position, selection, cemetery scope and
status filters preserved. Failed saves leave the map unchanged. If a background
map request fails, the existing map remains and the data API error is shown;
the successfully saved deed is not submitted again automatically.

Avoid renaming a lookup value to mean something unrelated. Add a new value when the meaning changes, then deactivate the old one after records are reviewed.

### Data Quality Dashboard

Use `Admin -> Quality` to find cleanup work that is spread across readings, cemetery geometry, burials, veterans, photos, and maintenance records.

1. Open `Admin -> Quality`.
2. Review the total open item count and the individual metric cards.
3. Start with high-severity metrics, such as staged readings needing review, unlinked source readings, gravesites or markers missing expected links, and open maintenance records.
4. Use a card action button when one is available. Action buttons open the related workspace, such as `Admin -> Readings`, `Admin -> Source People`, or `Admin -> Bulk`, with cleanup-oriented defaults.
5. Use the appropriate workflow to fix the underlying records. For example, use `Admin -> Readings` for NHG cleanup, the map detail panel for gravesite and marker links, burial edit forms for partial dates and veteran details, photo tools for missing date-taken metadata, and maintenance forms for open work.
6. Refresh the dashboard after a cleanup pass to confirm the count moved as expected.

The dashboard is read-only. Power users and cemetery admins see cleanup counts scoped to their assigned cemetery. System admins can review all cemeteries or select a cemetery when cemetery filtering is available.

### Bulk Edit Tools

Use `Admin -> Bulk` only when the same correction should apply to an explicit set of records. Bulk actions are audited and require a change reason.

1. Open `Admin -> Bulk`.
2. Review or replace the change reason before running an action.
3. For marker cleanup, paste marker public IDs or UUIDs, choose one or more marker fields to change, and run `Update markers`.
4. For bulk gravesite lot assignment, paste gravesite public IDs or UUIDs, choose the target lot, and run `Assign lot`.
5. For NHG cleanup, select readings in `Admin -> Readings`, then return to `Admin -> Bulk` to apply a shared note or mark the selected readings reviewed.
6. Review the result message. Any unmatched identifiers should be checked before assuming the cleanup is complete.

Use bulk tools for repeated, evidence-consistent edits such as setting the same marker material on several selected markers, assigning several known gravesites to the same lot, marking reviewed NHG entries, or applying the same source note to related NHG entries. Use the normal detail panel or Readings editor when records need individual review, different notes, different lookup values, or geometry work.

### Readings Review

Use `Admin -> Readings` for staged North Hills Genealogists OCR readings.

1. Open `Admin -> Readings`.
2. Select the North Hills OCR import batch to review.
3. Use confidence, status, section, search, and sort controls to narrow the staged readings. Page-order sort is useful when comparing against the printed source.
4. Use `Next unresolved` to jump to the next visible reading whose processing summary still has pending work. The button respects the current filters, so filter first when reviewing a specific page, section, or search result.
5. Open a staged reading and compare raw OCR text, parsed section/row/position, marker details, detected years, and parser notes against possible existing matches.
6. Use the row checkboxes and `Select visible` when several visible readings should be marked reviewed or receive the same source note.
7. Use `Mark reviewed` from the Readings toolbar for selected readings that are ready to close without individual edits.
8. Use `Bulk note` to open `Admin -> Bulk` and apply the same source note to selected readings.
9. Use `Link gravesite` when the reading belongs to the candidate gravesite.
10. Use `Link headstone` when the reading belongs to the candidate physical marker.
11. Use `Reject match` or `Reject headstone` when the candidate appears incorrect.
12. Use `Needs field check` or `Field check` when the source and database do not provide enough certainty.
13. Add optional reviewer notes when prompted.
14. Open the regular grave-detail panel afterward to confirm linked North Hills evidence appears for the associated gravesite or headstone.

Readings review is an evidence workflow. It does not change burial names, dates, marker condition, owner/deed data, geometry, or lot/gravesite structure.

### Source-Only People Review

Use `Admin -> Source People` for people found in church records, funeral-home notes, family-history notes, or similar source material when no matching tombstone, gravesite, marker, or burial record is known yet.

1. Open `Admin -> Source People`.
2. Filter by cemetery, source, status, or search text to find records needing review.
3. Use `Next unresolved` to open the next visible record with `unmatched` or `candidate_match` status. The button respects the current filters.
4. Open a source person when the source text, parsed name, dates, age, source label, source location, status, or confidence needs correction.
5. Preserve uncertain or partial dates in the text fields when the source does not support an exact date.
6. Use status and confidence to separate unmatched records from candidate or reviewed records.
7. Use soft delete only for duplicates or entries that should be removed from normal review. Enter a clear delete reason so the audit trail explains why the record was hidden.
8. Do not create a normal burial, gravesite, or marker until there is enough evidence for an operational cemetery record.

Source-only people are evidence records. They keep source names and dates visible for future research without inventing map geometry or implying that a person is definitely buried in a known gravesite.

### Deed Evidence Review And Investigations

Use `Admin -> Deed Evidence` to review staged deed registry imports and document deed investigations before any future promotion workflow writes ownership data.

1. Open `Admin -> Deed Evidence`.
2. Use the case workbench when a person or family asks whether a deed, plot, replacement deed, marker approval, Council exception, or future burial right exists.
3. Search existing cases by case number, family, plot, requester, or findings before creating a new case.
4. Create or update the case with the subject, requester, plot reference, request summary, family or claimant notes, findings, case status, affidavit status, and outcome.
5. Add one or more recommended actions when the investigation may have several outcomes. Examples include issuing a replacement deed for one person, approving ashes in a specific plot, denying a request, documenting that no deed exists, or approving a marker.
6. For each recommended action, record the person, action type, plot or gravesite, Council status, Council decision date, Council minutes or document reference, affidavit status, deed status, notes, and final outcome.
7. Use the evidence filters to select the import batch.
8. Filter by parser confidence, evidence type, owner text, lot text, section text, remarks, family names, deed flags, parsed plot/grave identifiers, or related `Investigated` worksheet notes.
9. Review raw row text, parsed allocations, parser notes, and related `Investigated` worksheet notes.
10. Attach relevant evidence rows to the selected investigation case. Add a short note when the reason for attaching the row is not obvious.
11. When reviewing `Updated 2022`, use the comparison summary to see added, changed, unchanged, and removed rows relative to the latest `Original 2017` staging batch.
12. Treat `Lot num` or `Lot Number` values as candidate `lots.lot_id` values, not as spatial lot geometry.
13. Treat `review` or `low` confidence rows as requiring human interpretation.
14. Treat `NA`, `OC`, passageway, and Section G plot references carefully because they may not map to ordinary section/lot/gravesite assumptions.

Deed investigation cases, evidence links, and recommended actions are documentation records. They do not create lots, gravesites, legacy owners, generalized ownership parties/events/rights, or burial rows by themselves. After Council approval or a final decision, record any actual deed or ownership transfer through the ownership maintenance workflow.

The regular grave-detail panel and ownership-aware search include both legacy `owners` rows and generalized gravesite ownership rights. For example, Section G deed-holder rights imported from the plot plan appear as current owner/deed information even though Section G has no lots.

### Ownership Maintenance

Use the regular grave-detail panel to record new deeds and ownership transfers after the cemetery is live. This workflow writes generalized ownership rights and preserves event history instead of replacing old owner text.

1. Select the gravesite on the map or from search results.
2. Confirm you are in the correct cemetery and gravesite.
3. Open `People and ownership`, then the `Current Owner` section.
4. Use `Record deed or transfer`.
5. Enter each owner or deed holder using separate first-name, last-name, and address fields.
   - Add each owner separately so first name, last name, address, and optional ownership share remain distinct.
   - For a sale or gift, enter both the previous owner or owners (`From`) and the new owner or owners (`To`).
6. Choose the event type:
   - `Deed (new or historical)` for a newly issued deed or an older deed being entered now. Use the deed's original date as the effective date.
   - `Sale / transfer` when ownership changes by sale.
   - `Gift` when ownership changes without sale.
   - `Church council action` when council assigns ownership or clears unclear ownership.
   - `Correction` when fixing a prior ownership record.
   - `Release` when rights are relinquished.
7. Choose what the event applies to:
   - `This gravesite` for Section G plots or a single transferred burial right.
   - `This whole lot` for an ordinary lot-level deed or transfer. It is unavailable for passageways.
   - `Listed gravesites` when a deed or transfer covers several specific gravesites but not the whole lot.
8. Enter the effective date from the deed, transfer, council record, or best known source date.
9. Add a document reference such as a deed book, page, scanned file name, council minutes reference, or source note.
10. Add notes when the deed language, transfer terms, or evidence confidence needs explanation.
11. Save and confirm the `Current Owner` and `Ownership Timeline` sections refresh.

Whole-lot and individual-gravesite rights can coexist when they describe the same owner or when selected gravesites have subsequently been transferred through specific ownership events. When a lot owner transfers selected gravesites, record those targets as `Listed gravesites`; their direct ownership supersedes the whole-lot owner when those gravesites are viewed, while the whole-lot owner remains current for the other gravesites. The application blocks a new `This whole lot` event when a gravesite in that lot already has a different direct owner. Select the affected gravesites instead, or first verify and correct the existing ownership record. The timeline renders transfers as `From → To` and keeps a separate address and optional fractional share for every party.

To correct an owner linked to the wrong gravesite, open that gravesite and use `Remove` on the direct owner card, then confirm `Remove connection`. This soft-deletes only that gravesite ownership right and preserves the ownership event for its other targets and for audit history. A lot-level owner inherited by the gravesite cannot be removed from an individual gravesite with this control; correct the originating lot event instead.

### Manual Gravesite Lot or Passageway Assignment

Cemetery admins and admins can correct a gravesite's explicit lot or passageway assignment from the regular gravesite detail panel when reviewed paper-map or other evidence is more reliable than the approximate map geometry.

1. Select the gravesite, open `Location and geometry`, and locate `Assigned lot or passageway` (`Assigned lot` where there are no passageways).
2. Choose the section-specific reviewed lot or passageway and select `Save lot assignment`.
3. To remove an incorrect relationship without choosing another lot, select `Unlink from lot`, review the warning, and confirm.
4. Recheck the gravesite, marker, neighboring lots, and any source evidence after saving.

Lot containment may be spatially inferred for review, but gravesite polygons and passageway edges are not survey-grade. Manual assignment or unlinking changes the explicit database relationship; it does not move the gravesite or marker geometry. An inferred suggestion may therefore still appear after unlinking.

`power-user` and `cemetery-admin` users can record ownership events only for assigned cemeteries. `admin` users can record ownership events for any cemetery. Readers cannot see this form.

### Enter ownership from an uploaded deed

**Record deed or transfer** keeps **Entry method → Enter manually** as the default.
To use a PDF, first upload or link it under **Gravesite deeds**, then open the
ownership form and select **Entry method → Review uploaded deed**. Users must
have ownership-editing access to the cemetery and the PDF must be linked to the
selected gravesite.

1. Choose **Uploaded deed** and select **Extract information**. Searchable text
   is read directly; scanned pages use local OCR. Extraction does not save any
   ownership or document links.
2. Review the holder, mailing-address and plot text, warnings, and **Extracted
   source text**. **View source deed** opens the original PDF for comparison.
3. Select **Fill draft for review**. This replaces the draft's owner/deed fields
   with suggestions. Edit each person's name and mailing address, enter the
   effective date if unresolved, and confirm the **Applies to** scope and gravesites.
   Existing PDF associations suggest a list of gravesites; they do not establish
   legal ownership. An abbreviated joint surname, signature dates, ownership
   shares and unclear fields must be resolved by the reviewer.
4. If current ownership already exists or a possible owner match appears, decide
   whether to cancel and use **Edit ownership** to correct that record. A new
   event should represent the actual ownership history; extraction does not
   deduplicate or overwrite existing parties automatically.
5. Check **I checked the owners, mailing address, effective date and gravesites
   against the deed**, then use **Record ownership** (or **Save ownership** in
   an existing event). The normal validation, permissions and audit history apply.
   The PDF and its associations remain separate from ownership rights.

Extraction currently supports labeled English-language deed forms, up to five
pages and 25 MiB, and can take up to two minutes. Unrecognized layouts still show
source text and warnings. Missing, unclear or failed extraction leaves manual
entry available; it never selects an effective date from competing signatures.
Text from a deed is treated as source evidence, not application instructions.

The server runs Poppler (`pdfinfo`, `pdftotext`, `pdftoppm`) and Tesseract with
English language data locally; no external AI/OCR service receives deeds. The
hosted API Dockerfile includes these packages. On a local macOS development
host install them with `brew install poppler tesseract` and restart the API with
those executables on its PATH. Native work is limited to two simultaneous
reviews, bounded subprocess time/output, and private temporary files removed
after processing. If tools are unavailable, the API offers manual entry instead.

For an unsold lot or gravesite, record a `Deed (new or historical)` when rights are first issued or when documenting an old deed that was not previously in the system. The recorded-at timestamp shows when the entry was added to the application, while the effective date preserves when the deed originally took effect. For a transfer of one or more gravesites from a larger lot, choose `Listed gravesites` and enter the specific gravesite IDs. For a transfer of an entire lot, choose `This whole lot`; the lot-level right will appear when viewing each gravesite in that lot.

### Audit Log Review

Use `Admin -> Audit Log` when answering who changed a record, what changed, or whether a direct database edit occurred.

1. Open `Admin -> Audit Log`.
2. Filter by action when you know the kind of change, such as `create`, `update`, `soft_delete`, `restore`, `delete`, or `import_promote`.
3. Filter by table when reviewing a specific area, such as `sections`, `headstones`, `marker_types`, or `north_hills_ocr_entry_gravesite_links`.
4. Filter by actor email or external subject when reviewing a user's activity.
5. Filter by record ID when starting from a known UUID or source identifier.
6. Use date filters to narrow broad searches.
7. Open an audit row and compare `previous_values`, `new_values`, and `changed_fields`.
8. Check actor fields and database user fields. Application writes include app user context; direct database edits may only show PostgreSQL `current_user` and `session_user`.

Audit events are read-only. If an audit result looks wrong, correct the source record through the normal workflow and let that correction create a new audit event.

### Adding A Gravesite On The Map

System admins and cemetery admins can use `Add gravesite` to place a gravesite before a monument exists. Select the cemetery when prompted, leave Monument as `No monument for this gravesite`, and choose `Pick on map`. The dialog temporarily closes so the map is interactive, including on mobile. Click the desired location; the dialog returns with latitude and longitude populated and your other entries preserved. Use `Change map location` to choose again, then review and select `Create gravesite` to save. Picking a location alone does not save a record.

Changing the cemetery in `Add gravesite` clears the monument choice and any typed or map-picked coordinates. The status stays selected. If you choose an existing monument on the map, the dialog uses that monument’s cemetery and location. Check both selections before saving.

### Headstone And Marker Editing

Use the normal grave-detail panel or the Markers panel, not the Admin drawer, for operational marker/headstone updates.

1. Select a gravesite on the map or from search results.
2. Open `Monuments` and review the marker/headstone section in the detail panel.
3. Users with `reader` access can view marker information but cannot edit it.
4. `power-user` and `cemetery-admin` users can edit marker details for assigned cemeteries.
5. `admin` users can edit marker details for any cemetery.
6. Edit marker type, material, or design/flourish notes. Use the inspection controls below for dated condition, condition notes, source, and inscriptions.
7. For Trinity’s existing Section G policy, expect the marker type list to be restricted to flat markers. Each gravesite may have no marker or one flat marker with a Primary or Spans relationship. A flat marker may span multiple plots and counts as the single marker on each plot. Secondary markers and footstones are not permitted; Add marker is disabled once a marker exists. Other sections retain their permitted marker types and multiple markers. The database checks creation, linking, relationship edits, restoration and section changes; a conflict preserves the existing marker and asks you to review it.
8. Trinity’s Section G gravesites can contain either one casket burial or up to two funeral urn burials. The database enforces this capacity rule when burial rows are created, restored, or updated.
9. Save the marker and confirm the detail panel reflects the update.

To add a first or additional marker, select the gravesite, open `Monuments`, and use `Markers -> Add marker` in the detail panel. The first marker defaults to `Primary marker`. Additional markers retain the Footstone default when that type is available, otherwise Secondary marker. Choose the marker type and marker-to-gravesite relationship, such as `Footstone` or `Secondary marker`. Enter coordinates manually or use `Pick point on map`, then click the map where the marker is located; the form fills latitude and longitude from that click. Saving creates the marker record and links it to the selected gravesite. Leave Marker ID blank for automatic numbering at save time: Trinity uses the next available `TLC-HS-…` number across all sections, including G. Numbers belonging to retired/deleted markers remain reserved; simultaneous saves receive distinct IDs. An explicitly entered ID is still checked for duplicates. Existing marker IDs are preserved.

For standalone cemetery markers that are not tied to a gravesite, open the marker from the Markers panel, select `Details`, and use the same edit flow. The marker relationship label explains how a marker relates to a gravesite when one exists: `primary` is the normal relationship, `spans` means one marker covers multiple gravesites, `nearby` means the marker is close but not confidently placed on that gravesite, `inferred` means the link came from records or import logic and may need field confirmation, `footstone` means a smaller marker is placed at the foot of the gravesite, and `secondary` means another marker belongs to the gravesite separately from the primary headstone or monument.

Linked North Hills evidence supports interpretation of a headstone or gravesite, but editing marker condition/material/type does not alter the linked reading evidence.

### Inspection History

In **Details → Inspections**, **Current marker reading** shows the latest saved
inspection’s own face readings,
with its date (or year and “exact date unknown”), type, and source. Selecting an
older visit in the Inspection dropdown changes the inspection view, not this
current summary. An unreadable, blank, or unrecorded latest face never falls back
to an older transcription. Without inspection history, the reading is explicitly
labeled as a marker-summary fallback with no source inspection recorded.

In a monument's details, use the `Inspection` dropdown to select a visit by date, type, and source. The latest inspection is selected when the panel first opens or the app reloads. The condition, condition notes, inscription, face inscriptions, and photos below belong to the selected inspection. Switching visits does not change saved records.

Cemetery admins for the assigned cemetery and global admins can use `New inspection` or `Edit inspection`. A new inspection copies the currently selected inscription and all its face inscriptions so they can be corrected or saved as-is. It starts with Unknown condition and empty condition notes; it does not copy photo links. Within each face, choose photos to upload or select existing monument photos by thumbnail. Enter `Flourishes or designs` for each face (such as carved ivy or a border); these notes copy with the selected face readings and remain specific to each inspection. Review the previews and optionally enter photo notes and dates, then use `Save inspection` to save the readings and link the chosen photos to their faces. Canceling before Save uploads nothing. If a photo fails after the inspection saves, `Retry remaining photos` resumes the pending queue without creating another inspection or repeating successful uploads; `Close saved inspection` keeps the inspection and completed photos. Editing one inspection, including a single face reading, leaves other inspections unchanged. Keep a reading whose face is unknown in the inspection's general inscription rather than guessing a face.

`Cancel inspection` abandons the draft without saving a record. If navigation opens the discard-unsaved-changes prompt, `Cancel` keeps the draft and its edits open; `OK` discards it. After reloading, inspections offer Resume draft on the same marker and browser. Photo files must be reselected before save; their names and notes are retained. Cancel inspection or confirming a discard removes that recovery.

Trinity NHG inspections use October 11, 2005. Their conditions and transcriptions remain separate from the 2026 field observations; a missing NHG condition is Unknown. Existing monument photos from the 2026 field work belong to those field inspections. An NHG inspection with no recorded photographs opens an empty filtered gallery.

Every monument has at least one face, including monuments whose inscription has not been recorded or is blank or illegible. New monuments default to `Front`, and every existing single-face monument uses `Front`. Multi-face monuments keep their individual labels; a historical reading with an unknown side can remain `Unspecified face`. The face retains the monument’s current inscription, legibility and applicable historical readings; shared condition, material, designs and relationships remain on the monument. Clear or correct a reading on that face rather than removing the final face. `Remove face` is disabled when only one remains. New inspections always begin with at least one face containing the selected visit’s own reading, without photo links.

In **Edit inspection → Faces & photos**, each face has the same **Illegible** and
**Blank** controls as Edit face records. The statuses belong to that inspection: a
new inspection copies the selected visit’s statuses, readings, designs, and source
history, while editing a visit leaves other visits and stored marker history
unchanged. Review & save and the saved inspection show the status even when the
text is empty. Browser-local draft recovery retains these statuses and history.

Use the **Illegible** checkbox when a face has an inscription that cannot be read,
or **Blank** when the surface was intentionally left uninscribed. Checking one
unchecks the other and locks the current inscription field; uncheck it before
entering text. Both checkboxes are disabled while meaningful current text exists.
Standalone `[blank]` and `[illegible]` values (ignoring surrounding whitespace and
case) are recognized when editing/saving and stored as structured status with an
empty current transcription. Words or bracketed annotations within a longer
reading, including `Blank family`, `[blank] surname` or `Name [illegible] 1880`,
remain exact transcription text and disable both checkboxes. Typing a standalone
marker does not interrupt further typing; use the checkbox or save when finished.

To document that a previously recorded inscription is now unreadable, create a
new inspection. In its copied face reading, first move the text into history: choose **Inscription status → Not recorded** and
confirm preservation, then check Illegible. Earlier source readings are retained in
**Historical transcriptions** and do not prevent documenting a blank/illegible
current face. These controls use the existing mutually exclusive status fields;
no new database columns or bulk data conversion are required. Only a submitted
inspection snapshot normalizes standalone placeholders; older visits remain intact.

**Historical transcriptions** hold additional source readings, each with its own
source and optional year/date. They are not an automatic edit/version log. An
older inspection already preserves its reading, so copying it into this list is
optional. Choosing Not recorded offers to archive the text before clearing it;
ordinary text edits do not automatically archive the previous value. Under
**Face records and transcription history**, stored marker face records remain
separate from the latest inspection summary. Use Edit inspection for a dated
observation, and Edit face records to manage those stored records.

A stone with writing on both sides uses `Front` and `Back` faces. There is no separate Back of stone field. Migration 490 moves existing back descriptions verbatim into Back face inscriptions and labels the former sole Unspecified face Front. The matching field inspection receives these face readings; NHG and other visits retain their own evidence. Existing photo links and face IDs are preserved. For future observations, add or edit the Back face in the selected inspection, then label its photos with `Photo face` as appropriate.

### Photo Collection

Open **Photo gallery (N)** on a marker, or **Open photo gallery** from an inspection or maintenance record. All three open the same marker gallery; a record entry point selects that inspection or maintenance action automatically. Overview remains a read-only preview.

Photo mutation permissions follow the role in the monument's cemetery:

| Action                                                   | Reader | Power user | Cemetery admin | System admin |
| -------------------------------------------------------- | ------ | ---------- | -------------- | ------------ |
| Upload to monument library without an inspection         | No     | Yes        | Yes            | Yes          |
| Upload/link/change face or timing/unlink for maintenance | No     | Yes        | Yes            | Yes          |
| Upload/link/change face/unlink for an inspection         | No     | No         | Yes            | Yes          |
| Delete the photo asset itself                            | No     | No         | Yes            | Yes          |

Non-system admins need the corresponding edit/admin membership in that cemetery;
a higher role in another cemetery does not grant it here. Readers can browse
photos available through their existing record-read access. Unlinking an allowed
record association keeps the photo; deleting the asset is a separate action.

Power users can enter through **Overview → Add photos** or the gallery. If an
inspection is selected and upload/link controls are unavailable, choose **All
marker photos** or **Photos without a record** under **Photo record**, then
**Upload new photos**. These destinations require monument-edit permission and
do not create an inspection association. Choose a maintenance record when the
photos document that work; ask an administrator to associate inspection evidence.

1. Choose **Photo record** to see all marker photos, a particular inspection, a maintenance action, or photos without an inspection/maintenance record. Filter by face or maintenance timing when useful. A photo appears once, with labels for every associated record and its own face/timing for that record.
2. To add existing photos, select the destination record, then **Choose existing photos**. The gallery temporarily shows every marker photo so you can choose **Link to this record**. Choose **Photo face** and, for maintenance, **Maintenance timing**, then **Save photo link**. **Edit photo link** restores that record's saved metadata. **Cancel photo changes** leaves saved links unchanged.
3. To upload, choose **Upload new photos**, select the face and maintenance timing when applicable, then choose one or more files. On iPhone the file control offers the camera or photo library. **Date taken** and **Notes** apply to the batch; leave the date blank to use each file's available capture metadata. Each file must be 25 MB or smaller.
4. Select **Upload photos** (or **Upload photo** for one file). Successful uploads appear in this same gallery. If some fail, **Retry failed photos** submits only the remaining files. A failed association refresh has its own **Retry photo associations** action and never resubmits uploaded images.
5. Choose **Unlink from this record** to remove only that association. The photo stays in the marker gallery and retains its other record links. **Make primary**, **Remove primary**, and photo deletion retain their existing permissions. The primary photo also appears first on Overview.

Closing the gallery or changing its record/mode checks for pending uploads or edited photo links. During an upload, association controls and Close gallery are disabled to retain the selected context. A gallery selection is not saved until **Save photo link**. Uploading with **All marker photos** or **Photos without a record** selected stores the photo on the marker without assigning an inspection or maintenance action.

New inspection drafts continue to accept files and existing photos under each face before the inspection exists. They use the same thumbnail picker, notes/date labels and file-size limit. Save inspection creates the visit before uploading/linking these queued photos; cancel before save uploads nothing. Save a maintenance record before adding its photos through the shared gallery.

The gallery uses authenticated thumbnails and loads originals only when opened. Portrait and landscape photos retain their natural proportions. Closing an enlarged image returns to the gallery; closing the gallery returns focus to its opener. Persistent marker-face photo links also lead to this gallery with that face selected, rather than displaying another copy of the gallery.

### Field media intake and retention

Store original field photographs and their companion videos outside Git in **Dropbox → Cemetery Field Photography**. On the operator's Mac, the folder is `~/Dropbox/Cemetery Field Photography/`. Use one folder per monument and a subfolder for each capture date, following `<monument>/<YYYY-MM-DD>/`. Use the date the photograph was taken, even if you archive it later.

The following originals were verified in Dropbox on December 18, 2026. Paths are relative to the archive folder.

| Folder                       | Original files                                                   | Evidence                                                                                  |
| ---------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `Janet McKibben/2026-08-28/` | `IMG_6211.HEIC`, `IMG_6211.mov`, `IMG_6212.HEIC`, `IMG_6212.mov` | Marker and built-in vase (migrations 373 and 376)                                         |
| `Weitzel/2026-10-13/`        | `IMG_6597.HEIC`, `IMG_6598.HEIC`, `IMG_6599.HEIC`                | [Estimated monument location](adr/0098-add-weitzel-estimated-monument.md) (migration 458) |

#### Processing new field photographs

1. **Stage the originals.** Copy unmodified files into the Git-ignored `field-media-inbox/` for review. Preserve camera filenames, capture times, GPS metadata and both parts of each Apple Live Photo. Keep edits separate. Keep loose media out of the repository root and out of `uploads/media`, where the application manages files linked to database records.
2. **Identify the monument.** Confirm the cemetery and record before filing or uploading. If the identification is uncertain, keep the files for review. Use the cemetery and record ID to distinguish monuments with similar names.
3. **Archive every original.** Copy the stills and matching MOV files together into the monument's dated Dropbox folder. If a filename already exists, compare SHA-256 checksums. Preserve distinct files in separate subfolders without overwriting either pair. Keep access restricted because originals can contain precise GPS coordinates.
4. **Upload the stills.** Use the selected monument's photo form, record the capture date and relevant field notes, and verify the photo appears on the intended record. The application accepts JPEG, PNG, WebP, HEIC and HEIF. Uploading a still does not save its MOV companion.
5. **Verify before cleanup.** Compare the file count and filenames with the intake batch. On macOS, run `shasum -a 256 "intake-file" "archive-file"` with the two actual paths for each file and confirm the hashes match. Check that Dropbox reports every file uploaded with no pending sync or errors. If any check fails, retain the intake copies until resolved.
6. **Clear only the verified batch** from `field-media-inbox/` after confirming both the application links for the stills and Dropbox sync for all originals, including videos. Leave the Dropbox originals in place.

Git and database backups exclude the intake directory. Include both `MEDIA_UPLOAD_DIR` and the separate Dropbox archive in backup planning. Dropbox sync alone does not protect against a deletion that syncs across devices.

### Recovering Interrupted Media Uploads

Uploads stage files before publishing them and clean up known transaction failures. Files whose database commit outcome is uncertain remain available for reconciliation. Stop uploads across all API instances sharing the storage directory before inspecting or deleting orphaned files.

Use the same `APP_ENV`, database configuration, and `MEDIA_UPLOAD_DIR` as the target API. For example, from the repository root, preview TEST storage:

```bash
APP_ENV=test node scripts/reconcile-media-storage.mjs
```

The command lists unreferenced generated media files, including `.pending` files, older than 24 hours. Review the candidates and confirm the target database and storage directory before applying deletion:

```bash
APP_ENV=test node scripts/reconcile-media-storage.mjs --apply
```

Keep uploads stopped through both runs. The command retains files referenced by any media asset, including soft-deleted evidence. It does not replace database/media backups or reconstruct missing files.

### Future Field Collection Workflow Concept

This concept captures a future mobile-first field workflow for collecting and correcting cemetery data while standing in front of a headstone or gravesite. It is not fully implemented yet. Treat it as a product/design note for future planning.

The future workflow should use a dedicated `Field Collection` mode or route, such as `/field`, instead of adding more controls to the Admin drawer. Field collection needs large touch targets, clear upload status, minimal navigation, and a checklist that shows which parts of the record have been captured.

The desired iPhone workflow is:

1. Find or create the field target by searching for a headstone ID, gravesite ID, name, section/row, or nearby map position.
2. Capture a headstone photo and store it as linked media evidence, including upload time, app user, selected cemetery, optional GPS metadata, and notes.
3. Capture useful context photos and attach them to the relevant monument alongside inscription close-ups.
4. Transcribe the marker inscription with line breaks preserved exactly as they appear on the marker.
5. Capture names, birth dates, death dates, burial dates when known, and any other marker text.
6. Identify whether the marker is shared by multiple people.
7. Link the headstone to one or more gravesites.
8. Link each burial to the correct gravesite, allowing the rare case where more than one burial belongs to the same gravesite.
9. Update marker details such as marker type, material, condition, condition notes, inscription, and last inspected date.
10. Use guided geometry choices for field estimates, such as single gravesite, two side-by-side gravesites, marker spans existing gravesites, shift, rotate, or needs review.
11. Review a final checklist before saving the field record as complete or `needs_review`.

The first implementation should avoid freehand polygon editing on the phone. Preset geometry actions and small nudges are safer for field use. Examples include:

- create a single `4' x 10'` gravesite from a marker point;
- create two side-by-side gravesites for a shared marker;
- link a marker to existing gravesites without changing geometry;
- mark the geometry as `field_estimate` or `needs_review`.

Recommended review statuses for future field changes are:

- `confirmed`: the field user is confident the relationship or geometry is correct;
- `field_estimate`: the record was adjusted in the field without survey-grade certainty;
- `needs_review`: the record needs office review before being treated as authoritative;
- `conflicting_source`: the field observation conflicts with an imported spreadsheet, deed registry, OCR reading, or map source.

Permissions should follow the existing cemetery-scoped editing model. Readers can view field photos and data. Power users, cemetery admins, and admins can collect and edit field data only for cemeteries they are allowed to edit, while global admins can work across all cemeteries.

The recommended minimum viable field collection feature is photo capture, inscription transcription, marker detail editing, people/burial editing, and linking to existing gravesites/headstones. Geometry presets for shared markers and side-by-side gravesites can follow after the record-linking workflow is stable.

### Future Hosting Options

Hosted TEST has an accepted deployment decision: a dedicated DigitalOcean Droplet with Cloudflare Access and Tunnel, as described in [ADR 0073](adr/0073-private-hosted-test.md) and the [Hosted TEST runbook](hosted-test.md). The options below remain future considerations for production hosting; they do not replace the TEST decision. Re-check current provider pricing before making a final choice because hosting plans and included quotas change over time.

For TEST cost planning, see the runbook's [availability and cost guidance](hosted-test.md#availability-and-cost). Powering off a bundled-plan Droplet does not stop its compute charges.

The application is expected to have low public traffic, but it has a real database, uploaded media, authentication, audit history, and import/rebuild needs. Hosting should therefore optimize for predictable cost, backups, maintainability, and a simple recovery path rather than raw scale.

Options to compare:

1. **Single low-cost virtual server**: run the Node API, built React frontend, PostgreSQL/PostGIS, reverse proxy, TLS, backups, and media storage on one VPS.
   - Typical examples include a DigitalOcean Droplet or similar VPS.
   - This is usually the cheapest predictable option.
   - It also creates the most maintenance responsibility: operating system updates, database upgrades, firewall rules, backup verification, TLS renewal, monitoring, and restore drills.
   - It may be appropriate if a technical maintainer is comfortable owning server operations.

2. **Managed application platform plus managed Postgres**: host the app on a platform such as Render, Railway, Fly.io, or DigitalOcean App Platform, and use hosted PostgreSQL where possible.
   - This reduces server maintenance and can simplify deploys from GitHub.
   - It usually costs more than one small VPS once a persistent production database is included.
   - Check whether the hosted database supports required PostgreSQL/PostGIS behavior before committing.
   - File/photo storage may need object storage or a persistent disk, depending on provider.

3. **Hybrid approach**: host the static frontend cheaply or free, run the API on a small app service, and use a managed Postgres database.
   - This can lower operational work while keeping costs moderate.
   - It introduces more moving parts and environment variables.
   - It may be useful if the database is the only piece that should be managed professionally.

4. **Institutional or donated hosting**: ask whether the church, synod, borough, a member, or a local nonprofit technology group can provide hosting credits, a managed server, or sponsorship.
   - This can keep direct cost low.
   - Confirm who is responsible for backups, security updates, domain/DNS, and emergency recovery.
   - Avoid arrangements where only one volunteer has undocumented access.

Cost notes captured in June 2026 for future comparison:

- DigitalOcean Droplets are advertised as starting at about `$4/month`, with the user responsible for managing the operating system, applications, and data.
- DigitalOcean Managed PostgreSQL is advertised as starting at about `$15/month`.
- DigitalOcean App Platform has a low or free static tier, but its development database is not a production replacement because it has limited capabilities and is not backed up by default.
- Render has free/static and low-cost service tiers, with paid web services and paid Postgres tiers; a small paid web service plus a basic paid Postgres instance should be compared against a VPS.
- Railway's Hobby plan is about `$5/month` and includes usage credit, but resource usage can exceed the base amount.
- Fly.io can run small machines at low monthly compute prices, but persistent Postgres is more self-managed unless using a managed database offering or another provider.

PostGIS support notes captured in June 2026:

- DigitalOcean Managed PostgreSQL, Render Postgres, Supabase, Neon, AWS RDS PostgreSQL, Heroku Postgres, and Aiven PostgreSQL document PostGIS support.
- Railway can support PostGIS through marketplace templates, but its default PostgreSQL template is intentionally simpler and does not include those extensions by default.
- For this application, the required baseline is ordinary PostGIS geometry support, including `geometry`, `ST_AsGeoJSON`, `ST_Covers`, `ST_GeomFromGeoJSON`, spatial indexes, and SRID handling.
- PostGIS raster support is probably not required because imagery is consumed from map services rather than stored as raster data in PostgreSQL.
- Before selecting a provider or plan, run this smoke test on the target database:

  ```sql
  CREATE EXTENSION IF NOT EXISTS postgis;
  SELECT postgis_full_version();
  ```

Other cloud geospatial data services to keep in mind:

- MongoDB Atlas supports GeoJSON, geospatial indexes, and geospatial queries. It could store spatial cemetery data, but using it as the primary database would require rewriting the relational model for cemeteries, lots, gravesites, burials, deeds, users, evidence links, and audits.
- ArcGIS Online hosted feature layers are useful for publishing, editing, or consuming GIS layers on the web. They may be useful as external spatial data sources or publishing targets, but they should not replace the application database for ownership, burial, user, and audit records.
- Firebase / Cloud Firestore can support location queries through geohashes, but those queries can produce false positives and are not a strong fit for precise cemetery polygons or relational audit-heavy data.
- Google BigQuery GIS supports a `GEOGRAPHY` type and spatial SQL functions. It is more appropriate for analytics than for operational application editing.
- Elasticsearch or OpenSearch support geospatial search and could help with spatial/text search in the future, but they are not a good primary transactional store for this application.
- Some MySQL-compatible cloud databases support spatial types and functions, but switching away from PostgreSQL/PostGIS would require rewriting schema, migrations, data access, and validation behavior.

Current database direction: keep PostgreSQL/PostGIS as the system of record. The application data is relational, historical, audited, and permission-sensitive. PostGIS provides spatial capability while preserving SQL relationships, transactions, constraints, triggers, Liquibase migrations, and audit behavior.

Decision criteria:

1. Can it run PostgreSQL/PostGIS at the needed version?
2. Are automated backups included, and has restore been tested?
3. Where are uploaded media files stored, and how are they backed up?
4. Is monthly cost predictable enough for a church budget?
5. Who receives alerts and who can restore service if the maintainer is unavailable?
6. How easy is it to deploy from GitHub after a merged PR?
7. How easy is it to run Liquibase migrations safely?
8. Can DEV/TEST/STAGE/PROD stay understandable without expensive duplicate infrastructure?

Current leaning for a low-traffic church project: start by comparing a single small VPS with self-managed Postgres/PostGIS against one managed platform option with managed Postgres. The VPS is likely cheapest, but the managed platform may be worth the extra cost if it avoids fragile volunteer-only server maintenance. Make the final decision only after pricing the full monthly stack, including database, backups, media storage, domain/DNS, monitoring, and any email/Auth0 costs.

### Soft Delete And Restore

Deletes in Cemetery Mapping are soft deletes unless a technical maintenance task explicitly says otherwise.

1. Use delete actions only when a record should disappear from normal map/search/detail reads.
2. Provide a clear delete reason when prompted.
3. Confirm the deleted record no longer appears in normal reads.
4. Use the Audit Log to confirm the `soft_delete` event captured the actor, reason, and changed values.
5. Use restore workflows when a soft-deleted record should return to normal reads.
6. Confirm the restore creates a `restore` audit event.

Do not hard-delete cemetery business records from the application UI. Hard deletes should be reserved for controlled maintenance where the audit and rollback implications are understood.

## Supporting Environment Maintenance

Use these checks when switching between DEV, TEST, STAGE, and PROD.

1. Confirm which environment you are targeting. Database commands default to DEV unless `APP_ENV` is set.
2. Start the database container for the environment:

   ```bash
   npm run db:up
   APP_ENV=test npm run db:up
   ```

3. Apply schema changes:

   ```bash
   APP_ENV=dev npm run db:migrate
   APP_ENV=dev npm run db:configure-api
   APP_ENV=test npm run db:migrate
   APP_ENV=test npm run db:configure-api
   ```

4. Check migration status when unsure:

   ```bash
   APP_ENV=dev npm run db:status
   APP_ENV=test npm run db:status
   ```

5. Check PostgreSQL/PostGIS versions from the target container when diagnosing environment drift:

   ```bash
   docker compose -p cemeterymapping-dev --env-file db/env/dev.env exec db psql -U cemetery_app -d cemetery_mapping_dev -c "SELECT version(), postgis_full_version();"
   ```

6. If port `5173` is already in use, stop the old Vite process before starting the dev server.
7. If port `3001` is already in use, stop the old API process before starting the API.
8. Use `AUTH_MODE=disabled` only for local development and automated tests. Use `AUTH_MODE=auth0` when testing real Auth0 behavior.

Before running imports or promotions, apply migrations in that environment first.

## Environment Promotion Workflow

Use this workflow to move application changes, schema changes, and reviewed data changes through `DEV`, `TEST`, `STAGE`, and `PROD`. The environments form a ladder:

| Environment | Purpose                                                                            | Promotion Gate                                                               |
| ----------- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| DEV         | Local implementation and exploratory data work.                                    | Developer verification is complete and the branch is ready for PR.           |
| TEST        | Automated CI and repeatable test database validation.                              | PR checks pass against a rebuilt TEST database.                              |
| STAGE       | Production-like rehearsal with copied configuration shape and representative data. | Maintainer approves the release after smoke testing and migration rehearsal. |
| PROD        | Live cemetery records and field/photo workflows.                                   | Stage has passed, backups are current, and a rollback plan exists.           |

Do not skip environments for schema, permission, import, or data-repair changes. A documentation-only or styling-only change may not need database promotion, but it should still pass CI before merge.

### Promotion Principles

1. Promote code by Git history, not by copying edited files between environments.
2. Promote schema by Liquibase migrations, not by manual table edits.
3. Promote data by reviewed scripts or Admin workflows, not by ad hoc SQL, except for documented maintenance with an audit reason.
4. Promote configuration by environment-specific secrets and variables, not by committing credentials.
5. Treat media files as deployment data. Database rows reference media URLs, but image files also need backup and environment-specific storage.
6. Record every production-affecting release in the project notes or release history with the PR number, migration range, data scripts run, and verification result.

### API Restart and Media Storage

On `SIGINT` or `SIGTERM`, the API stops accepting connections, lets active HTTP requests finish, then closes the PostgreSQL pool. The shutdown has a 10-second deadline; exceeding it forces HTTP connections closed and exits with failure. Allow the process manager more than 10 seconds before forcing termination. Repeated signals share the same shutdown operation.

Keep PostgreSQL available while requests drain. A forced stop can leave an upload's commit outcome uncertain; use the media recovery workflow above if reconciliation is needed. After restart, check `/api/health`, sign in, and verify record reads and a protected gallery/report photo.

Uploads and downloads resolve the same `MEDIA_UPLOAD_DIR` (default `uploads/media` under the repository). Use durable storage and the same configured directory across instances serving those files. Back up the directory separately from PostgreSQL. Route `/media/` requests through the API's reader-authenticated endpoint; do not expose the upload directory as an unauthenticated reverse-proxy static directory. Protected responses use `Cache-Control: private, no-store`; soft-deleted assets are no longer downloadable even though their files remain on disk.

### DEV To TEST

Use DEV while building and doing first-pass local checks.

Before opening or merging a PR:

1. Create a branch for the change.
2. Apply migrations locally when the change includes database work:

   ```bash
   APP_ENV=dev npm run db:migrate
   APP_ENV=dev npm run db:configure-api
   ```

3. Run the relevant local checks. Use the full set for schema, authorization, import, map, or detail-panel changes. Run the rollback/reapply checks below only on disposable automated TEST data and after reviewing the selected rollback action. Changesets 461–472 have empty rollback actions and use backup recovery; rollback does not undo their data changes. For these changesets, rehearse on an isolated database copy and verify backup recovery or a reviewed forward fix instead of treating rollback/reapply as proof of reversibility. See [Rollback and backup recovery](https://github.com/scpeterson/CemeteryMapping/blob/main/db/README.md#rollback-and-backup-recovery).

   ```bash
   npm run lint
   npm run test:server
   npm run build
   APP_ENV=test npm run db:validate
   APP_ENV=test npm run db:rollback:one
   APP_ENV=test npm run db:migrate
   APP_ENV=test npm run db:configure-api
   APP_ENV=test npm run test:db-rules
   ```

4. Open a PR to `main`.
5. Let GitHub Actions rebuild TEST from migrations, seed demo data, run rollback checks, run unit/integration tests, build, and run end-to-end tests.

Passing PR checks validates the change in isolated automated TEST. Merging promotes the source into `main`; neither step deploys the persistent hosted TEST environment. Deploy selected releases separately using the [hosted TEST runbook](hosted-test.md), preserving its database and media.

### TEST To STAGE

Use STAGE as the dress rehearsal for production. STAGE should have the same major services as PROD: PostgreSQL/PostGIS version, Auth0 mode, required Auth0 permissions, storage settings, and public URLs. It may use scrubbed or representative data instead of live personal data.

For a versioned release, first create and merge a release-preparation PR:

1. Choose the SemVer bump:
   - `npm run release:patch` for bug fixes and narrow corrections.
   - `npm run release:minor` for new workflows or compatible feature additions.
   - `npm run release:major` for breaking operational changes after the app reaches `1.0.0`.
2. Update `CHANGELOG.md` with the PRs included, migration range, data scripts, smoke-test plan, and rollback or forward-fix notes.
3. Let CI pass and merge the release-preparation PR.
4. Tag the merged `main` commit with the matching release tag, such as `v0.2.0`, and create a GitHub Release from that tag.

Wait for CI on that exact merged commit before tagging. Follow the
[current versioning policy](adr/0016-versioned-releases.md#november-9-2026-current-release-policy)
for pre-1.0 compatibility, immutable annotated tags, lockfile updates and known
verification gaps. Named TEST releases use an explicit tag or full SHA with
[`deploy:test -- --ref`](hosted-test.md#repeatable-deployment-command); publishing
a release does not deploy it or change the database. Record actual migration
state separately and preserve the pending login, delivery, token-replay and
disconnected offline checks until verified.

Before promoting to STAGE, complete the
[Cloudflare environment setup matrix](cloudflare-access-sync.md#environment-setup-matrix)
if STAGE uses an Access gateway. Provision its own group/token, record its actual
hostname and backend secret location/reload commands, start disabled, and verify
approval/deactivation/reactivation plus fresh group-only gateway admission/denial
before promoting to PROD. Do not reuse TEST's managed group or credentials. If
STAGE will not use Access, document that decision and keep sync disabled.

Before promoting to STAGE:

1. Confirm `main` contains the merged PRs intended for release.
2. Confirm no unrelated PRs are accidentally included.
3. Start or connect to the STAGE database.
4. Check pending migrations:

   ```bash
   APP_ENV=stage npm run db:status
   ```

5. Apply migrations:

   ```bash
   APP_ENV=stage npm run db:migrate
   ```

6. Run any reviewed data import or data repair scripts against STAGE first.
7. Configure Auth0 and environment variables for STAGE if roles, permissions, callback URLs, audiences, or API scopes changed.
8. Confirm the running version through the environment badge tooltip or `/api/version`.
9. Smoke test STAGE:
   - Sign in as each relevant role.
   - Load the map.
   - Open a cemetery, section, lot, gravesite, marker, burial, and owner/deed detail where applicable.
   - Test the specific workflow changed by the release.
   - Confirm audit events appear for any staged write test.
   - Confirm uploaded or existing photos render if media behavior changed.

Do not promote to PROD until STAGE uses the same migration level and the smoke test passes.

### STAGE To PROD

Promote to PROD only from a known-good `main` commit that has passed TEST and STAGE.

Before PROD migration, confirm the
[production Cloudflare gateway checklist](auth0-production-checklist.md#cloudflare-access-gateway)
and [environment setup matrix](cloudflare-access-sync.md#environment-setup-matrix)
are complete for the chosen topology. Record PROD-specific resources and secret
handling; do not copy STAGE/TEST groups, tokens or runtime files. Require the
STAGE gateway/synchronization acceptance results if PROD will use Access.

Before PROD migration:

1. Announce the maintenance window if users may be affected.
2. Confirm the exact commit or tag to deploy.
3. Confirm database and media backups are current and restorable.
4. Confirm the rollback plan:
   - For code-only changes, identify the prior deployable commit.
   - For schema changes, confirm whether rollback is safe or whether forward-fix is the safer path.
   - For data changes, confirm the script output, affected record count, and backup point.
5. Confirm Auth0 tenant settings and application secrets are correct for PROD.
6. Confirm `AUTH_MODE=auth0` for PROD unless a documented emergency exception exists.

During PROD promotion:

1. Deploy the approved code.
2. Apply migrations:

   ```bash
   APP_ENV=prod npm run db:migrate
   ```

3. Tag the migrated database with the release version:

   ```bash
   APP_ENV=prod npm run db:tag -- v0.2.0
   ```

4. Run reviewed data scripts only if they were already rehearsed in STAGE.
5. Confirm `/api/version` and the environment badge show the expected release version and git SHA.
6. Run a short smoke test:
   - Reader can view map and non-deed detail.
   - Power user can edit assigned cemetery data.
   - Cemetery admin can manage assigned cemetery data.
   - Admin can access Admin UI.
   - Power user or higher can open `Admin -> Quality` and see cemetery-scoped cleanup counts.
   - Deed/owner data remains hidden from read-only users.
   - Photos render and uploads work if field collection is in scope.
7. Review recent audit events for expected migration or application writes.

After PROD promotion:

1. Record the PRs, commit, migration numbers, data scripts, and smoke-test result.
2. Review **Admin -> System** for recent errors, failed health checks, and failed scheduled jobs.
3. Review **Admin -> Quality** for any new cleanup counts introduced by the release or data import.
4. Monitor API logs and database errors.
5. Keep the backup from before the release until the next stable backup cycle.

### System Events

Admins can use **Admin -> System** to review operational events such as unexpected API errors, failed health checks, integration failures, warnings, and scheduled job runs. This view is separate from **Admin -> Audit**, which remains focused on data-change history.

The system event list can be filtered by date, type, severity, status, source, and search text. Select an event to inspect request context, response status, actor, duration, stack/detail text, and JSON metadata.

Scheduled jobs should record a `job_run` event when they start and when they finish. Failures should be recorded with severity `error` and status `failed`. The audit purge job already writes these events.

### Data Promotion Rules

Application releases and data imports are separate decisions. Merging code does not automatically mean new source data should be imported into every environment.

Use this order for data:

1. Import raw source data into staging tables in TEST.
2. Validate and review TEST output.
3. Promote into authoritative TEST tables only when the import rules are understood.
4. Repeat the import and promotion in STAGE as a rehearsal.
5. Promote into PROD only after STAGE output matches expectations.

Geometry-only updates should use geometry-only promotion commands when names, notes, contact fields, or other application-maintained text should not be overwritten.

### Emergency Fixes

Emergency fixes may move faster, but they still need a written trail.

1. Create a small branch from `main`.
2. Make the smallest safe fix.
3. Run the most relevant local checks.
4. Open and merge a PR after CI passes.
5. Promote to STAGE if time allows; otherwise record why STAGE was skipped.
6. Promote to PROD with a backup and rollback plan.
7. Add follow-up documentation or tests after service is stable.

## One-Time Cemetery Onboarding Workflows

Use these workflows when bringing a new cemetery or new source snapshot into the system. They are intentionally staging-first and verification-heavy. After a cemetery has been onboarded, routine updates should usually happen through the ongoing maintenance workflows unless a source system sends corrected replacement data.

A typical onboarding sequence is:

1. Apply migrations in the target environment.
2. Import and validate spatial cemetery/section/lot data.
3. Promote the appropriate spatial data into production tables.
4. Import headstone spreadsheet data if available.
5. Stage deed registry evidence if available.
6. Stage OCR reading evidence if available.
7. Review the map, detail panel, Admin evidence screens, and audit records before considering the cemetery live.

### Spatial Import Checklist

Use this checklist for File Geodatabase imports and geometry-only updates.

Before you run:

1. Confirm the target environment.
2. Confirm the source geodatabase path.
3. Inspect available layers:

   ```bash
   npm run geodatabase:inspect -- /path/to/cemetery.gdb
   ```

4. Confirm whether you need a full staging import/promotion or only geometry updates.

Run:

1. Import to staging:

   ```bash
   APP_ENV=test npm run db:import:geodatabase -- /path/to/cemetery.gdb --source-name "Cemetery Data Management"
   ```

2. Validate spatial data:

   ```bash
   APP_ENV=test npm run db:validate:spatial
   ```

3. Promote a full staging batch only when text and hierarchy data should be updated:

   ```bash
   APP_ENV=test npm run db:promote:spatial -- --batch-id <batch-uuid>
   ```

4. Promote only cemetery/section boundary geometry when application text should remain authoritative:

   ```bash
   APP_ENV=test npm run db:promote:boundary-geometry -- --batch-id <batch-uuid> --facility-id 1 --sections A,B,C,D,E,F
   ```

5. Promote only section geometry when only section boundaries changed:

   ```bash
   APP_ENV=test npm run db:promote:section-geometry -- --batch-id <batch-uuid> --facility-id 1 --sections B,D,F
   ```

Verify:

1. Review spatial validation output.
2. Check the map at cemetery, section, lot, and gravesite zoom levels.
3. Confirm cemetery and section text fields were not overwritten if a geometry-only command was used.
4. Review audit events for promoted production-table changes.

Do not use full spatial promotion when the source geodatabase contains stale names, notes, contact fields, or other text values that should not replace application-maintained text.

### Historic Lot Map Control Points

Use the map's admin-only `Control` tool to collect paired control points for historic lot maps such as scanned TIFF deed-holder plans. The tool does not write to Postgres; it stores points in browser local storage and exports JSON or CSV for later georeferencing and lot-staging work.

Before you collect points:

1. Open the app as an admin user.
2. Convert TIFF scans to PNG or JPEG if the browser cannot display the TIFF directly.
3. Pick the archival file being georeferenced in the `Georeferencing file` selector, such as `TIFF2042-01.tif` or `TIFF2043-01.tif`. If you load a converted PNG/JPEG, keep the selector on the original TIFF so exported points still reference the archival source.
4. Choose control points that are visible on both the scan and the map, such as cemetery/section corners, passage or drive intersections, lot-grid corners, or clearly matching headstone clusters.
5. Spread points across the scan. Avoid using only one corner or one row of lots.

Collect:

1. Click `Control` on the map.
2. Select the georeferencing file and load the scan or converted image.
3. Use the source-image zoom controls and map zoom controls to inspect the same feature on both panes. Drag inside the source image pane to pan around a zoomed scan.
4. Click a feature on the source image.
5. Click the same feature on the map.
6. Add a note such as `Lot 42 southwest corner` and set confidence to `High`, `Medium`, or `Low`.
7. Repeat until there are enough points to evaluate alignment.
8. Export JSON or CSV.

Georeference the image:

1. Print the GDAL commands first:

   ```bash
   npm run georef:image -- \
     --control-points "/path/to/cemetery-control-points.json" \
     --source-name "TIFF2042-01.tif" \
     --image "/path/to/TIFF2042-01.png" \
     --output "/path/to/TIFF2042-01-georeferenced.tif"
   ```

2. Review the generated `gdal_translate` and `gdalwarp` commands.
3. Run the commands when they look right:

   ```bash
   npm run georef:image -- \
     --control-points "/path/to/cemetery-control-points.json" \
     --source-name "TIFF2042-01.tif" \
     --image "/path/to/TIFF2042-01.png" \
     --output "/path/to/TIFF2042-01-georeferenced.tif" \
     --run
   ```

4. Start with the default affine transform. If the paper scan is warped and you have many well-distributed points, compare with thin-plate spline:

   ```bash
   npm run georef:image -- \
     --control-points "/path/to/cemetery-control-points.json" \
     --source-name "TIFF2042-01.tif" \
     --image "/path/to/TIFF2042-01.png" \
     --output "/path/to/TIFF2042-01-georeferenced-tps.tif" \
     --transform tps \
     --run
   ```

Use exported points as review evidence for a reviewed lot georeferencing/import step. Do not treat the historic scan as survey-grade geometry. It should help build a best-guess lot layer that is consistent with known lot dimensions, gravesite orientation, headstone-derived gravesite polygons, and reviewed deed-holder/lot-number text. Production geometry derived from this evidence must be implemented through an auditable migration and documented decision record, as with Section C migrations `278` through `280` and ADRs 0027 through 0029.

### Historic Lot Map Evidence Review

Use `historic_lot_map_gravesite_evidence` when an older map scan helps interpret which lot, passageway, or adjacent area a gravesite belongs to. This table preserves the observation separately from production lot assignment so the evidence can be reviewed, accepted, rejected, or promoted later.

Review:

1. Confirm the source scan name and path match the evidence row.
2. Confirm orientation before comparing the two scans. North and south appear to be reversed between `TIFF2042-01.png` and `TIFF2043-01.png`.
3. Confirm the gravesite label resolves to the intended gravesite on the current map.
4. Confirm the section or cemetery-area context before trusting a lot number. Historic lot numbers are not globally unique; for example, `70 OC` and `70 NA` can both exist. If a reviewed map repeats a number within the same section, retain the existing production identifier and append `A` to the new lot's name and `lot_id`.
5. Use `relationship_type = 'lot'` only when the scan appears to place the gravesite in that lot.
6. Use `relationship_type = 'passageway_between_lots'` when the scan places the gravesite in a passageway rather than in either neighboring lot.
7. Keep `status = 'staged'` until a reviewer has checked the observation against the current map, deed registry, headstone evidence, and any field notes.

Current staged Section C observations from `TIFF2042-01.png` and `TIFF2043-01.png` are:

- `C-0168`, `C-0167A`, `C-0167B`, `C-0166A`, and `C-0166B` appear to be in lot `70`.
- `C-0171B`, `C-0171A`, `C-0170`, and `C-0169` appear to be in lot `51`; one gravesite in lot `51` may remain unaccounted for.
- `C-0172A` and `C-0172B` appear to be in the passageway between lots `29` and `51`.

Treat `A` and `B` gravesite suffixes as evidence-based splits from one original gravesite record, not as source-native NHG labels. To date, suffix splits have been created when later evidence showed two separate gravesites because of a post-NHG burial, because a shared couple headstone spans two gravesites, or both.

The original `C-0166` gravesite was created from the Geo-locations spreadsheet as one gravesite. Ruth and Charles Soergel died after NHG was published in 1997, so there is no NHG entry and there likely was no headstone there when NHG was published. A later field photo shows one shared headstone for both gravesites, so `C-0166` was split into `C-0166A` and `C-0166B`.

The `C-0172A` and `C-0172B` split comes from a shared couple headstone. James H. Simpson died in 1995 and is listed in NHG; Ruth F. Simpson died in 2011, after NHG publication, and is in a separate gravesite using the same headstone.

Later Section C shared-marker corrections use a consistent north/south split: the original gravesite is retained for one burial and repositioned south when necessary, a new letter-suffixed gravesite is created to the north for the other burial, and the observed marker point remains fixed while the marker is linked to both gravesites with a `spans` relationship.

- `C-0217` retains Julius L Hague; new northern `C-0217A` contains Katherine M Hague; marker `TLC-HS-0217` spans both.
- `C-0220` retains Jacob Hague; new northern `C-0220A` contains Margaret Caroline Hague; marker `TLC-HS-0220` spans both.
- `C-0224` retains Edward G Happoldt; new northern `C-0224A` contains Margaret B Happoldt; marker `TLC-HS-0224` spans both.
- `C-0228` retains Emile J Schug; new northern `C-0228A` contains Hazel M Schug; marker `TLC-HS-0228` spans both.
- `C-0232` retains Philip Sarver; new northern `C-0232A` contains Catherine Sarver; marker `TLC-HS-0232` spans both.
- `C-0234` retains Laverne J Hague; new northern `C-0234A` contains Clara H Hague; marker `TLC-HS-0234` spans both.
- `C-0235` retains Kenneth B Soergel; new northern `C-0235A` is reserved for living pre-need marker record Clara Pearle Soergel; marker `TLC-HS-0235` spans both.
- `C-0236` retains Howard L Soergel; new northern `C-0236A` contains Elsie G Soergel; marker `TLC-HS-0236` spans both.
- `C-0257` retains James M Sarver; new northern `C-0257A` contains Margaret E Sarver; marker `TLC-HS-0257` spans both.
- `C-0258` retains Walter H Schuessler; new northern `C-0258A` contains Armella M Schuessler; marker `TLC-HS-0258` spans both.
- `C-0367` retains Edmund Kohler; new northern `C-0367A` contains Marie Kohler; marker `TLC-HS-0367` spans both.
- `C-0374` retains James A Proie; new northern `C-0374A` contains Evelyn C Proie; marker `TLC-HS-0374` spans both.
- `C-0379` retains Albert D Hieber; new northern `C-0379A` contains Ida C Hieber; marker `TLC-HS-0379` spans both.
- `C-0380` retains Adam Sandrock; new northern `C-0380A` contains Clara B Sandrock; marker `TLC-HS-0380` spans both.
- `C-0381` retains H Carl Brandt; new northern `C-0381A` contains Alice R Brandt; marker `TLC-HS-0381` spans both.
- `C-0382` retains William DeWitt DeCourcy; new northern `C-0382A` contains Louise Hamilton DeCourcy; marker `TLC-HS-0382` spans both. Migration 346 offsets the pair one foot south; migration 473 then aligns both estimated polygons 4.56 inches west inside schematic lot C-83, preserving the observed marker and C-83 assignments. Migration 475 separately aligns C-0383 with C-83; C-0384’s geometry remains for separate review.
- `C-0383` retains William Hamilton DeCourcy in C-83. Migration 475 moves only its estimated polygon 3.54 inches west, preserving its 4-by-10-foot dimensions and marker. The approximately 4.82-square-foot overlap with C-0384 remains documented for separate review; do not move or shrink either polygon to force separation without further evidence.
- Migration 518 assigns `C-0384` (Allan Watenpool) to `C-88` using the reviewed registry relationship. It updates both explicit lot fields, preserving the polygon, marker, burial facts and links. Schematic containment and the remaining neighboring overlaps are separate reviews. Existing lot ownership may become visible through normal inheritance; no new ownership event is created.
- Migration 474 retires the `C-0425` placeholder, its imported `Plot marker, W` pseudo-burial, and their active marker links. `TLC-HS-0425` remains an active standalone plot marker with its observed location, inscription, and evidence. Historical records are soft-deleted, not erased.
- `C-0389` retains George Wolfarth; new northern `C-0389A` contains Catherine O Wolfarth; marker `TLC-HS-0389` spans both.
- `C-0392` retains Elmer B Kaelin; new northern `C-0392A` contains Elizabeth A Kaelin; marker `TLC-HS-0392` spans both.
- `C-0395` retains Arthur Dennis Wochley; new northern `C-0395A` contains Luceil Wochley; marker `TLC-HS-0395` spans both.
- `C-0398` retains George William Luster; new northern `C-0398A` contains Mary L Luster; marker `TLC-HS-0398` spans both.
- `C-0401` retains Harold B Kivlan; new northern `C-0401A` contains Grace C Kivlan; marker `TLC-HS-0401` spans both.
- `C-0402` retains Constance Pagano; new northern `C-0402A` contains Pat Pagano; marker `TLC-HS-0402` spans both.
- `C-0403` retains George J Bohn; new northern `C-0403A` contains Emma E Bohn; marker `TLC-HS-0403` spans both.
- `C-0409` retains James T Fisher; new northern `C-0409A` contains Arlie D Fisher; marker `TLC-HS-0409` spans both.
- `C-0410` retains Ralph S Eaglen; new northern `C-0410A` contains Elva Eaglen; marker `TLC-HS-0410` spans both.
- `C-0413` retains Theresa P Wolfarth; new northern `C-0413A` contains the Raymond A Wolfarth burial linked to `TLC-HS-0413`; the distinct Raymond A Wolfarth burial in `C-0396` remains unchanged.
- `C-0416` retains Howard L Sarver; new northern `C-0416A` contains Ellen Clara Sarver; marker `TLC-HS-0416` spans both.
- `C-0419` retains Ralph C Magee; new northern `C-0419A` contains Jeannette B Magee; marker `TLC-HS-0419` spans both.
- `C-0420` retains Paul John Brasses; new northern `C-0420A` contains Alice M Brasses; marker `TLC-HS-0420` spans both.

These letter suffixes are operational identifiers created during reviewed data repair, not labels transcribed from NHG. Do not move an observed marker point merely to center it in one of the interpreted gravesite polygons.

Do not promote historic lot map evidence by ad hoc SQL. Reviewed promotion must use a versioned migration and ADR, preserve the source evidence, record its anchors and confidence, and leave passageway evidence as passageway evidence unless Council or cemetery records establish a deeded lot relationship. Section C migrations `278` through `280` are the current pattern for map-derived lot geometry; they create estimated operational lots without assigning gravesites or moving markers.

### Headstone Spreadsheet Import Checklist

Before you run:

1. Confirm cemetery and section polygons exist in the target environment.
2. Confirm the spreadsheet has latitude/longitude columns and the expected person columns.
3. Run against TEST before DEV or other persistent environments when evaluating a new file.

Run:

1. Dry run first:

   ```bash
   APP_ENV=test npm run db:import:headstones -- "/path/to/TLC Gravesite Registry Geo Locations.xlsx" --dry-run
   ```

2. Import after reviewing dry-run output:

   ```bash
   APP_ENV=test npm run db:import:headstones -- "/path/to/TLC Gravesite Registry Geo Locations.xlsx"
   ```

3. Use geometry options only when the source file requires different lot or gravesite dimensions:

   ```bash
   APP_ENV=test npm run db:import:headstones -- "/path/to/headstones.xlsx" --facility-id 1 --lot-length-feet 20 --lot-width-feet 10 --length-feet 10 --width-feet 4
   ```

Verify:

1. Run spatial validation.
2. Review warnings for GPS points outside sections.
3. Check generated lots, gravesites, headstone points, and burial links on the map and detail panel.
4. Confirm source notes use the official `North Hills Genealogists` spelling.

Do not treat generated gravesite boxes as surveyed grave geometry. They are placeholders around headstone GPS coordinates until surveyed boundaries are available.

### Deed Registry Import Checklist

Before you run:

1. Confirm the workbook path and target sheet.
2. Remember that the deed registry is ownership evidence, not authoritative spatial geometry.
3. Treat `Original 2017` as the baseline, `Investigated` as supporting research rows/notes, and `Updated 2022` as the investigation result.
4. Treat `Lot num` or `Lot Number` values as candidate `lots.lot_id` values. Do not promote them into `lots` until the future lot promotion workflow is explicitly approved.

Run:

1. Dry run:

   ```bash
   APP_ENV=test npm run db:import:deed-registry -- "/path/to/Trinity Cemetery Registry 2022.xlsx" --dry-run
   ```

2. Import all three worksheets together:

   ```bash
   APP_ENV=test npm run db:import:deed-registry -- "/path/to/Trinity Cemetery Registry 2022.xlsx" --all-sheets true --source-name "Trinity Cemetery Registry 2022" --imported-by "Name"
   ```

3. Or import a single worksheet for a targeted reimport:

   ```bash
   APP_ENV=test npm run db:import:deed-registry -- "/path/to/Trinity Cemetery Registry 2022.xlsx" --source-name "Trinity Cemetery Registry 2022" --imported-by "Name"
   ```

4. Import `Investigated` separately only when you need to refresh that worksheet without touching the others:

   ```bash
   APP_ENV=test npm run db:import:deed-registry -- "/path/to/Trinity Cemetery Registry 2022.xlsx" --sheet "Investigated" --source-name "Trinity Cemetery Registry 2022 - Investigated" --imported-by "Name"
   ```

Verify:

1. Open `Admin -> Deed Evidence`.
2. Review high-confidence rows and low/review-confidence rows separately.
3. Confirm `Investigated` notes appear with related registry entries.
4. For an `Updated 2022` batch, confirm the comparison summary appears against the latest `Original 2017` batch.
5. Review added, changed, unchanged, and removed rows before designing any promotion to `lots`, gravesites, legacy owners, or generalized ownership parties/events/rights.
6. Leave ambiguous aliases, passageways, and Section G plot references staged for human interpretation.

Do not promote deed registry evidence into owners, lots, gravesites, or generalized ownership rights until explicit promotion rules exist.

### North Hills OCR Import Checklist

Before you run:

1. Confirm the PDF is searchable or has already had OCR applied.
2. Confirm the source covers the intended cemetery excerpt.
3. Remember that the NHG document was published in 1997 under Library of Congress Catalog Card #97-68576. Deaths close to or after that publication may be absent.
4. Apply migrations before importing so staging and evidence-link tables exist.

Run:

```bash
APP_ENV=test npm run db:import:north-hills-ocr -- "/path/to/FedEx Scan 2026-05-29_10-13-35.pdf" --imported-by "Name"
```

Verify:

1. Open `Admin -> Readings`.
2. Select the new import batch.
3. Review parser confidence and candidate matches.
4. Link, reject, or flag candidate gravesite/headstone matches as evidence.
5. Confirm linked evidence appears in the regular detail panel.

Do not load OCR readings directly into production burial or headstone fields. The OCR data remains staged evidence until reviewed.

### Cemetery scope and navigation

System administrators open all cemeteries by default, or their preferred cemetery if one is configured. Non-admin users open their preferred assigned cemetery, falling back to an assigned cemetery when no preference is recorded. Accounts with several memberships can switch cemeteries in the header. System administrators can also choose **All cemeteries**. Switching checks unsaved changes and clears the selected record; the fit button fits the selected cemetery. An account with no memberships shows an empty scope and a message to contact an administrator.

Every non-admin account requires at least one membership. Admin users can add several cemeteries and assign an independent role in each. Existing general record visibility remains governed by the application's existing read endpoints; map scoping is a navigation preference rather than a tenant isolation boundary.

Search accepts names, owners (when permitted), dates, gravesites, and lots. Use the status chips for a combination of statuses, **Show one status** for a single status, and **Reset filters** to restore all statuses. Resetting status filters preserves the search text and cemetery selection.

Detail tabs wrap so that **Maintenance** and **Location** remain visible. Expand **Map legend** for the map symbols and status colors; collapse it to free map space. On phones, Search, Map, and Details share the space below the header, with record panels scrolling within that space.

### Inspection and maintenance photo history

Photos are stored once on the monument and may document one or more inspections
or maintenance actions. Open the shared gallery from that record and choose **Choose existing photos** to associate an existing
image without uploading another copy. `Save photo link` can also change a link’s
Before/During/After phase. `Unlink from this record` removes only that association;
the photo remains in the marker gallery and any other associated records.
Global photo deletion remains a separate cemetery-admin control in the full library.

The initial monument photo collection was attributed to the 2026 field inspections
by the cemetery administrator. NHG inspections start without photos. New inspections
copy the selected inscription and each face’s label, reading, status, legibility,
design notes and historical transcriptions; they do not copy photo associations. Historical
inspections can receive scanned photos through the same record-specific controls.
Photo capture dates remain separate from inspection or maintenance dates.

Inspection face readings are snapshots for that visit. Edit them under Edit inspection;
use Add inspection face for another surface. Face labels must be unique within the
inspection. Unassigned legacy or historical text remains in Inspection inscription
until an administrator identifies the face; it is never assigned by guesswork.
Photo face is optional and applies to Save photo link and uploads in that record.
It uses the selected inspection’s faces, or the monument’s faces for maintenance.
Changing a photo’s face here does not relabel its associations with other records.

### Inspection regression checks

Run `npm run test:inspections:browser` for the inspection and photo browser suite.
It uses a separate web server on port 5199 with mocked API state that persists
across browser reloads; the normal development app stays running. Coverage includes
three-face copying, save/refresh, inspection switching, both discard-prompt choices,
uploaded face labels, independent record labels, and maintenance link/unlink.

Run `APP_ENV=dev npm run test:inspections:db` against the migrated development
database (or set APP_ENV to another prepared fixture database). These tests require
migrations through 489 and seeded demo data (or an existing cemetery with a marker).
They create their own temporary inspection, NHG and photo fixtures. All changes are rolled
back, including temporary inspections, photo links and audit records; uploaded
test files are cleaned up. The safety regressions reject removal of a face with
active photo links and reject a stale editor's save while preserving the newer
reading and all original inspection/photo records.

### Focused marker and inspection editing

Use **Edit marker information** for type, scope, material and vase information. Record flourishes or designs on the relevant face. **Edit face records** maintains persistent marker faces and associated people/photos. **Edit sources & review** manages NHG inclusion, verification and review concerns. Condition and visit readings belong under **Inspections**.

Choose **New inspection** or **Edit inspection**, then work through **Visit & condition → Faces & photos → Review & save**. Next, Back and the numbered step buttons keep your draft intact. In Faces & photos, select a face card to edit one face at a time. Cards show whether the face has a reading. While editing an existing inspection, they show a total photo count with linked and selected counts; new inspections show only draft selections. Linked counts include only photos for that inspection and face. Loading failures offer Retry linked photo counts without losing your draft. Switching faces preserves your work. Add inspection face selects the new face automatically. Expand Flourishes or designs for optional face decorations. Review the readings and selected photo filenames before Save inspection. If a required value is missing, return to the relevant step to complete it.

Saving records the inspection first and then uploads/links its selected photos. If some photos fail, the inspection remains saved; use **Retry remaining photos** or **Close saved inspection**. Retrying skips photos already saved. Canceling before save uploads nothing.

### Marker Details sections

A marker opened directly under **Details**, or through a gravesite's **Monuments** tab, uses five sections:

| Section            | Use it for                                                                                                                           |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| Inspections        | Dated condition assessments, visit readings and supporting photo links; earlier undated condition information is labeled separately. |
| Photos             | Open the shared gallery and filter by record, face or maintenance timing.                                                            |
| Maintenance        | Read marker work records or expand Add maintenance record. New work stays linked to this marker.                                     |
| Marker information | Physical attributes, face records, features and relationships.                                                                       |
| Sources & review   | NHG inclusion/evidence, verification, confidence, source conflicts and review notes.                                                 |

Use Jump to section below the marker ID to jump to a heading. Moving between sections keeps inspection edits and pending photos intact. Each section has its own edit action; Save or Cancel returns you to that section. Marker work appears under that marker's Maintenance section; the gravesite Maintenance tab continues to show gravesite work.

### Marker Overview quick actions

Marker **Overview** shows the latest inspection’s condition together with its recorded date, source and type. A year-only inspection keeps its unknown-date label. An Unknown condition stays Unknown even if the marker summary or an older visit has a known condition. With no inspection history, the Overview labels the condition/date as a marker-summary fallback. **View inspection history** opens the inspection section without creating a draft.

Authorized users can launch common tasks directly:

- **Record inspection** opens a new field inspection using the latest visit’s readings. Complete the existing three-stage workflow and Save inspection.
- **Add photos** opens upload controls in the shared marker gallery. Choose a record there if the images document a particular inspection or maintenance action; uploads otherwise stay in the marker library. Closing the gallery returns to Overview.
- **Record maintenance** opens the form bound to this marker. Add maintenance saves it.
- **Edit marker information** opens the physical-information editor. Save or Cancel returns to Marker information in Details.

Opening an action saves nothing by itself. Reader accounts retain the summary and history link; other actions follow existing permissions. If editing options fail to load, **Retry editing options** restores the dependent actions when possible; photos remain available independently.

While editing an inspection face, **Photos for this face** shows its already-linked photos beside photos selected for the draft. Open any photo for a full-size view; closing the viewer keeps the draft intact. **Remove selected photo** removes a draft choice. **Manage photo link** opens the shared gallery filtered to the saved inspection and face, where **Edit photo link** reassigns a face and **Unlink from this record** removes only that inspection link. Gallery changes save separately and refresh inline photos/counts when the gallery closes; draft readings, notes and pending files remain intact. New file selections upload only when you save the inspection.

Review & save shows each face’s already-linked photos and current draft selections, with full-size viewing, filenames, notes, dates and linked/selected counts. Photos selected more than once appear once; a draft face reassignment appears under its destination. Use Faces & photos to make corrections. If linked photos cannot load, retry from the review without losing selected files. New inspections continue to start with no copied photo links.

Use **Edit face** beside any face heading in Review & save to open that face in Faces & photos. Focus moves to its label field. Readings, designs, visit information and pending photos remain in the draft. Return to Review & save when corrections are complete; jumping to a face performs no save or upload.

When you open **Edit face** from Review & save, **Return to review** replaces the usual Next action. Use it after correcting the face to return directly to that face in the review, with keyboard focus restored to its Edit face action. Draft data and photos remain intact. Ordinary Faces & photos entry keeps **Next: Review & save**.

Use **Edit visit & condition** above the review’s visit summary to correct the inspection type, date, source, condition or condition notes. **Return to review** jumps directly back and restores focus to that summary’s edit action. Face readings and selected photos stay in the draft. Existing NHG fixed-date rules and required-field validation continue to apply.

At the top of **Review & save**, **Required information** lists each missing item and counts the corrections needed. Use **Add inspection date**, **Add inspection source**, **Choose condition**, or **Label face N** to open and focus the exact field. **Return to review** keeps the draft and updates the list. Save becomes available when all required information is complete. Existing year-only inspections keep their unknown exact date; readings, photos and design/condition notes remain optional.

After using a correction action in **Required information**, **Return to review** scrolls to and focuses that summary so you can see the remaining items. If the last issue is fixed, the same place shows that required information is complete. Regular **Edit visit & condition** and **Edit face** actions still return to their own summary actions.

Each numbered inspection step shows its required-information status throughout editing. **Visit & condition** counts missing visit fields; **Faces & photos** counts missing face labels. **Review & save** shows the combined missing count, or **Ready to review** before opening it and **Ready to save** when it is open and requirements are complete. Badges update as you type. The highlighted current step remains independent of its required-information status; photos and readings remain optional.

Select an incomplete step to jump to its first missing field: Visit & condition checks date, source, then condition; Faces & photos selects the first face needing a label. Clicking the current step again advances focus to its first remaining issue. The incomplete Review & save shortcut checks visit fields before face labels and provides Return to review; Next and Return can still open the full review summary while items remain. Complete steps keep normal heading focus. Draft values and photos stay intact.

During required-information corrections, use **Next missing item** to move directly through outstanding visit fields and face labels. The count updates as you correct them. Unresolved items can be skipped and are revisited after the later issues; with only one remaining, the action focuses that field again. **Return to review** remains available and returns to Required information. When all items are complete, Next missing item disappears and a completion message appears. No save or upload occurs until Save inspection.

Use **Previous missing item** to move backward through outstanding required visit fields and face labels. It skips resolved items and wraps to the last outstanding issue when none remain before the current position. Previous and Next share the remaining count and preserve your draft. With one issue left, either action focuses it; when all are complete, both disappear and Return to review remains.

### Inspection correction panel and display preferences

The sticky correction panel names the current issue and its position among remaining items. Previous/Next missing item skip resolved issues and wrap at either end. Return to review focuses the required-information summary. These actions retain draft fields, readings and pending photos; saving is still explicit.

Show remaining items opens the issue list directly, scrolling to and focusing the current unresolved issue or first remaining item. Use Up/Down to browse, Home/End for first/last, Enter/Space to edit, Tab/Shift+Tab between controls, and Escape to hide the list and return to the correction field. Keyboard shortcuts are available in a collapsible hint. Selecting an issue collapses the list; phone correction jumps collapse it automatically while keeping Previous, Next, Return and Reset accessible.

The browser remembers remaining-item visibility, the inspection keyboard hint, the reset-confirmation keyboard hint and the restored-defaults disclosure across inspections/reloads. Automatic phone collapse does not overwrite the remembered list choice. Display settings are separate from inspection draft recovery. The existing unsaved-change protection still applies.

Reset display preferences restores all defaults: remaining items shown, both keyboard hints hidden, and the restored-defaults list hidden. It keeps your inspection draft and saved records intact. Its confirmation is available in the sticky panel or workflow footer, including Review & save. Restored defaults displays the setting count while collapsed and lists each setting when expanded. The message clears after four seconds; repeated Reset restarts that timer. Dismiss or Escape clears it immediately and returns focus to Reset. A separate collapsible shortcut hint explains confirmation controls.

### Compact marker section navigation

Use Jump to section beneath the marker ID to reach Inspections, Photos, Maintenance, Marker information or Sources & review. It stays below the detail tabs while scrolling and shows the currently viewed section. Choosing a destination focuses its heading without discarding inspection drafts or photo selections. If gravesite links finish loading after you jump, the heading stays in view. Scrolling away or moving focus lets you continue reading elsewhere. The menu adapts to wrapped tabs on phones and gravesite views.

### Resume an unfinished inspection

Return to the marker and choose **Resume draft**. Visit details, face readings/designs, the active face, and photo notes return. Reselect each named photo file under its face, or remove that selection before saving. If the inspection was already saved but photos failed, resume the remaining photo queue without creating another inspection. **Discard saved draft** asks for confirmation. Recovery belongs to the current browser and account; it is not a replacement for saving the record. If browser storage is unavailable, the editor reports that recovery is unavailable and remains usable.

## Passageway gravesites and deeds

Passageways appear alongside lots with an amber outline and fill. Their IDs are
section-specific, such as D-P03. In gravesite Location and geometry, choose the
passageway under Assigned lot or passageway and save. In People and ownership,
record the deed for This gravesite or Listed gravesites. A passageway cannot
have whole-area ownership. One deed may cover multiple gravesites; it never
grants the corridor itself. Existing rights are not rewritten by assignment.

Passageway details preserve the original registry wording and cell references
separately from the modern ID. Estimated geometry and point containment are
review evidence, not proof of ownership, burial availability or a surveyed
gravesite boundary. Review the proposed assignment list before linking existing
gravesites. No gravesite is automatically linked by passageway creation.

For the accepted passageway inventory, E/G policy, current C-P03 extent and dated
review evidence, see [Map Layout and Passageways](map-layout-and-passageways.md).

## Offline field collection

Editors can open **Field** from the application header. While connected, verify
your account, choose a cemetery, create an offline passphrase, download the markers
you will visit, and choose **Prepare offline page loading**. Bookmark `/field/`
and test reopening it before leaving connectivity. Shell preparation requires a
built HTTPS deployment; the development server supports drafts but not offline
page refresh.

Under **Prepare a new workspace**, use **Find cemetery** and check the
**Cemetery** selection before creating the workspace. A single match is
selected automatically. For multiple matches, choose the cemetery yourself.
If a later search excludes your chosen cemetery, select again. Workspace
creation stays disabled during a search, when no cemeteries match or after
a search error. Use **Retry cemetery search** to repeat a failed search.

After an application update, choose **Prepare offline page loading** again
while connected. If the download stops, keep the page open, reconnect and
try again. A failed update leaves the last prepared version in place. Before
leaving, wait for **Offline page loading is ready** and test the bookmark
offline. If this is your first download, the page may need a connection
until preparation succeeds. Keep the browser's site data and your saved
workspace intact.

If the field page takes more than five seconds to load, loses its connection
or receives a temporary server error, the browser can open the last complete
prepared copy. Unlock your saved workspace with your offline passphrase.
A device can show **Connection available** even when the server is unreachable.
Save work on the device and reconnect before synchronizing. Opening the bookmark
again tries the live page first. If prompted to sign in or denied access, follow
the sign-in instructions or contact an administrator.

Each form's **Save … on this device** action encrypts its draft or original photo
file locally. This does not update the server. Keep your offline passphrase;
workspace recovery requires it. Lock the workspace before sharing the device.
Use the same browser and account when returning. Browser data clearing or a lost
passphrase cannot be repaired by resetting your application password.

Reconnect the original account and choose **Synchronize saved work**. Check
each item under **Saved work and synchronization**. If synchronization times
out, reconnect and choose **Synchronize saved work** again in the same
workspace. This reuses the saved action and photo IDs so the server can
recognize completed work. Avoid creating a second copy of the action or photo.
Review changed records against latest values before
replacing a conflicted proposal. Stopping retries keeps device history and does
not undo a server change. Save a photo copy before removing device work, and keep
original files until synchronization is confirmed. Delete a workspace only after
checking its unsynchronized action count. Current server permissions always apply.

For deployment, receipt retention, storage limits and rollback considerations, see
[ADR 0199](adr/0199-offline-field-collection.md).

### Recovering field sign-in

A failed sign-in leaves saved fieldwork on this device. You can keep working in
the unlocked workspace. Save edits locally before reconnecting. Keep the same
browser and avoid clearing site data or deleting the workspace.

1. Once online, select **Connect for downloads and synchronization**. If the session could not start, select **Retry sign-in**. If the settings are invalid, contact your administrator.
2. Choose **Sign in to synchronize** if prompted. If the browser blocks the window, allow pop-ups for this site and try again. Use the account that prepared the workspace.
3. Select **Connect to cemetery records** to verify access. Then choose **Synchronize saved work** and check the status of each pending action.

## Guided cemetery onboarding and imports

Open **Administration → Onboarding**. A system administrator can create a cemetery
with its name, municipality and reviewed WGS84 GeoJSON boundary. Close and reopen
administration to load it in existing pickers, then use **Members** to assign its
cemetery administrators. Use Records for existing section/lot text; optional
import section names must already exist.

Select the import cemetery. Stage gravesites as a GeoJSON FeatureCollection with
`gravesiteId`, `graveId`, optional `section` and `name` properties. Each feature
must be a Polygon/MultiPolygon inside the boundary. Stage people as CSV with
`gravesiteId,firstName,lastName,birthDate,deathDate,burialDate,notes` columns;
`gravesiteId` and `lastName` headers are required. Dates retain the application's
recorded-date rules. Names, notes and quoted CSV evidence are preserved. Use
batches of 1–500 records, up to 2 MB. Import gravesites before their people.

Staging validates without creating live records. Review every source record,
confirm the cemetery and checksum, record a reason and acknowledge the review
before approving. Duplicate names/IDs, deleted-record collisions, invalid geometry,
boundary crossings and overlaps require correction. No geometry repair or merge
is inferred. Approval validates again and commits the whole batch. A 409 retains
your review reason; reload current batches and review the latest state. Reject
invalid batches and stage corrected files. Original source downloads, review
history and created record IDs remain with the batch after approval/rejection.

See [ADR 0200](adr/0200-guided-cemetery-onboarding.md) for deployment and source
retention. Specialized headstone spreadsheet, deed registry and OCR sources still
use their existing documented evidence workflows.

## Deleted-record recovery and person duplicates

Cemetery administrators can open **Administration → Recovery**, select an
administered cemetery and record type, and search deleted records. Select a row,
review its deletion reason, enter a restoration reason and confirm. Restore parents
first. Restore a photo asset only after its original file is available; restore
its library/observation links separately. Restoring an inspection retains its
source, face identities/readings and manually-edited state. Other deleted children
stay deleted. Existing rejected/review statuses are not promoted by restoration.
A conflict retains your reason; reload current records and review again. Close
administration to refresh the map and selected record.

For person duplicates, search names/gravesite IDs, choose the duplicate to archive
and the surviving person, then **Preview person merge**. Both must be active on the
same gravesite. Confirm they describe the same person and that the survivor's
profile is the one to keep. Correct the survivor's profile first if necessary,
then obtain a new preview. Approval preserves donor details and original evidence
in the archive, transfers supported source/memorial/place relationships and face
person assignments, and retains original readings/photos. Changed evidence or
relationship collisions require another review; no silent overwrite is applied.

Merged donors appear as merged in deleted people and cannot be restored normally.
**Download merge evidence** retrieves the original record and relationship snapshots.
Undo requires a separately reviewed correction, not a donor restore. Marker and
gravesite geometry duplicates need survey/source review outside this person merge.
For supported records, transaction safeguards and deployment/retention, see
[ADR 0201](adr/0201-record-recovery-and-reviewed-person-merges.md).

## Export cemetery records

Choose **Export** in the application header. Select an assigned cemetery, record
set and CSV or GeoJSON format. GeoJSON supports gravesites and markers in WGS84.
Use the search field to narrow the selected records and set a maximum of 1–5000.
If more rows match or output exceeds 10 MB, narrow the search; a partial file is
not downloaded. Deleted records and inactive parents are excluded.

General exports omit ownership contacts and original source files. Current editors
can export maintenance records; users with ownership-view access can explicitly
select **Ownership names and contacts (private)** and confirm that download.
Ownership CSV contains historical event/party pairs and does not certify current
rights. Access is checked again at download time. Store private downloads with
the same care as application records.

CSV quotes commas, quotes and newlines and neutralizes spreadsheet formulas with
an apostrophe prefix. Import identifier/date columns as text in spreadsheets to
preserve their display. GeoJSON preserves literal values and actual stored geometry.
These downloads are selected record extracts, not full database backups or a
replacement for source import review. See [ADR 0202](adr/0202-scoped-record-exports.md).

## Assigned maintenance tasks and reminders

Use **Tasks** in the application header. Registered editors start with **My tasks**
across cemeteries they can currently edit. Choose all cemetery or unassigned work
for team planning, and filter overdue, due-soon, reminder and completed work.
Task dates follow your device's calendar date. Reminders appear in the queue and
as a personal attention count on Tasks while the application is in use.

Choose a cemetery before **New maintenance task**. Search its active target,
choose an issue/action and priority, optionally assign an active cemetery editor,
and enter due/reminder dates, notes and a creation reason. Reminder date must be
on or before the due date. Save retries retain their original request identity;
if a response is uncertain, retry the unchanged form or reload the queue to confirm
its outcome before starting another task. **Reload maintenance choices** refreshes
retired lookup choices without discarding the rest of the form.

Edit a task to assign/reschedule work or record status, completion date, performed-by
text, notes and reason. A conflict retains your draft; explicitly reload current
values after copying anything to keep. The existing maintenance detail form uses
the same version guard and keeps task schedules intact. Assignment/due dates appear
there, and maintenance CSV exports include scheduling fields. Review completed
work through the Completed filter; reopening it reactivates scheduled reminders.

Only the assigned person can **Dismiss my reminder**. Overdue work remains visible
until completed, marked not needed or rescheduled. Changing assignment/dates or
reopening work resets dismissal. Inactive/former assignees remain as history;
reassign their unfinished work as needed. No email or push notification is sent,
and closed applications do not deliver background reminders. Local disabled-auth
sessions use the cemetery queue; personal work needs a registered account.

Apply migration 516 and refresh runtime grants before the new API/web release.
See [ADR 0203](adr/0203-assigned-maintenance-tasks.md) for indexes, record-version
compatibility, validation and rollback.

## Vertically stacked graves and cemetery stacking rules

Ordinary graves are **single-level**, with no stack group or level. Overlapping
polygons do not establish a stacking relationship and are never converted
automatically. A stacked grave remains a separate gravesite, with its own burial
or reservation and ownership rights. Multiple graves may link to one monument.

1. As a system administrator or an administrator of the selected cemetery, open
   a grave, choose **Location and geometry → Edit**, and find **Vertical stacking**.
2. Enter a shared **Stack group** name for the related graves. Group names are
   scoped to a cemetery; the same name in another cemetery is a different group.
3. Assign **Level 1** to the bottom grave, **Level 2** to the next grave up, and
   higher numbers if needed. Each active level can belong to only one grave.
   Record all members; a partially entered group is permitted during setup.
4. Upper graves require the original **Stacking authorization date** and a
   supporting **Authorization reference**. An unknown date requires evidence
   review; do not invent one to pass the cutoff. Enter a pre-existing reservation
   using its original authorization date, even when recording it later.
5. Manage monument links and burial/ownership records using their existing
   controls. Stacking does not move polygons, duplicate markers, merge burials,
   or mark a living person as interred. Use reservation/ownership records for
   living people; a pre-need inscription is evidence, not proof of interment.

On the map, stacked graves have a **Stacked (L…)** label. In gravesite selection
mode, selecting a member opens a level chooser showing the currently loaded
members from top to bottom, with their individual statuses. Choose the desired
grave to open its separate record. Unrelated overlapping graves are not grouped.
The highest recorded level is labeled Top; level 1 is Bottom. Confirm a group's
membership is complete before relying on those labels. Accurate footprints can
coincide; there is no artificial displacement or 3D survey-depth claim.

To remove an erroneous assignment, clear the group in the grave editor. This
also clears its level and authorization evidence; the audit trail retains the
change. Do not use removal/reassignment to evade a cemetery rule. Power users
may edit ordinary grave details but cannot change stack assignments or policies.
Authorization evidence is restricted with ownership details and is omitted from
public map summaries.

In **Admin → Records → Cemetery**, cemetery/system administrators can set
**No new stacking authorizations on or after** and policy notes. An empty cutoff
means no date restriction. This is a typed cemetery-wide stacking rule, not an
arbitrary rule-expression engine. Other cemetery restrictions remain independent.

Migration 519 sets Trinity Lutheran Church Cemetery's cutoff to **March 1, 2027**.
New upper-grave reservations/authorizations dated on or after that date are
rejected, including future-dated authorizations entered before the cutoff.
Documented authorizations dated **February 28, 2027 or earlier** remain valid:
recording them or interring the person later is allowed. The cutoff concerns the
authorization date, not data-entry, death, inspection, or interment date. Existing
unchanged authorizations remain editable for later burial/status updates after a
policy change. Changing a group's assignment, level, authorization evidence, or
restoring a deleted assignment revalidates it against the current rule. No other
cemetery receives Trinity's cutoff automatically.

Policy-based restrictions use location identities rather than section letters. See [Location policies](location-policies.md) before importing a new cemetery or proposing different section/block rules. Existing Trinity behavior is preserved.

### Inspect and change a location policy

Open **Admin → Policies** with an active system-admin account or an assigned cemetery-admin account. Select cemetery, section and block, inspect the inherited source, then choose a local override or Inherit. Enter a reason, preview the actual constraints and impact, and save only after a successful preview. Any edit, changed policy revision, expired proof or new conflict requires another preview. Review older changes through the history controls. See [Location policies](location-policies.md).
