---
---

# Frontend Development

[Documentation Home](index.md) | [Frontend ADR](adr/0001-vite-react-typescript-frontend.md)

## Maintenance and validation guides

- [Automatic formatting](code-formatting.md)
- [Admin panel development](admin-panel-development.md)
- [API response contracts](api-response-contracts.md)
- [Database test fixtures](database-test-fixtures.md)
- [Runtime performance measurement](runtime-performance.md)

These guides describe the changed-file formatting gate, Admin workflow boundaries,
validated response contracts, isolated database fixtures and repeatable performance
measurements. [ADR 0232](adr/0232-maintainability-and-performance-validation.md)
records the decisions and adoption limits. See the
[rebuild guide](rebuild.md#ci-validation-paths) for required CI checks.

## Application Help

`ApplicationHeader` provides Help to every signed-in application role, including
read-only users. It is a native link to the published
[User Guide](https://help.nhcemeteries.org/user-guide.html), with
`target="_blank"` and `rel="noopener noreferrer"`. Above 760px it is a compact **? Help** link beside Sign out, outside the main
action navigation. At 760px and below it appears in the responsive Menu instead.
The two responsive placements share one link definition; only one is visible and
keyboard-accessible at a time. Keep it independent of selection, mutation and draft
reset callbacks so opening documentation leaves the application tab intact.
Header regressions check keyboard activation, isolated opener, retained draft and
selection, no save request, read-only visibility and mobile layout. See
[ADR 0234](adr/0234-application-user-guide-help.md).

## Environment and version identity

The header badge to the right of **Cemetery Map** displays the environment and
application version in every environment, for example **TEST · v0.2.1**. It stays
outside the map and remains available when phone users switch workspaces. Its
tooltip retains the commit SHA,
build timestamp and API base URL. Values come from the build's package/version
metadata, not a hard-coded release number or a browser hostname guess.

`src/config/environment.ts` resolves the label through
`shared/appEnvironment.mjs`. An explicit `VITE_APP_ENV` remains authoritative
(normalized to DEV, TEST, STAGE or PROD). When it is absent, use the selected
Vite mode: dev/development → DEV, test → TEST, stage → STAGE, and prod/production
→ PROD. This keeps sanitized hosted builds correct without restoring environment
files or changing hosted configuration. Invalid explicit labels and unsupported
modes raise an error rather than silently labeling another environment DEV.
Authentication settings, Turnstile requirements, API authorization and deployment
metadata inputs retain their existing controls.

`scripts/frontend-environment.test.mjs` builds the actual environment module
without environment files in all four modes and verifies explicit overrides and
version/SHA/build metadata. Application-header browser regressions check the
visible version badge, title alignment, map clearance and tooltip across phone
and desktop widths.

## Component Boundaries

`useApplicationData` owns startup map/identity/options loading and lookup retry. `useCemeteryScope` owns scope filtering and labels. `selectionPermissions` centralizes selected-record access calculations; the API remains the authorization authority. Behavioral mutation tests in `tests/targeted-mutations.spec.ts` assert state and network effects rather than source formatting.

Keep the application shell responsible for selection, workspace navigation, and coordinating data. Keep workflow-specific state and API operations in the relevant hooks. Preserve the lazy-loading boundaries for administration, reports, and control points.

- `src/components/detail/` contains record views, editors, evidence lists, and galleries; `DetailPanel.tsx` coordinates the appropriate detail view.
- `src/components/admin/use*Administration.ts` owns administration workflow state and operations.
- `src/components/admin/deeds/` separates case filters, lists, editing, actions, and evidence review.
- `src/components/admin/events/` contains independently lazy-loaded audit and system-event tabs; `shared.ts` holds their callback contract and JSON/retention formatting.
- `src/components/admin/north-hills/` separates reading filters, lists, editing, source facts, and candidate matches.
- `DeedsAdminTab.tsx` and `NorthHillsAdminTab.tsx` compose those sections with narrow typed props. Shared types and presentation helpers belong in their domain's `shared.ts`.

Prefer a component with one editing or review responsibility over extending a coordinator with another large form. Avoid copying workflow state into child components unless the child intentionally owns an independent draft.

## Feature Summaries And Marker Quick Actions

After a marker menu jump, `HeadstoneRecord` records the focused heading’s
distance from the sticky menu. When lazy content changes the layout, its
resize observer adjusts only the detail panel and only while the jump is
still active. A changed scroll position with an unchanged heading offset
can be browser scroll anchoring. Leave manual scrolling and focus changes
alone. Run `npm run test:inspections:browser -- marker-sections.spec.ts`
to exercise both delayed loading and ordinary navigation on desktop and phone.

`GraveOverview` and `MarkerOverview` present names, dates, owner names, related features, and `OverviewPhoto`. Marker Overview also presents its latest inspection and permission-aware launch actions; the actual editors remain in Details or the shared photo gallery. `overviewImages.ts` combines and deduplicates photo assets, then uses the gallery's shared ordering in `src/lib/media.ts`. The preview uses `useMediaUrl` for protected media and a read-only modal for enlargement. A missing photo and a failed photo load have distinct messages.

Marker summaries fetch associated gravesite details through the existing authorized API, with at most four requests in flight and stale results discarded on selection changes. The overview shares an AbortController across its bounded request pool, aborts in-flight requests on cleanup or retry, and stops dequeuing linked graves after cancellation. Cancellation does not appear as a failed record. Honor explicit burial links, group people/owners by gravesite, and keep errors distinct from empty records. The API remains responsible for data access; the UI also hides ownership sections unless the selected cemetery is permitted.

`useSelectedRecordDetails` fetches by stable record identity (marker ID, or cemetery ID plus gravesite ID). Replacing a summary for the same selection does not refetch or clear loaded details. Mutations that require server reconciliation must call `refreshDetails`; `preserveCurrent` retains the current details while refreshing the same selection. Selection changes still clear details and owners and abort the previous request. Run `npx playwright test --config playwright.detail-regressions.config.ts` for request-count, refresh/retry, selection, draft, mutation, and photo regressions against the isolated server.

`App` increments `selectionVersion` only for user selections. `DetailPanel` keys the grave/marker panel by feature identity and that version so each click defaults to Overview, including repeat clicks; saves do not reset the tab. It rejects detail objects belonging to a different selection. Shared `DetailTabs` preserves keyboard navigation and draft guards. Gravesite editing belongs in Location, while standalone marker editing belongs in Details.

`tests/overview.spec.ts` covers photos, linked people/owners, permissions, empty and failure states, and selection defaults.

## Shared Controls and Feedback

Use `src/components/ui/` for common behavior:

| Component                                  | Contract                                                                                                                                                                                                                                                                                       |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                                   | Primary, secondary, or danger styling; defaults to `type="button"`. Set `type="submit"` for form submission. `busy` disables the control and exposes `aria-busy`.                                                                                                                              |
| `TextField`                                | Associates its label with the input, assigns an ID when needed, and connects hint/error text through `aria-describedby` and `aria-invalid`.                                                                                                                                                    |
| `Notice`                                   | Uses a status announcement for informational/success feedback and an alert for errors.                                                                                                                                                                                                         |
| `EmptyState`                               | Explains an empty view and can provide a useful next step.                                                                                                                                                                                                                                     |
| `StatusBadge`                              | Combines a text label with a neutral, success, or warning appearance. For cemetery statuses, pass `color` from `statusColors` to preserve the six domain colors with a dot and tinted background. Do not collapse grave statuses into generic tones or communicate status through color alone. |
| `Modal`                                    | Uses native `showModal()`, makes background content inert, wraps Tab/Shift+Tab, handles Escape, and restores focus. It does not dismiss on backdrop clicks.                                                                                                                                    |
| `ConfirmationProvider` / `useConfirmation` | Provides an asynchronous confirmation dialog; Cancel receives initial focus. Await the returned boolean before performing the action.                                                                                                                                                          |

Use `protectDrafts` on editable panels that must check drafts before Escape closes them. Photo viewers and nested action confirmations do not discard editor drafts just by closing. The navigation-discard warning currently uses the browser's synchronous confirmation, independently of `useConfirmation`.

`useRecordOptions` owns the picker's debounced query, offset, remembered selection, loading/error state, and local lookup fallback. `recordOptionsApi` owns authorized requests, endpoint selection, query encoding, and the shared 50-row page size; it requests one extra row to detect another page. The hook derives the next-page flag from the returned rows rather than storing a second pagination flag. Keep the remembered option separate from page matches so an off-page selection remains available without changing the match count. New searches reset the offset immediately while retaining the existing 200 ms debounce. Existing nonempty lookup arrays stay local, including when remote loading is disabled.

Field workspace creation uses only the latest successful cemetery search for the connected account. Retire old options before the debounce interval and cancel obsolete requests with `AbortSignal`. Keep an explicit selection only while its ID is present in the returned rows. The field cemetery selection tests exercise the picker in Chromium and desktop and mobile WebKit.

Run `npx playwright test --config playwright.record-options-regressions.config.ts` for the isolated picker, marker-link, maintenance-task, and offline-fieldwork regressions. The service-worker offline-build test in that set requires `FIELD_BUILD=1` and built assets; it skips against the development server.

### React form event types

Phase 2 replaced the deprecated React `FormEvent` type in 26 files. Use React's `SubmitEvent<HTMLFormElement>` for form submissions and their callback props. Import it as a type from `react` to distinguish it from the browser's native `SubmitEvent`.

`CemeteryMembersAdminTab` uses React's `SyntheticEvent` because the same save handler accepts both a form submission and a click on **Remove membership**. The handler only needs `preventDefault()`. Keep the more specific submit type for handlers called only by forms.

## Error Recovery

Use the shared API client in `src/api/apiClient.ts` for actionable connection, session, permission, conflict, upload, and server-error messages. Unexpected server failures can include a `referenceId`; retain the displayed reference for support without exposing internal exception details.

Distinguish loading, empty, failed, and stale states. Provide scoped retry actions for editing options, photos, reports, place searches, and linked records. Disable lookup-dependent edits and saves until options load. Keep existing drafts after failed saves and label retained report results after a failed request.

Announce validation errors accessibly and associate date errors with their fields. Validate calendar dates, including leap years, while preserving supported partial-date precision. External map-layer notices identify the failed provider, allow per-layer retry, and clear on recovery; Diagram view hides external layers. Control-point load failures must not overwrite unreadable stored data.

The [operator recovery guide](operator-workflows.md#recovering-from-load-and-save-errors) describes the user-facing actions.

## Draft State and Navigation

`src/hooks/useDraftState.ts` intentionally distinguishes edits from loading or accepting a record. It registers committed values during layout, then compares JSON-serializable values against a saved baseline synchronously when navigation or unload is attempted; update values immutably and keep files, DOM nodes, and other non-serializable objects outside this state.

```tsx
const [form, setForm] = useDraftState(initialRecord);

// A functional update edits the draft and retains its baseline.
setForm((current) => ({ ...current, name: nextName }));

// A replacement loads a record or accepts a successful save as the new baseline.
setForm(savedRecord);
```

Do not pass a replacement object from a user-edit handler: that would incorrectly mark the edit as saved. Only establish a new baseline after loading a record, explicitly discarding/reloading, or successfully saving it. A failed save must leave the draft intact. Switching records must be guarded before replacing state.

`App` installs `useDraftNavigationGuard` once. It protects result selection, detail/admin tabs, marked record-selection controls, recognized cancel/close/new/reset buttons, and page exit while tracked drafts exist. Add `data-discard-draft` to a new button that replaces an editor. For map callbacks or keyboard navigation outside those click handlers, call `confirmDiscardChanges()` before changing selection. A confirmed discard resets all registered drafts to their baselines; canceled navigation must not proceed.

Typing and unrelated renders do not serialize drafts for this guard. Clean drafts with the same value/baseline reference skip comparison; separately allocated but JSON-equal drafts remain clean. Confirming discard removes each dirty registration immediately before the next navigation check, restores its baseline value, and runs its discard callback once. Canceling leaves all drafts intact. See [ADR 0206](adr/0206-draft-guard-navigation-comparison.md) for the production profile and repeatable profiling commands.

This tracking is not universal form middleware. Audit new form state and navigation handlers explicitly. Mounted phone views retain their state while hidden; most drafts are not persisted across reloads or browser sessions. Inspection drafts are the explicit exception described below.

Gravesite updates additionally send the detail response's `version` as `expectedVersion`. HTTP 409 preserves the draft and requires an explicit reload/reconciliation. Keep this concurrency check distinct from the local unsaved-edit warning. Async save completion may update the map data, but must not reselect a grave after the user has selected another record.

### Cemetery rules draft protection

`CemeteryRules` maintains its own draft and registers one `beforeunload` listener while a draft exists. Typing keeps the same listener in place. A failed save leaves the draft and warning active. A successful save, confirmed discard, or unmount removes the listener. Both the rules editor and the shared draft guard call `event.preventDefault()` to request the browser’s confirmation dialog.

The [cemetery rules workflow](operator-workflows.md#editing-cemetery-rules) is covered by `tests/application-header.spec.ts`. The test dispatches a cancelable event and counts calls to `preventDefault()` to detect duplicate handlers without opening a native browser dialog. Run the focused check with

```bash
APP_ENV=test BROWSER_SUITE=fixture npx playwright test tests/application-header.spec.ts --grep "rules editor retains"
```

## Styling and Responsive Layout

`src/styles/tokens.css` defines shared colors, spacing, type sizes, radii, and control sizing. Reuse these tokens when extending controls. Standard form controls
use `--control-height` (38px), compact filters/tooling use
`--control-height-compact` (36px), and shared field borders/radii use
`--control-border` / `--control-radius`. Map icon buttons, phone navigation and
other explicit touch targets retain their own dimensions. Button fill uses
`--color-action`; keyboard focus uses `--focus`.

`src/components/ui/ui.css` supplies low-specificity text/select/textarea defaults
for standalone controls as well as native 16px checkbox/radio sizing. Keep binary
controls outside full-width text-field rules. Checkbox labels use an aligned row
with a full control-height click target; the square itself remains 16px. Textareas
inherit the application font. Use the shared Button/Notice components for new
standalone actions and feedback; existing detail/admin/report errors share the
error color tokens. Preserve status/map colors and permission/draft behavior.

Run `npm run test:ui:browser` for isolated fixture-based checks across the map,
record/detail editors, administration, reports, photos, profiles, fieldwork,
exports, tasks and access requests. This uses a dedicated Vite server on port
5197 with no real API target, rather than an existing DEV or hosted session.
It includes compact control-point tools, keyboard focus, checkbox geometry,
multiline typography and phone-width overflow regressions. One built-offline-shell
case is intentionally reserved for the separate built field test configuration.
At 800px and below, lookup cards stack all named fields in DOM order. The mobile
`grid-area` reset must match the specificity of the desktop label/description and
source-field placement rules; clearing `grid-template-areas` alone leaves named
placements that can create overlapping implicit tracks. Cover existing and new
cards for plain, source-enabled, rank and grave-feature lookups on both sides of
the breakpoint. Access-request Refresh uses the shared secondary Button with its
busy/disabled state; it remains a read-only queue reload, not a user-form submit.
See the [dated consistency review](ui-consistency-review.md) for scope and findings.

The stylesheet entry remains `src/styles.css`:

- core map and general layout: `src/styles/core-map.css`;
- record details and administration: `src/styles/detail.css` and `src/styles/admin.css`;
- report/print and control-point styles: `src/components/reports.css` and `src/components/control-points.css`;
- common UI controls, focus outlines, and reduced-motion behavior: `src/components/ui/ui.css`;
- breakpoint overrides and phone navigation: `src/styles/responsive.css`.

`src/styles/admin.css` is an ordered import entry for the feature sections in `src/styles/admin/` (workspace, deeds, records, data quality, source people, OCR readings, and events). Keep cross-feature selectors in their existing section when their position affects the cascade.

`src/styles/detail.css` imports record sections from `src/components/detail/styles/`, alongside the detail components. These cover ownership, burial, review, marker geometry, maintenance, photos, and timeline evidence.

`src/styles/core-map.css` imports the ordered foundation/account, panel, search, map control, map key, and toolbar/modal sections from `src/styles/map/`.

Preserve cascade order when moving rules. Check print output when changing report or modal styles. At 760 pixels or less, Search/Map/Details are separate visible views while their components remain mounted. The map uses a resize observer when its container changes size. Keep map view and selection controls in the wrapping toolbar, zoom controls in their separate column, and measurement feedback in toolbar flow.

## Signed-In Workspace

`ApplicationHeader` displays the title and cemetery count, Reports/Control/Admin actions, and account controls in the normal-flow header above `App`'s workspace. Its styles live in `src/components/application-header.css`. `AuthenticatedShell` supplies identity and guarded logout through `SessionContext`; the header also works when authentication is disabled. Keep the workspace grid shrinkable and account text ellipsized. At 760 pixels or less, a Menu disclosure shows the application actions; Escape collapses it and restores focus to its toggle. Dialogs live outside the map panel so actions work from phone Search and Details views. Signing out checks tracked drafts before invoking Auth0 logout.

`tests/auth-layout.spec.ts` runs the production shell with a controlled Auth0 context, so layout tests exercise the signed-in controls even when normal TEST authentication is disabled. Cover long identities, fallback labels, phone navigation, logout/canceled logout, and report print visibility. The application header is excluded from print output while reports remain printable. `tests/application-header.spec.ts` additionally covers header sizing, the phone menu, permissions, and dialogs launched while the map is hidden.

### Auth0 initialization and recovery

`resolveAuth0Config` in `src/config/auth0.ts` validates the [frontend settings](auth0-test-tenant.md#application-environment) and uses the same hostname check as the browser security headers. Keep the disabled and invalid states distinct. An invalid configuration blocks protected screens while leaving `/request-access` and the local `/field/` workspace available.

`CemeteryAuthProvider` supplies both entry points with the same client, audience, scope, and current-origin callback. The main workspace uses redirect sign-in. Field collection uses a popup and limits the error boundary to the connection controls so a failed SDK startup leaves the editor mounted. `useCemeteryAuth` installs the token provider before child effects issue requests and clears it on cleanup or an identity change.

Handle SDK startup exceptions, hook errors, and rejected sign-in actions separately. Map stable error codes to recovery instructions with `signInMessage`. Keep raw SDK messages and callback parameters out of the UI.

Run these checks from the repository root. The recovery tests use the Auth0 SDK with fixture settings and intercept the authorization redirect. A live tenant sign-in still needs separate verification.

```bash
node --test scripts/frontend-auth.test.mjs
APP_ENV=test BROWSER_SUITE=fixture npx playwright test tests/auth-startup.spec.ts tests/auth-recovery.spec.ts tests/offline-fieldwork.spec.ts
npx playwright test --config playwright.webkit.config.ts tests/auth-recovery.spec.ts
npx playwright test --config playwright.field-offline.config.ts
```

## Protected Photos

Use `src/hooks/useMediaUrl.ts` for protected media, as the gallery and marker reports do. It fetches same-API-origin `/media/` images through `authorizedFetch`, creates an object URL, aborts stale loads, and revokes the object URL on cleanup. Gallery downloads begin near the viewport, preview existing thumbnails, and load originals in a viewer only when opened. Protected downloads remain uncached; report photos remain eager for printing. External image URLs bypass the authenticated fetch. Do not use a plain `<img src="/media/...">` for protected assets or persist a temporary `blob:` URL as a share link.

## Offline field assets

After Vite writes the build, `scripts/fieldAssets.ts` reads `.vite/manifest.json`
and generates `field-assets.json` for the service worker. It follows static
imports, styles and assets from `index.html` and `FieldCollectionPage.tsx`.
Other lazy routes stay online. If a field feature needs a new dynamic import
offline, include it explicitly and exercise it in the disconnected browser test.

The manifest includes SHA-256 digests for the built HTML and each listed
asset. Serve the exact build output with the correct content types. An HTML
rewrite, login redirect or mixed deployment can prevent preparation. The
worker checks the manifest revision, response type and bytes before publishing
a new cache. It reuses matching files from the current and previous versions
and processes at most four files at once. Concurrent requests share the same
preparation within a worker.

New versions are staged separately. The worker updates the cache pointer only
after every file is ready. A failed update leaves the prior version available.
Preparing the same version again repairs missing or invalid files. Offline
navigation can fall back to the previous version if the active cache has
lost entries. Keep API responses, authenticated media and device drafts out
of the shell cache.

The field service worker tries the network first on same-origin GET navigations
to `/field` and `/field/`. Its five-second deadline covers the HTML body as well
as the response headers. Network failures, timeouts and HTTP 408, 500, 502,
503 or 504 can use a complete prepared shell. Without one, the original HTTP
error passes through or the navigation fails. Sign-in redirects, 401, 403,
404 and 429 pass through unchanged. Each new navigation tries the network
again. The built `tests/field-cache.spec.ts` suite covers both paths.

Import MapLibre styles first in `src/styles.css`. A direct CSS import in
`src/main.tsx` grouped the map worker URL with the shared entry and added the
worker to the offline download. Keep shared chunks even when their names
suggest another workspace. The field page depends on some of their exports.

The build enforces **256 KiB gzip** across the listed assets, including shared
JavaScript, CSS and fonts. This excludes the field HTML, service worker,
manifest and user data. The 15 KiB limit on the field JavaScript chunk still
applies separately. Run `node --test scripts/fieldAssets.test.mjs` and
`npx playwright test --config playwright.field-offline.config.ts` to check
asset selection, offline reload, encrypted drafts, photo uploads, synchronization
retries and main-map startup.

## Reports

`ReportsPanel` composes controls around `useReportWorkflow`, which owns catalog loading, selected parameters, report execution, query matching, and stale-result feedback. Catalog loading has separate state from execution. Editing a parameter or question, choosing an example, switching reports or cemeteries, starting another request or closing the panel cancels the active execution. The guided query and its fallback report share one abort signal. Check it before applying results, matched parameters, feedback or loading state.

Keep previous results labeled during refresh and after edits or failures. Disable Print and exclude stale marker pages from print media until a successful response replaces them. `tests/report-freshness.spec.ts` exercises cancellation, late responses, recovery and browser printing in Chromium and desktop and mobile WebKit.

Parameters are associated with the selected report rather than reset by an effect, so query-supplied values survive a report change. Printable marker pages and their protected-photo rendering live in `components/reports/MarkerBurialPages.tsx`. Keep API response shapes and print styling stable when extending either layer.

## Map Geometry and Highlighting

`CemeteryMap` owns map creation, teardown, viewport fitting, click selection, and the toolbar. `useCemeteryMapSources` synchronizes each geometry collection independently and applies status filters and feature-state highlights. `cemeteryMapMeasurement` owns measurement GeoJSON, layer definitions, distance calculation, and formatting. Selection callbacks use Effect Events so map listeners see current callbacks without rebuilding the map. Preserve collection-specific effect dependencies and keep creation/cleanup paired when extending these modules.

### Map scale

`watchMapScale` in `cemeteryMapScale.ts` groups MapLibre load, move and zoom
events into one pending animation frame. It reads the latest latitude and zoom,
then formats labels and updates React only when the displayed fraction, distance,
bar width or segment width changes. The bar and its halves round independently.
Cleanup cancels pending work and unsubscribes before the map is removed.

Run `npm run benchmark:map -- map-scale.spec.ts` to compare per-event work with
frame-based updates on the same MapLibre camera path. Each scenario makes three
camera changes per frame for 20 frames. A local Chromium run recorded:

| Camera path                    | Per-event calculations | Frame samples | Scale updates |
| ------------------------------ | ---------------------: | ------------: | ------------: |
| Zoom                           |                    120 |            20 |            20 |
| Eastward pan at fixed latitude |                     60 |            20 |             1 |

The benchmark verifies the final scale for every frame. It counts calls to the
scale update callback. React can batch these calls, so the counts do not measure
render time. The runtime benchmark artifact includes `map-scale.json`.

### Map regression tests

Run `npx playwright test --config playwright.map-regressions.config.ts` for isolated, database-free map regressions, including worker startup, provider retries, highlighting, status filters, cemetery scope, measurement, zoom/fit, and responsive navigation. Measurement regressions exercise real canvas clicks and verify that unrelated geometry sources are not resubmitted.

Graves, lots, and markers have stable GeoJSON feature IDs. Selection and search use MapLibre feature state in paint expressions, with `mapHighlightState.ts` applying only changed IDs. They do not rebuild geometry. Linked marker IDs are indexed by grave, and selecting a marker takes precedence over highlighting markers associated with the selected grave.

Source-update effects depend on their geometry collections: boundaries, sections, restricted areas, lots, visible graves, and markers. Marker data also depends on veteran flags. Preserve stable collection references for unrelated edits so a record change does not reload every map layer. Feature IDs must remain stable across source updates; the browser regression verifies highlighting survives a geometry refresh and Diagram mode.

Run `tests/map-highlighting.spec.ts` to check real MapLibre source-update counts alongside selection and search behavior; it expects zero additional GeoJSON `setData` calls for those interactions.

### Incremental MapLibre updates

Graves, lots, and markers use stable feature IDs and detached snapshots.
Compare coordinate values and scalar properties directly, including when
the caller mutates the same input object. Reuse unchanged parts of the
previous snapshot. Copy changed values before handing them to MapLibre
so the worker and the snapshot never share mutable geometry or properties.
The JSON fallback preserves omitted fields, nested values and geometry
metadata. Keep this logic separate from the replacement-only overlays.

For sparse edits, send only changed geometry, added or changed properties,
and removed property names to `updateData`. A status change leaves the
polygon untouched. A coordinate change leaves the properties untouched.
Initial loads, invalid IDs, and changes affecting more than a quarter of
the new collection (with a minimum allowance of one change) use `setData`.

Run `npm run benchmark:map -- map-updates.spec.ts` to compare worker update
times for 1,000 and 5,000 gravesites. The application measurement includes
snapshot comparison. `applicationMedianJsonBytes` measures the UTF-8 JSON
size of the application diff outside the timed interval. It is a proxy
for the worker payload. Browser structured-clone sizes and timings vary.

The same command attaches `map-change-detection.json` for 1,000, 5,000 and
10,000 synthetic grave polygons. It measures the updater with a stub source,
excluding fixture construction and worker time. Each scenario alternates
independent copies, discards three warm-up batches and reports the median of
eleven batches of four operations. Compare the same browser and machine with
the same benchmark file on both revisions. Check the initial load, unchanged
refresh, one status edit, one coordinate edit and collection-wide status change.
The benchmark asserts worker call counts and sparse update IDs. Keep elapsed
times informational because browser scheduling and garbage collection vary.

### Recovering from MapLibre source errors

MapLibre GL JS 6.23.0 can emit a source `error` event and still resolve the worker update promise. In `geoJsonSourceUpdates.ts`, listen on the individual source during each write and unsubscribe in `finally`. Treat an error event or a rejected promise as a failure. Only advance the snapshot after a successful write.

For graves, lots, and markers, a failed `updateData` invalidates the snapshot because the worker may have applied part of the change. Retry once with a full `setData` only if the update is still current. If another edit, a cemetery switch, or map teardown supersedes the update, skip recovery. The next current write rebuilds the source even if its input matches the old snapshot. A failed full write also invalidates the snapshot. Each source has its own queue. Only the current effect can change its warning.

`useMapSource` uses full replacements for boundaries, sections, restricted areas, measurements, and control points. Each write gets one automatic retry while still current. If both attempts fail, the user can retry just that layer. The retired control-point collector is tested in isolation. Retrying its map does not write to browser storage.

Run `node --test scripts/geojson-source-updates.test.mjs` to check snapshot invalidation, listener cleanup, rapid saves, and cemetery switching. The map regression suite includes `tests/map-source-updates.spec.ts`, which forces worker failures and checks the rendered grave status, selection, warning, and retry behavior. Both automatic and manual recovery must leave the original save as the only PATCH request.

## API deadlines and retries

Use `authorizedFetch` for protected requests and `publicFetch` for public
submissions. Both accept `timeoutMs` and a caller's `signal`. Reads default to
30 seconds. Writes, uploads and `downloadFile` transfers default to 120 seconds.
The deadline includes waiting for a token and reading the response body.
Cancelling a request stops that caller without cancelling shared sign-in work.

Maintenance task, cemetery and assignee searches cancel outstanding reads
when their filters change or the view closes. Keep the debounce for searches
and clear its timer during cleanup. The Policies tab cancels initial loads,
history pages and post-save reads when the tab closes or its administrative
scope changes. Keep preview and save requests independent of read cancellation.
Check the caller’s signal before updating results, errors or loading indicators
so cancelled requests stay silent and genuine timeouts remain visible.

Only the startup map GET retries automatically. It allows five attempts,
up to 20 seconds each, within 45 seconds including delays. Network failures,
request timeouts and HTTP 408, 429, 500, 502, 503 and 504 use delays of
200, 400, 800 and 1,600 ms. A longer `Retry-After` in seconds or HTTP date
format takes precedence. Stop if the wait exceeds 10 seconds or would exhaust
the remaining budget. Sign-in errors, cancelled requests and malformed JSON
stop immediately.

A timed-out write may have reached the server. Check the saved record before
submitting again. Never replay a save or upload automatically.

## Local cemetery search

Local search uses the same cemetery-scoped collections as the map.
The first nonblank query indexes gravesite labels and former labels,
section/block/lot identifiers, lot names, and monument IDs. Each collection
has its own weakly keyed cache. Replace the affected array when updating
records so the next query sees the change. Query strings and result lists
are never stored in the indexes.

Keep status filtering separate from normalized text. Monuments use the
latest grave lookup keyed by cemetery and gravesite ID. Unlinked markers
use the unknown status. An empty successful API result takes precedence
over local gravesite matches. A failed request restores local fallback.
Run the map regression suite for cache reuse, scope, ordering, and fallback
coverage.

## Gravesite detail performance

Keep graves, lots, and monument summaries scoped to the selected gravesite’s
cemetery. `useGraveCemeteryRecords` skips filtering without a selection and
memoizes each collection independently. Replace changed arrays when saving
records so the relevant collection refreshes.

Only the Location tab needs lot suggestions. For an unassigned gravesite,
prefer a unique lot containing a linked marker, then try the gravesite
center. Keep the suggestion advisory until the user saves an assignment.
`tests/grave-lot-inference.spec.ts` checks when inference runs and covers
overlapping lots and matching gravesite IDs in different cemeteries.

## Gravesite editor downloads

Opening Location loads `GraveSpaceRecord` and its lot inference code.
Readers can view the record. Existing permissions control editing and lot
assignment. Keep geometry metadata outside the loading boundary so it
remains visible if the record download is slow or fails.

Load `CreateBurialForm` only when a user with burial editing permission
selects Add burial. The form imports the shared `BurialRecord` directly
so Vite can fetch both together. Existing burials still load independently
on People. Cancelling a pending form returns to the burial list. Ownership
and existing burials remain usable if the form download fails.

`tests/module-recovery.spec.ts` checks these boundaries with both development
modules and built assets, including reuse, permissions, selection changes,
cancellation, and download failures.

## Birth and death location searches

The burial editor tracks birth and death lookups independently. Editing search
text or choosing a dropdown value clears that field’s matches, messages and
retry buttons and cancels any pending request. A new search hides the previous
matches immediately. Failed searches and verifications keep the selected place.

Choosing **Use** starts verification. Saving waits until both fields finish
verification or the user cancels their pending choices. A search alone leaves
saving available. Closing the editor or reloading after a conflict discards both
lookups. A canceled request may already have imported a place on the server,
but its response cannot change the burial draft.

`tests/burial-place-search.spec.ts` checks delayed responses, retries, overrides,
conflict recovery and saved place IDs in Chromium and desktop and mobile WebKit.

## Ownership management downloads

Keep `OwnershipRecords` behind both the People tab and `canViewOwnership`.
The first authorized visit downloads the current owner list and ownership
editors together. Subsequent visits reuse the module with the selected
gravesite’s data. Overview summaries, burials, approved exceptions, and
the read-only ownership timeline remain independent of this download.

Keep the loading and recovery boundary around this section alone. The
module recovery tests exercise both the Vite development server and
built assets. The download boundary is a performance optimization.
Continue to enforce permissions in the UI and API.

## Administrative search cancellation

Deeds evidence, North Hills Readings, Source People, Audit and System each
use a separate `useAdminSearch` instance. Pass its signal to the search GET.
Editing filters, starting a replacement search or leaving the tab cancels
obsolete work. The last completed list remains available while filters change.
Only the current request can replace results, report a failure or finish the
loading indicator. Changes to a mapping, reading or source person also cancel
a pending lookup that could replace the editor. Keep writes independent of
the lookup signal.

Source People keeps the selected ID paired with its draft. If a successful
search excludes the edited person, canceling the discard prompt keeps the
list and draft. Accepting it opens a blank record. The same reset happens
without prompting for an unchanged record. A failed search preserves edits.

`tests/admin-search-cancellation.spec.ts` exercises delayed responses, filter
changes, tab navigation, retry and the IDs and fields sent by the editors.

## Filtering deed investigation cases

In **Admin → Deeds**, **Find cases** refreshes the selected case and action
from the returned records. If the case disappears, the editor loads the first
match and clears the action. No matches open a blank case with action saving
disabled. Failed searches leave both drafts intact. A successful search asks
before replacing unsaved changes. Cancel keeps the current list and drafts.

Editing a case or action, changing filters, choosing a record, starting a new
case or leaving Deeds cancels pending case searches. The workbench locks during
writes so a delayed save cannot switch the editor back to a previous case.
`tests/deed-investigation-cases.spec.ts` checks the submitted IDs and fields,
draft protection, delayed responses and saves.

## Searching the imported deed registry

**Find imported record** searches only when clicked. Changing an owner's name,
adding or removing an owner, switching entry methods or events, or closing the
form cancels pending searches and clears matches, empty results and search
errors. Returning to the same names requires a fresh search. Starting another
search also hides previous matches while the request is pending.

**Use this record** fills the current deed draft. For a single owner it fills
missing street, municipality and state fields while preserving existing values.
A failed lookup leaves the draft and any save error intact. Saving remains a
separate action. `tests/deed-registry-search.spec.ts` covers these search
transitions in Chromium and desktop and mobile WebKit.

## Retrying ownership transactions

Record deed or transfer assigns a new UUID to each draft. The POST to
`/api/cemeteries/:cemeteryId/grave-spaces/:id/ownership-events` requires
that UUID in `operationId`. If the response is lost, retry the unchanged
draft in the same form. Closing or reloading starts a new request. Check
ownership history before re-entering a transaction.

The server checks cemetery access and resolves the selected lot or gravesites
before replay. It commits the event, parties, rights and actor-specific receipt
together. Only the event ID is stored in the receipt response. A matching retry
returns that ID. Reusing a committed ID with different validated data or
different resolved targets returns HTTP 409. Review the ownership history if
the event or its rights have been removed. Separate drafts can intentionally
record similar transactions. PATCH edits continue to require an ownership revision.

`scripts/ownership-retries.integration.mjs` covers rollback, concurrent saves,
and all three ownership scopes. `tests/ownership-retries.spec.ts` exercises
interrupted responses, conflict recovery and new drafts in Chromium and WebKit.

## Add Gravesite performance

The Add Gravesite form downloads on first use by an administrator or
cemetery administrator. Users can cancel while it loads. Reopening the
form reuses the downloaded module. Keep filtering inside the lazy form
so the map does no work preparing these options while the form is closed.

The form indexes restricted gravesite IDs for the selected cemetery in a
memoized set, then filters monuments in one pass. This keeps the work
linear in the number of gravesites and monuments. Unlinked monuments
remain available. An explicit map pick can include a restricted monument
only within the selected cemetery. The module recovery and map controls
Playwright tests cover these behaviors.

## Saving a gravesite and monument

Add Gravesite sends one POST to `/api/cemeteries/:cemeteryId/grave-spaces`.
Each open form keeps one UUID in `operationId`. Use `anchorMode: "gravesite"`
for a standalone record. With `anchorMode: "monument"`, send either
`monumentId` for an existing monument or `createMonument: true` for a new one.
The server resolves existing coordinates and cemetery membership. For a new monument,
the server resolves `flat_markers_only` and `single_primary_marker` from the
new gravesite inside the transaction. Either policy requires `flat_marker`.
Otherwise the default is `upright_headstone`. Use the database policy resolver
so block overrides apply and section labels never determine the result.
Prohibitions on interactive creation still take precedence. Missing or inactive
marker types or `unknown` scope, material or condition options roll back the save.

The separate Add Marker form retains its flat first marker and optional
footstone defaults. It limits choices to permitted types and requires an
explicit selection when a preferred lookup is missing. If a flat marker is
required and unavailable, saving stays disabled.

The gravesite, optional monument, primary link and request receipt commit
together. After an interrupted response, retry unchanged in the same form.
The server checks the actor and cemetery access before replaying a saved
request. Changing an already committed request returns HTTP 409. Closing or
reloading starts a new request, so check for the saved record before re-entering it.
The PostgreSQL regression in `scripts/gravesite-monument.integration.mjs`
exercises rollback and replay. The Chromium and WebKit suites run
`tests/gravesite-creation.spec.ts` against mocked responses.

## Retrying Add Marker on an existing gravesite

The standalone Add Marker form sends a required UUID in `operationId` to
`POST /api/cemeteries/:cemeteryId/gravesites/:graveSpaceId/headstones`.
Each newly opened draft gets a fresh ID. After a lost response, retry the
unchanged draft in the same form. If you close or reload the form, check
the gravesite for the saved marker before adding another.

The server commits the marker, link and actor-specific receipt together.
On retry it verifies access, the request contents and the current link before
returning the saved marker. A changed request or a missing original marker
or link returns HTTP 409. Independent drafts can still add distinct markers
with matching descriptions. Combined Add Gravesite saves keep one outer receipt.

If a relationship change succeeds but refreshing details fails, reopen the
marker to reload its links. Submitting the relationship again repeats the write.
The PostgreSQL tests in `scripts/standalone-marker.integration.mjs` cover
rollback, concurrent submissions and replay. The browser tests in
`tests/standalone-marker.spec.ts` and `tests/marker-sections.spec.ts` cover
lost responses and relationship refresh failures.

## Recovering from failed module downloads

Use `lazyModule` from `src/lazyModule.ts` for new lazy components and keep
their existing React Suspense loading states. The loader handles browser
dynamic import download failures and Vite CSS preload failures at the
affected component. Other errors propagate normally. Leave Vite's
`vite:preloadError` event uncancelled so the import promise rejects.

If a deployment replaces a file while a page is open, minimize the recovery
notice, save any edits, then reopen the notice and choose **Refresh page**.
Refresh requires confirmation and keeps the existing unsaved-change guards.
While offline, keep the page open. Reconnecting enables refresh without
automatically reloading the workspace.

Run `npx playwright test --config playwright.field-offline.config.ts` to
verify missing and interrupted downloads against compiled assets, including
draft protection and offline field loading.

## Validation

`npm run lint` runs `eslint . --max-warnings 0` locally and in CI. Any ESLint
warning or error fails the check. The separate `npm run lint:assertions`
report remains advisory.

Only TypeScript and TSX files under `src/` use type information from
`tsconfig.app.json`. ESLint reports invalid awaits and unhandled promises as
errors, and misused promises and deprecated APIs as warnings. Handle rejections
before using `void` to mark a promise as intentionally detached.

### String conversions

`@typescript-eslint/no-base-to-string` runs as an error with `checkUnknown: true`
in application TypeScript. Narrow unknown values before converting
them to text. Use the report placeholder (—) for unsupported cell values
and accept only strings for photo URLs, transcriptions and text form fields.
Marker reports group by marker UUID, then fall back to a marker ID. Keep
rows without either identifier separate. Use only string IDs for nested
offline conflict paths and validate inspection source types before restoring drafts.

Offline conflict reviews show lookup labels where available and preserve
structured values as JSON so reviewers can compare the actual changes.

### Exhaustive switches

`@typescript-eslint/switch-exhaustiveness-check` reports missing union cases
as errors. Use a `default` only when every remaining value should share the
same behavior. For example, Admin navigation can select most tabs directly,
but the [workflow renderer](admin-panel-development.md) needs an explicit
case for each tab. A return after the switch does not cover omitted cases.

### Exceptions and void expressions

- `@typescript-eslint/only-throw-error` requires an error object for new
  throws. Narrow `any` or `unknown` values before throwing them. You can
  rethrow a caught exception directly to preserve its original stack.
- `@typescript-eslint/no-confusing-void-expression` rejects using a
  `void` result as a value, such as `const result = setOpen(true)`.
  Shorthand callbacks such as `onClick={() => setOpen(true)}` remain valid.

### Asynchronous callbacks

Phase 4 cleared all 32 `@typescript-eslint/no-misused-promises` warnings
across 23 application files. The rule still warns on new violations.

When React or a browser API expects a callback that returns `void`, pass a
synchronous function. For example, `onSubmit={(event) => void submit(event)}`
calls an async form handler. Inside `submit`, call `event.preventDefault()`
before the first `await`, catch failures and show the user how to recover.
Use `finally` to reset any busy state. The `void` operator alone does not
handle a rejected promise.

`TaskReminderLink` uses one synchronous callback for the initial refresh,
the focus listener and the one-minute timer. Cleanup removes that same listener
and clears the timer. The regression in `tests/maintenance-tasks.spec.ts`
verifies that a failed refresh clears the count and the next focus restores
it without an uncaught page error.

### Type assertions

Phase 5 resolved all seven findings from `npm run lint:assertions`. This
read-only command runs `@typescript-eslint/no-unnecessary-type-assertion`
on application TypeScript. Review each finding manually and run
`npm run build:test` afterward. Removing an assertion can change the type
that TypeScript infers.

- GeoJSON geometry and the two media removal and reordering helpers already
  had the types they needed. Removing those three assertions was sufficient.
- For parcel tiles and PASDA imagery, use MapLibre's
  `getSource<RasterTileSource>` and `getSource<ImageSource>`. Both lookups
  can return `undefined`, so keep the missing-source checks.
- The maintenance task draft takes its target type from
  `SaveMaintenanceRecordInput["targetType"]`. The form validates the selected
  value before updating the draft. The regression in `tests/maintenance-tasks.spec.ts`
  verifies that switching from a marker to a gravesite clears the previous selection.
- Report state declares its parameter values as `Record<string, string>`
  so the form can look up parameters by name even when the initial object is empty.

### Browser tests

To run mocked Chromium tests alongside WebKit or offline checks, use
`BROWSER_SUITE=fixture APP_ENV=test npm run test:e2e`. Fixture servers use
distinct ports and Vite caches under `node_modules/.vite-playwright/<suite>`.
Unmocked API requests go to a closed loopback port. The offline and workflow
smoke suites build into `.runtime/field-offline/dist` and
`.runtime/workflow-smoke/dist`, respectively.

Playwright clears its output directory at startup. Keep the suite defaults
under `test-results/` (including `fixture`, `fixture-1` through `fixture-4`,
`webkit` and `database`). Avoid overriding the output with the parent directory
or running two copies of the same suite at once. Run the default suite and
`BROWSER_SUITE=database` separately because they share a real API and database.

For responsive Admin tests, wait for the expected records or edit form before
calling `expectAdminLayout` from `tests/fixtures/adminLayout.ts`. At each of
five viewport widths, the helper polls for horizontal fit, unclipped controls
and at least 10 pixels of clearance below the scrolled workspace. Avoid fixed
waits after resizing. The six-second delays in `tests/map-controls.spec.ts`
deliberately simulate slow module and worker downloads.

Failed tests retain screenshots and traces without automatic retries. Open a
trace with `npx playwright show-trace <path-to-trace.zip>`. The map benchmark
also keeps traces for successful runs.

Prepare a migrated, seeded TEST database using the [rebuild guide](rebuild.md), then run the checks appropriate to the change:

```bash
npm run lint
npm run build:test
npm run test:server
APP_ENV=test npm run test:db-rules
APP_ENV=test npm run test:e2e
```

`tests/improvements.spec.ts` covers delayed saves, conflict recovery, authenticated photos, toolbar overlap/clicks, draft navigation, mobile navigation, and search recovery. `tests/ui.spec.ts` covers keyboard tabs, nested dialog focus, administration rendering/selection, and horizontal overflow. Responsive tests save screenshots under Playwright's `test-results/` output. Review these images as well as assertions; overflow checks alone do not catch overlapping controls.

Shared browser fixtures live in `tests/fixtures/cemetery.ts`. The nested-dialog harness and its mounting helper are test-only files. Keep API mocking limited to the boundaries a test needs, and retain API-backed coverage for real record reads and mutations. CI rebuilds TEST and runs lint, build, server, database, and browser checks. Test counts change as coverage grows; use the current run's results rather than a fixed documented count.

## Inspection Faces And Photo Links

`MonumentInspections` coordinates selection, required-field navigation, and inspection/photo saves. `useInspectionDraft` owns draft registration and account/marker-scoped browser recovery, including the current step and face. Recovery writes debounce for 350 ms and flush synchronously on page hiding, unload, or editor unmount. Saving or discarding cancels queued writes before clearing storage. `useInspectionPhotoLinks` owns abortable linked-photo loading and retries. `useInspectionDisplayPreferences` owns persisted disclosure choices, reset confirmation timing, and reset focus targets; `InspectionDisplaySettings` renders those controls without adding layout wrappers. Keep these hooks inside the account/marker-keyed editor so changing identity or marker resets their state.

Run `npm run test:inspections:browser` for the isolated mocked-API browser regression suite; it starts its own Vite server on port 5199 and does not require a database.

`editableMarkerFaces` supplies a single Front face for older responses with no faces, preserving current text, status, legibility and unassigned historical readings. The database persists this default on creation and migration 491 backfills old records. Keep at least one face in editors and disable removal of the final face; an empty reading is distinct from an empty face list. Inspection draft fallback uses the selected visit’s own text and defaults its label to Front. Migration 492 updates persisted single-face labels without changing IDs or readings. Front remains eligible for the simple inscription editor; Manage faces opens the labeled editor.

`InscriptionFields` presents mutually exclusive Illegible/Blank checkboxes using
the existing status and current-legibility values. Real current text disables
both controls. `inscriptionPlaceholder` recognizes only complete bracketed values
(after trimming outer whitespace and ignoring case); ordinary words and mixed
transcriptions are never reclassified. `editableMarkerFaces` normalizes legacy
marker-only text in the editing draft, and save/create boundaries normalize exact
standalone markers. Do not normalize on every keystroke: `[blank]` may be the
beginning of a legitimate longer reading. Historical transcriptions and inspection
snapshots remain independent. The checkbox state, mixed-text protection and
preservation workflow are covered in `tests/inscription-status.spec.ts`.

`MonumentInspections.tsx` owns the selected visit and its draft. The dropdown defaults to the latest visit; new drafts copy the selected general inscription and face IDs, labels, and readings, without media IDs or photo context links. Each saved visit has an independent face snapshot. `MarkerFaces.tsx` still manages monument face definitions and linked people; visit-specific readings belong in the inspection editor. Keep unknown-face historical readings in the general inscription. See [Inspection History](operator-workflows.md#inspection-history) and [ADR 0069](adr/0069-marker-faces.md) for the original marker-face model.

Back readings use the same face model as every other side. Do not reintroduce `backDescription` or a separate back field; migration 490 removes the database column, and nonempty legacy API payloads receive an actionable validation error. Printed reports use the combined face inscription.

`MonumentPhotosProvider` in `DetailPanel` owns a single lazily loaded `PhotoWorkspace` for the selected marker/gravesite panel. Marker, inspection, maintenance and persistent face entry points all open this gallery. `RecordPhotos` is an entry point, not another gallery. The workspace filters by record, face and maintenance timing, renders each asset once with all its association labels, and derives inspection faces from their own snapshots. The library picker in inspection drafts shares `PhotoControls` thumbnails and selection cards with other photo controls.

The gallery keeps one `MediaGallery` mounted during association refreshes and uses `showAll` to avoid a second gallery modal. Authenticated media, primary ordering and deletion retain their existing implementations. The association editor supplies one face/timing pair to existing-photo links and uploads. Failed refreshes are distinct from failed mutations/uploads, so a successful upload is never repeated merely because reading its associations failed. Protect pending file/link edits on modal close and context/mode switches; disable switching during uploads. Load the workspace on demand to preserve application startup bundle budgets. See [ADR 0112](adr/0112-unified-marker-photo-gallery.md).

Thumbnails use `useNearViewport` and `useMediaUrl`, and gallery cards display filenames. Keep `MediaGallery` mounted while record links refresh after an upload: replacing it with a loading branch discards loaded previews and resets lazy loading. Announce refresh with `aria-busy` and the loading empty message instead.

Focused regression commands:

```bash
npm run test:inspections:browser
APP_ENV=test npm run test:inspections:db
```

The browser command runs inspection, record-photo, marker-face, inscription-status, saved-draft and overview regressions against a separate Vite server on port 5199 with mocked API state; it does not change saved DEV records. Coverage includes independent visits and face readings, copy/cancel/save/reload, thumbnail previews and metadata, link/unlink, narrow layouts, and delayed upload-link refreshes. The database command requires a migrated, seeded TEST database and runs the mandatory-face, inspection, photo-context, and face regression scripts. Fixtures create temporary records inside rollback transactions using `scripts/lib/inspection-fixtures.mjs`; they do not require Trinity monuments or leave test inspections behind. These checks also run within the broader CI suites. Historical migration fixtures use `scripts/lib/legacy-table-fixtures.mjs` to omit the post-491 face check from temporary copies of older tables: PostgreSQL copies checks through `LIKE INCLUDING ALL`, but does not copy the insert trigger that creates default faces. Production tables keep both trigger and check.

## Local Scratch Scripts

Keep disposable investigations under root `tmp/`, which Git and ESLint ignore. Maintained application, server, test, and script sources remain linted. Move a reusable tool into `scripts/` with tests before committing it. `ApplicationRoot` owns route composition and lazy components so the bootstrap file remains compatible with Fast Refresh linting.

Inspection drafts stage per-face local files and explicit existing-photo selections. Save persists the inspection first, then uploads/links those photos with the inspection snapshot’s face ID. Pending queue entries stay in the draft on failure; completed entries are skipped on retry, and the saved inspection is not submitted again. Cancel before save performs no uploads. Local preview URLs are revoked when their components unmount.

Inspection editing uses three stages owned by `MonumentInspections`: Visit & condition, Faces & photos, and Review & save. Stage changes preserve the shared draft and mounted photo pickers; only the review offers Save. Marker editing has separate information, face-record, and source-review entry points in `HeadstoneRecord`, all guarded when replacing an inspection draft. Condition and last-inspected observations are recorded through inspections. See [ADR 0111](adr/0111-focused-marker-and-inspection-editing.md).

`HeadstoneRecord` organizes the read view into five ordered workflow sections shared by standalone and gravesite markers. Its jump links use per-instance heading IDs and move focus without replacing mounted drafts. Marker information receives standalone feature/relationship content from `MarkerDetailPanel`; marker maintenance uses fixed-headstone callbacks in either panel. Source and review summaries live together, including empty/unknown states. Focused editors return focus to the owning section after Save/Cancel. See [ADR 0113](adr/0113-marker-details-sections.md) and `tests/marker-sections.spec.ts`.

Marker Overview and inspection history share `sortedMonumentInspections`. Use the latest visit’s own condition even when Unknown; label missing-history fallback data as the marker summary. `MarkerDetailPanel` coordinates one-shot action requests and clears them after the receiving editor opens. `MonumentInspections` starts the normal tracked draft via an effect event and focuses stages after their fields mount. The gallery accepts an initial upload mode and focuses the file input after association loading. Read-only access and lookup failures must not expose or enable unauthorized/dependent actions. See [ADR 0114](adr/0114-marker-overview-inspection-and-actions.md).

Inspection face editing uses selectable cards and one visible face editor. Keep inactive face editors mounted and hidden to preserve pending files, previews and expanded controls. Card photo counts combine existing inspection/face links with draft selections when editing, with loading/error/retry states. Draft assignments override saved face assignments and count each media asset once; copied readings do not copy gallery links. See ADR 0116. Review continues to include every face. See ADR 0115.

InspectionFacePhotos renders effective linked assets and draft selections together, deduplicating saved/selected library images and honoring draft face assignments. Use MediaPhoto for saved/library viewing and FilePreview for local-file viewing. Photo-viewer close buttons are exempt from the global navigation discard guard; the viewer owns only its expansion state. GalleryTarget may carry a face ID and an onClose callback: filter by the stable face ID and refresh associations on return without resetting the inspection draft. See ADR 0117.

Use `inspectionFacePhotos` from `src/lib/inspectionPhotos.ts` for card counts, face editing and Review & save. The lazy face-photo module also exports the read-only review component; it shares MediaPhoto/FilePreview viewing, association loading/retry state and effective face assignments. Keep draft queue/save counts distinct from the review’s total evidence count. See ADR 0118.

Review Edit face actions set the selected face by ID and change stage without replacing the draft. The stage-focus effect consumes a pending face-focus request after the DOM commit, then scrolls/focuses that face’s label input instead of the generic stage heading. Preserve existing stage focus for ordinary navigation. See ADR 0119.

Review-origin face corrections set a transient editingFromReview flag. Their forward action becomes Return to review and queues focus to the current face’s review Edit face button by stable ID. Leaving Faces & photos clears correction context; ordinary stage navigation keeps heading focus and the normal Next action. No draft replacement or persistence is involved. See ADR 0120.

Review correction context distinguishes visit and face targets. Explicit review edit actions establish the target after switching stages; ordinary stage navigation clears it. Visit correction focuses Inspection type after commit, and Return to review focuses the visit summary edit button. Face corrections retain their per-face focus behavior. See ADR 0121.

Inspection required-state computation is shared by review issue rows, aria-invalid/describedby state, the Save button and save guard. New drafts require a date; editing existing inspections retains year-only dates. Issue correction actions reuse visit/face review-origin navigation and focus exact input refs after commit. Use per-component useId error IDs so inputs can reference issue descriptions without collisions. See ADR 0122.

Required-summary correction origin is transient navigation state, independent of the visit/face editor target. Its Return action queues focus to the persistent required-summary heading after the review DOM commit, including when the issue list becomes complete. Ordinary stage navigation clears this origin, and generic review edit actions keep their prior focus targets. See ADR 0123.

Inspection step badges derive directly from missingVisitFields, missingFaces and missingRequiredCount. Keep aria-current for the active step and stable accessible button names; connect each button to its textual badge through a per-instance aria-describedby ID. Status must not depend only on color, step visitation or photo loading. See ADR 0124.

Step shortcuts use navigateToStep, separate from ordinary Next/Back/Return navigation. Reuse the required arrays to select exact visit fields or stable face IDs. A focus-request counter retriggers post-commit focus even when the clicked step is already active. Review-origin shortcuts retain correction/summary return behavior. See ADR 0125.

## Inspection Correction Navigation And Display Preferences

Derive required visit fields and face labels from the same validation used by Review & save and step status. Keep stable issue keys for current correction identity and live Previous/Next ordering. Explicit selection focuses its field after commit; returning from a required correction focuses the required-information summary. Preserve draft readings, file objects and photo associations throughout navigation. See ADR 0122–0141.

The correction panel sticks to the bottom of the editor. Its current issue/count and Previous, Next, Return to review and Reset display preferences stay visible when the remaining-items list is hidden. Phone correction jumps and direct list selection collapse current visibility without overwriting remembered choices. Explicit Show focuses the current unresolved issue or first remaining item; Up/Down and Home/End browse, Enter/Space select, and Escape returns to the correction field.

`displayPreferenceSettings` is the single definition for preference IDs, labels, control labels and initial defaults. `readDisplayPreference` honors saved boolean strings and falls back to these defaults; `saveDisplayPreference` guards storage writes. Bind state/actions through exhaustive typed maps. Remaining-item controls reflect temporary visibility separately from the saved preference. Reset iterates the same bound definitions used by confirmation rows and counts. All four preferences are browser-local and independent of inspection drafts.

Reset restores remaining items shown, both keyboard hints hidden and the restored-defaults list hidden. The sticky-panel/footer confirmation includes collapsible restored settings and shortcuts, plus Dismiss. Clear it after four seconds, restarting on repeated Reset; manual Dismiss/Escape returns focus to Reset, while timeout only restores focus if a removed confirmation control had it. Exempt only `.inspection-editor .inspection-display-preferences-reset` from generic Reset-name draft-discard handling. See ADR 0142–0162.

## Marker Section Navigation

`HeadstoneRecord` observes detail tabs, its section menu, panel and marker content to calculate sticky offsets and scroll margins. Keep the menu below wrapping detail tabs and destination headings below the menu. A passive detail-panel scroll listener schedules one animation-frame measurement to update `currentSection` at a reading line below the menu. Scroll tracking must never focus or scroll; explicit selection alone navigates. Scope measurements to the marker article and clean up listeners, observers and pending frames when editors replace it. See ADR 0163–0165.

## Inspection recovery

Inspection editors write versioned snapshots to browser local storage scoped to the authenticated account subject (or local development session) and marker ID. Writes debounce for 350 ms after the latest committed edit, including step and face changes. Flush pending edits on `visibilitychange` to hidden, `beforeunload`, `pagehide`, and editor unmount; a failed flush retains its pending snapshot for retry. Clearing recovery cancels the timer and pending snapshot so a later lifecycle event cannot recreate a discarded or finished draft. Resume is explicit; a quick action never overwrites a pending recovery. Persist visit details, face readings/designs, active step/face, optimistic concurrency tokens, saved-record state and photo metadata. Files are not serialized: names and metadata become reselection placeholders and block saving until replaced or removed. Successful saves and explicit discards remove recovery. Guarded navigation that confirms discard also clears recovery. Validate snapshots before using them; unavailable storage leaves editing operational and shows a message. Recovery is local to this browser, not server autosave or cross-device sync.

## Typed lot and passageway areas

`CemeteryLot.areaType` distinguishes `lot` and `passageway`; absent values default
to `lot`. `locationReferences` carries the original workbook/worksheet/cell,
wording and interpretation note. GeoJSON feature IDs and UUID-based assignment
remain stable. Passageways share lot visibility, selection, search and detail
behavior, with amber styling and the Lots & passageways selector.

Detailed graves expose `lotAreaType`. Assignment responses include `areaType`,
and local detail state must update it when assigning or unlinking an area. A
passageway defaults ownership to This gravesite, disables This whole lot, and
permits Listed gravesites. Server/database enforcement is authoritative; do not
infer corridor ownership from the UI or registry references. See
[the current map guide](map-layout-and-passageways.md). Regression coverage is in
`tests/passageways.spec.ts`, `tests/grave-lot-assignment.spec.ts`,
`tests/edit-ownership.spec.ts` and `tests/map-highlighting.spec.ts`.

### Inspection face status and reading attribution

`MonumentInspections` reuses `InscriptionFields` for each face, with the Face
inscription label. Keep Blank/Illegible exclusive, lock text for a selected flag,
and disable both flags for legitimate mixed text. `inspectionDraftReading` copies
reading/status/history/design evidence without people or photo associations and
normalizes exact standalone legacy placeholders while synchronizing only an
already-combined inscription. Additional/unassigned text remains independent.

`InspectionFaceReading` and `InspectionReading` render saved visits, review faces,
stored marker faces, and the current summary consistently. `CurrentMarkerReading`
derives its data directly from `sortedMonumentInspections`, never from whichever
older visit is selected in the editor. Display source inspection date/year, type,
and source, or label the no-inspection marker fallback explicitly. Stored face
records and transcription history remain accessible separately.

`validateInspectionFaces` validates optional status, legibility, and source history
without dropping existing evidence. Updates retain existing JSON keys omitted by
older clients, clear obsolete terminal flags when a legacy client submits real
text, and keep optimistic concurrency and photo-face removal protection. There is
no migration or bulk normalization. Regression coverage includes desktop/mobile
save, refresh, copy and recovery, current-source attribution independent of visit
selection, exact mixed text, rollback-only database round trips, preserved history,
and unchanged older visits/marker records/photo links. Run
`npm run test:inspections:browser`, `APP_ENV=dev npm run test:inspections:db`,
`npm run test:server`, `npm run lint`, and `npm run build:prod`.

The bounded core bundle allowance is 702 KiB after this feature (about 0.26 KiB
application growth over main); see [ADR 0213](adr/0213-inspection-face-status-and-reading-source.md).
This growth is not charged to the MapLibre vendor exemption.

### Photo permissions and unreadable-report limitation

Photo library and maintenance uploads/associations use cemetery-scoped monument
edit permission (power-user or higher); inspection-linked uploads and context
mutations additionally require inspection-edit permission (cemetery-admin or
system admin). `PhotoWorkspace` switches editing permission with Photo record.
All marker photos and Photos without a record remain valid upload destinations
for power users when an inspection destination is read-only. Asset deletion is
separately restricted to cemetery-admin or higher. Do not grant inspection edits
merely to expose general uploads. The API's power-user route guard is not the
whole authorization check: `validatePhotoContextTarget` also enforces inspection
permissions and record/face ownership for inspection destinations.

The unreadable-inscription report classifies structured whole/partial legibility
and legacy text without changing stored readings. `inscriptionLegibility.mjs`
provides pure classification and face matching. Whole-face status or exact
standalone `[illegible]` means full; explicit partial legibility or text cues with
surviving letters/numbers means partial. Fragments alone have unknown extent.
Blank/unassessed/missing evidence is not comparable. Stable IDs are reserved
before unique-label fallback so a renamed face cannot lose its previous reading
to another face's label. Independent unassigned text stays separate; combined
face text and archived transcriptions do not create extra observations.

The SQL loads the two latest active inspection snapshots atomically in one query,
using the UI's year/date/updated-time/ID ordering (creation-time fallback for legacy
null updated timestamps). Cemetery selection intersects role-authorized IDs,
including for non-admin report users; an unauthorized selection never falls back
to all cemeteries. Section and both plot type/scope predicates use the scoped
location query. Other reports retain their existing cemetery-selection behavior.

Report catalog parameter type `section` renders map/section-derived options,
including Unsectioned and cemeteries represented only by boundaries. Changing
cemetery resets section and marks old results stale. Filter selects share input
styling, and result/table flex sizing keeps mobile tables scrollable rather than
collapsing below a long filter form. Current/previous extent and observed change
precede ancillary location/name evidence; original text stays in the result.

Run `node --test server/unreadableInscriptionReports.test.mjs`,
`APP_ENV=test node --test scripts/unreadable-inscriptions-report.integration.mjs`,
and the browser specs `unreadable-inscriptions-report.spec.ts` and
`report-monument-links.spec.ts`. Coverage includes full/partial/unknown extent,
recovered readings, missing/renamed/ambiguous faces, latest/previous ordering,
filters, scoped cemetery selection, direct monument navigation and actual
non-collapsed desktop/phone table geometry. Database fixtures are temporary and
rolled back. No migration, inscription rewrite or production data change is needed.
See [ADR 0214](adr/0214-inscription-legibility-report.md).
