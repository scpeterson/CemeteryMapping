---
---

# ADR 0224: Retire the Control point collector UI

- Status: Accepted
- Date: December 7, 2026

## Decision

Remove the Control action from the application header and disconnect the collector's
lazy import, modal state, callback and rendering from App. The collector is no
longer reachable or included in the production bundle. Its CSS is no longer
imported; its responsive rules live with the retained component stylesheet.

Keep `src/components/ControlPointCollector.tsx` and `control-points.css` for future
reuse. Leave browser storage (`cemetery-mapping-control-points-v1`) untouched.
The standalone `npm run georef:image` script remains available.

## Restoration

1. Restore a lazy import of `ControlPointCollector` in `src/App.tsx`, boolean open
   state, and a modal rendering branch guarded by
   `currentUser?.permissions.canOpenAdminPanel`. Pass `data` and an `onClose`
   callback that clears the open state.
2. Add an `onOpenControl` callback to `ApplicationHeader` and its props. Restore
   the Control button inside the existing `canOpenAdminPanel` permission guard;
   connect it to the App state setter. Use the accessible name
   `Open control point collector: align historic map images to cemetery coordinates`.
3. Import `./components/control-points.css` in `src/styles.css` before responsive
   styles. The collector stylesheet now includes its own responsive rules.
4. Re-enable the retained collector tests in `recovery-messaging.spec.ts` and
   `ui-consistency.spec.ts`. Restore the collector entry in the phone dialog
   focus test in `application-header.spec.ts`, replacing its absence assertion.
5. Run the production build and affected browser tests; verify administrator
   access and reader exclusion before releasing.

The header tests continue to check the remaining dialogs and verify that the
retired collector action is absent. Collector-specific browser checks are skipped
while the feature is disconnected, with their scenarios preserved for restoration.
