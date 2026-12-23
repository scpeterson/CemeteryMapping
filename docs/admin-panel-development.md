---
layout: default
title: Admin panel development
---

# Admin panel development

The Admin panel separates its modal shell, navigation, workflow orchestration
and workflow views. This is a structural refactor: routes, permissions, draft
confirmation, loading messages and existing workflow behavior are retained.

| Module                                          | Responsibility                                                                                                          |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/components/AdminPanel.tsx`                 | Modal, header, shared notices and workspace layout.                                                                     |
| `src/components/admin/AdminNavigation.tsx`      | Ordered section definitions, labels/icons, role visibility and selected-section accessibility.                          |
| `src/components/admin/useAdminWorkflows.ts`     | Shared tab/feedback/audit state, existing workflow hooks, cross-workflow navigation and Quality review links.           |
| `src/components/admin/AdminWorkflowContent.tsx` | Explicit active-workflow routing, existing content guards and the shared lazy-loading fallback.                         |
| `src/components/admin/workflows/`               | Typed adapters from grouped workflow state to existing Records, Lookups, Bulk, Deeds, Readings and Source People views. |

All six existing administration hooks stay mounted for the lifetime of the
modal. Keep them above conditional tab rendering: moving a hook into a tab that
unmounts can reset selections, filters or drafts. The existing draft guards still
control whether navigation discards an edited draft. Workflow adapters are
module-level components with stable identity; do not define component types
inside the render function.

Sidebar visibility and content routing are deliberately distinct. Some Quality
review links open workflows that a role does not see in the sidebar. Preserve
those paths and their existing edit controls when adding navigation. Server-side
authorization remains authoritative. Keep the separate `canManageUsers`
permission when deriving the initial tab and Users visibility; it is not inferred
solely from the role name.

To add a workflow, update the `AdminTab` type, the navigation definition and the
explicit renderer. Give each tab its own `case` in `renderWorkflow`. Keep the
switch free of a `default` so ESLint flags missing workflows. A blocked tab
shows an unavailable message. Only the explicit `audit` case opens the Audit
Log, which requires system administrator access and preserves filters passed
from Lookups.

Add state/loading callbacks to orchestration only when they
need the panel lifetime or cross-workflow coordination. Keep view-specific prop
mapping in a focused adapter and preserve existing lazy-import boundaries.
Records and Lookups remain eagerly included in the lazy Admin shell for shared
compression. Avoid replacing explicit adapters with untyped prop bags.

Regression coverage in `tests/admin-panel-workflows.spec.ts` checks role-specific
navigation, the initial tab, Records state/selection across tab changes, and the
cemetery-administrator Quality-to-Readings route. Existing Admin layout, policy,
event, lookup, maintenance, recovery and UI/draft tests cover the surrounding
workflows. Run changed-file formatting, lint, TEST and production builds, and
focused browser checks before submitting. CI also enforces production bundle
budgets and full browser/database coverage.
