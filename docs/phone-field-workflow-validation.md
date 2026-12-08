---
---

# Physical-phone field verification

Updated: December 8, 2026. **Fixture setup verified; physical-phone acceptance is
still pending.** The historical automated inspection workflow remains below.

## Hosted TEST disposable marker

| Setting | Value |
| --- | --- |
| Field collection page | [Hosted TEST /field/](https://test.nhcemeteries.org/field/) |
| Cemetery | Trinity Lutheran Church Cemetery |
| Marker ID to search/download | `TEST-PHONE-20261208` |
| Internal marker UUID | `8888f0d9-7ee0-41ff-8307-9617dde3e201` |
| Created | December 8, 2026, 10:11:59 AM EST (`2026-12-08T15:11:59.128Z`) |
| Initial contents | Disposable-fixture notes, one Front face and one native initial inspection; no photos |
| Associations | No linked gravesites or burials; no real ownership/deed associations |
| Location | Synthetic placeholder inside Trinity for field lookup; not a real monument location |

Creation was rehearsed with rollback, then committed in an audited transaction.
Field search and the field-download snapshot were verified through the running
hosted API's repository functions, and the existing administrator's editor scope
was verified. Comparing all **83 business tables**, excluding the new marker and
its native initial inspection, confirmed all pre-existing business records were
unchanged. This is server-side setup verification, not a completed phone download
or offline trial.

The fixture exists **only in hosted TEST**. Its two new business rows are an
intentional temporary difference from DEV/local TEST; retain them while phone
verification is pending and review the fixture before any DEV-authoritative
refresh. No application release, schema, access grant or authentication setting
changed. Private setup evidence is retained at
`db/backups/20261208-physical-phone-fixture/setup-verification.json` locally and
`/srv/nhcemeteries/backups/20261208-physical-phone-fixture/setup-verification.json`
on the TEST host. No passphrase or credential is included in this document.

## Physical-phone verification steps

Allow approximately 20–30 minutes. Use a normal browser profile on the physical
phone, with site storage intact. A workspace created on a desktop does not prepare
the phone; create/download it on the phone itself. Use the existing approved
editor/admin account, and keep its identity consistent through synchronization.

### 1. Prepare while online

1. Open the [field collection page](https://test.nhcemeteries.org/field/).
2. Tap **Connect for downloads and synchronization**, then **Connect to cemetery
   records**, and complete normal sign-in.
3. Select **Trinity Lutheran Church Cemetery** under **Cemetery**.
4. Enter your own **Create offline passphrase** and tap **Create device
   workspace**. Keep the passphrase secure; it is needed to reopen encrypted
   device work. Do not include it in screenshots or the verification report.
5. Search **Marker to download** for `TEST-PHONE-20261208`, select that exact
   marker, and tap **Download record to this device**.
6. Tap **Prepare offline page loading**. Wait for **Offline page loading is ready.
   Bookmark this field page before your visit.** Bookmark `/field/`.
7. Confirm the marker is downloaded and **0 saved actions awaiting
   synchronization** is shown. Record phone model, OS/browser versions and time.

### 2. Disconnect and reload

1. Enable airplane mode and explicitly switch Wi-Fi off as well. Confirm cellular
   and Wi-Fi connectivity are both unavailable.
2. Reload the bookmarked `/field/` page. It must load the field shell and show
   **Offline — use your downloaded records**.
3. Select **Saved workspace**, enter **Offline passphrase**, and tap **Unlock
   saved work**. Confirm the downloaded test marker is available.
4. If offline loading fails, record the failure and reconnect before
   troubleshooting. Preserve site storage and the workspace.

### 3. Save a note and camera photos offline

1. In **Marker notes**, append `Physical-phone verification — [date/time]` to the
   existing disposable-fixture description. Tap **Save marker on this device**.
   Preserve the fixture label and keep marker type/material unchanged.
2. Under **Capture a photo**, tap **Photo** and use the actual camera to capture a
   harmless test subject. Add identifying **Photo notes**, leave **Observation**
   set to **Marker photo**, and tap **Save photo on this device**.
3. Repeat with portrait and landscape captures where practical. Files must be
   smaller than **25 MB**. Record the actual JPEG/HEIC/etc. format used.
4. Confirm each save is acknowledged and the pending-action count increases.
   Check that native keyboard/camera overlays leave fields and save controls
   reachable. No linked people is expected; leave **Link an existing gravesite**
   unused so the fixture stays separate from genuine cemetery records.

### 4. Confirm persistence while disconnected

1. Reload `/field/` again while still offline and unlock the same workspace.
2. Confirm the saved note, queued photo entries and pending-action count survived.
3. Lock/unlock the phone and return to the browser. Confirm saved work remains
   available, unlocking the workspace again if necessary.
4. Do not clear site data, uninstall the browser or discard the workspace while
   work is pending.

### 5. Reconnect and synchronize

1. Disable airplane mode and restore Wi-Fi or cellular service. Confirm
   **Connection available**.
2. Reconnect through the connection controls with the original approved account.
3. Tap **Synchronize saved work**. Expect **Saved changes and photos are
   synchronized. Downloaded records were refreshed.** and a pending count of zero.
4. In a separate desktop browser, find `TEST-PHONE-20261208` in hosted TEST and
   verify the note and each intended photo reached that marker exactly once.
   Inspect full-size orientation, framing and detail for portrait/landscape files.

### 6. Exercise interrupted synchronization and explicit retry

1. Save another small labeled note/photo batch on the device while offline.
2. Reconnect, start synchronization, and briefly interrupt connectivity during
   the attempt. Restore connectivity and reconnect with the original account.
3. If **Needs retry** appears, tap **Synchronize saved work** again. Confirm the
   queue reaches zero and server readback has no duplicate changes/photos.
4. If synchronization finishes before connectivity is interrupted, record this
   attempt as **Inconclusive**, not a successful interruption test. A new labeled
   batch may be used for another attempt; do not recreate an uncertain pending
   action or re-upload a photo just because its response was lost.
5. If a conflict appears, preserve the workspace and record the message. Review
   server values before resolving it; do not overwrite newer values solely to
   complete verification.

### 7. Record results and retain the fixture for cleanup

| Acceptance check | Current physical-phone result |
| --- | --- |
| Offline page reload and workspace unlock | Pending |
| Offline marker-note and camera-photo save | Pending |
| Saved work survives reload and phone lock | Pending |
| Reconnection with the original account | Pending |
| Synchronization completes; queue reaches zero | Pending |
| Independent desktop readback and correct photo orientation | Pending |
| Interrupted synchronization retries without duplicates | Pending |
| Native keyboard/camera controls remain usable | Pending |

Record **Pass**, **Fail**, or **Inconclusive**, plus date/time, device/OS/browser,
marker ID, photo formats, exact errors and screenshots of relevant status
messages. Record outdoor readability and one-handed use if tested; do not infer
those results from indoor checks. Exclude passphrases, tokens and credentials.
Phone acceptance remains open until actual results are recorded and reviewed.

After server readback and user confirmation that testing is complete, an
administrator should use the normal audited/recoverable workflow to soft-delete
only this owned test marker, its owned initial/new inspections and uploaded test
photos/associations as appropriate. Preserve audit history and shared assets;
never remove genuine records or unrelated photos. Keep the phone workspace until
readback and cleanup are confirmed, and verify no active fixture records or links
remain. Do not remove the fixture merely because this documentation PR merges.

## Historical automated inspection workflow: October 24, 2026

Run the touch-enabled Chromium journey at 320 × 844 and 390 × 844 against mocked API fixtures. It creates a visit with Front and Back readings and photos, corrects a missing source and face label using the sticky panel, saves with a delayed upload and one failed upload, reloads, resumes the pending queue, reselects the missing file, retries, and opens the resulting gallery.

Assertions cover 44px correction targets, visible correction actions, no settings reset in the sticky panel, no horizontal gallery overflow, the filtered photo count, one saved inspection, two uploaded photos, and no repeated upload of the completed photo. Screenshots capture correction, saving, and saved-gallery states in Playwright's test-results directory. Portrait and landscape regressions check natural image proportions, consistent thumbnail frames, and object-fit contain so the complete photo remains visible.

Commands:

```sh
npm run test:inspections:browser -- --grep 'phone field workflow'
npm run test:inspections:browser
npm run lint
npm run build
```

## Follow-up on a physical phone

The automated journey covers layout, touch-sized controls, data preservation, and simulated connection interruptions. Check these conditions during a real cemetery visit:

1. In bright daylight, read the captions, selected face, missing-item count, and save status without zooming.
2. With one hand, take Front and Back photos, switch faces, correct one required field, and return to review.
3. Use the camera/photo picker with actual large portrait and landscape files; inspect full-size text legibility and orientation.
4. Interrupt connectivity, verify the saved-inspection/photo-retry distinction, reload, and resume the pending files.
5. Confirm native keyboard and camera overlays leave the active field and correction actions reachable.

Browser tests cannot establish outdoor contrast, one-handed comfort, camera behavior, or performance on the user's actual device and network. Record those observations before calling the physical field trial complete.

## Ordered branches

Each branch contains one improvement on top of the previous branch. Review or integrate in this order:

| Branch | Change | Base |
| --- | --- | --- |
| codex/01-photos-first-gallery | One Add photos action, record-specific linking | main |
| codex/02-compact-inspection-corrections | Compact correction row, separate display settings | 01 |
| codex/03-scannable-photo-cards | Consistent uncropped thumbnails, photo action menus | 02 |
| codex/04-inspection-save-status | Unsaved, saving, photo retry, and completion states | 03 |
| codex/05-resumable-inspection-drafts | Explicit browser/account/marker draft recovery | 04 |
| codex/06-phone-field-workflow | Complete touch-phone regression and filtered count clarity | 05 |
