---
---

# ADR 0001: Use a Vite React TypeScript Frontend

- Status: Accepted
- Date: 2026-05-20
- Owners: Project maintainers
- Related changes: Initial application implementation

## Context

The application needs an interactive browser UI for cemetery staff or maintainers to search grave records, view a cemetery map, filter grave status, and inspect selected grave details. The UI needs to render map geometry, make API calls, and remain straightforward for local development.

## Decision

Use a React single-page application built with Vite and TypeScript.

Core frontend software (versions as of 2026-09-14; see `package-lock.json` for exact installed versions):

| Software       | Version | Purpose                                   |
| -------------- | ------- | ----------------------------------------- |
| React          | 19.2.8  | Component model and client rendering      |
| React DOM      | 19.2.8  | Browser DOM renderer for React            |
| Vite           | 8.2.1   | Development server and production bundler |
| TypeScript     | 6.0.3   | Static type checking                      |
| MapLibre GL JS | 6.8.0   | Interactive web map rendering             |
| Lucide React   | 1.38.0  | UI icons                                  |

## Rationale

React provides a familiar component model for stateful UI such as search panels, filters, map state, and detail panels. Vite keeps local development fast and keeps build configuration small. TypeScript helps keep API response shapes, map data, and component props explicit as the schema evolves.

MapLibre GL JS was selected because it renders GeoJSON and vector-style map interactions in the browser without requiring a proprietary map SDK. It is suitable for local cemetery geometry and can consume GeoJSON returned by the Express API.

MapLibre GL JS 6 uses an ESM-only distribution and loads its worker module relative to `import.meta.url`. The Vite configuration excludes `maplibre-gl` from dependency optimization so the main module remains beside `maplibre-gl-worker.mjs`; pre-bundling it into `node_modules/.vite/deps` breaks that relative worker lookup.

Administrative, reporting, and control-point workflows are loaded with React `lazy` boundaries instead of joining the initial application bundle. The Admin shell also lazy-loads its Users, Records, Data Quality, Bulk, Deeds, Audit, and System workflow components. This keeps specialized administrative UI out of the initial map experience and gives each workflow an independently measurable build artifact.

Production builds enforce gzip size budgets with `scripts/check-bundle-size.mjs`. The guard checks the application entry, Admin shell, React and authentication vendor bundles, individual MapLibre vendor chunks, and total JavaScript output. `npm run build` and `npm run build:prod` run this check automatically; `npm run check:bundle` can recheck an existing `dist` build.

### Auth0 bundle budgets

On December 19, 2026, [PR #1059](https://github.com/scpeterson/CemeteryMapping/pull/1059)
raised two gzip limits to accommodate the published Auth0 React 2.32.0 SDK.
Building from internal SDK source files would couple the application to private
file paths and worker packaging.

| JavaScript budget     | Previous limit | New limit | Auth0-enabled production build |
| --------------------- | -------------: | --------: | -----------------------------: |
| Authentication vendor |         65 KiB |    70 KiB |                      67.92 KiB |
| Adjusted core         |        707 KiB |   712 KiB |                     709.03 KiB |

The authentication chunk grew from 63.76 to 67.92 KiB and counts toward both
limits. The two increases cover the same growth. Exceeding either limit fails
the build. The [MapLibre growth credit](0209-maplibre-growth-reporting.md)
remains limited to the map runtime. Use `npm run build:prod` to check the
production output with `scripts/check-bundle-size.mjs`.

## Component and Interaction Update — 2026-09-07

Use focused detail and administration components, workflow hooks, and shared UI controls. Common dialogs use the native modal API with explicit keyboard wrapping and focus restoration. Shared design tokens and feature styles support a wrapping map toolbar and Search/Map/Details phone navigation. Track unsaved form edits with `useDraftState`, guard editor-replacing navigation, and distinguish local draft protection from server-side gravesite version conflicts.

See [Frontend Development](../frontend-development.md) for component locations, draft update/reset semantics, authenticated image loading, styling boundaries, and regression checks. This updates the implementation organization while retaining React, Vite, TypeScript, and the existing lazy-loading strategy.

## Consequences

The UI is easy to run locally with `npm run dev` and build with `npm run build`. Frontend environment modes map to `dev`, `test`, `stage`, and `prod`.

The frontend depends on the API contract in ADR 0005. When API response shapes change, TypeScript types and UI tests must be updated in the same PR.

React and React DOM must be upgraded together to the same release. MapLibre major upgrades must be checked for module-format, worker-loading, browser-target, and WebGL compatibility changes.

New optional workflows should preserve the existing lazy-loading boundaries. A dependency or feature that legitimately exceeds a bundle budget requires an intentional budget review in the same change; silently raising limits removes the regression signal.

## Rebuild Notes

Install dependencies:

```bash
npm ci
```

Run locally against DEV:

```bash
npm run db:up
npm run db:migrate
npm run db:seed:demo
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

Build:

```bash
npm run build
npm run build:test
npm run check:bundle
```

Validate UI behavior:

```bash
APP_ENV=test npm run test:e2e
```

## Update Triggers

Update this ADR when the frontend framework, bundler, map renderer, TypeScript version strategy, environment mode strategy, lazy-loading boundaries, or bundle-budget policy changes.
