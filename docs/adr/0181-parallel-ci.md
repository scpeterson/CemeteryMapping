---
---

# ADR 0181: Parallel CI with a documentation-only PR path

- Date: 2026-10-29
- Status: Accepted

## Decision

Keep `Lint, build, and test` as the required aggregate check used by branch
protection and hosted TEST deployment. Run lint/unit tests/builds, database and
Docker checks, and four Chromium shards concurrently on separate runners. Each
browser shard migrates and seeds its own PostGIS instance. Database integration
tests stay serial because their fixtures share schema state. Validate and replay
migration rollbacks before applying migrations and loading demo data.

Documentation-only PRs (all paths under `docs/`, or the explicitly listed root,
database and hosted TEST README/changelog files in `scripts/lib/ci-policy.mjs`)
run Jekyll, changed-page local link checks, rendered dependency checks, and archive
manifest integrity validation. Deleted and renamed paths participate in classification;
unknown files and empty diffs use full application validation. Every push to main
runs the full application checks, including documentation-only merges. Documentation
validation also runs whenever recognized documentation changes accompany code.
Existing untouched pages are not subject to a new repository-wide link gate.

The aggregate runs even when dependencies fail or are skipped. It accepts skipped
jobs only when classification explicitly excludes them, and otherwise requires
success from every applicable job, including the complete browser matrix.
Superseded PR runs are canceled; main runs have unique concurrency groups.

Cache Chromium binaries by runner OS/architecture and package-lock hash. Those
Chromium runner jobs continue installing browser OS dependencies. The separate
Safari/iPhone job uses the pinned container described below. Cache Docker BuildKit layers using dependency and
Dockerfile keys with revision-specific saves. The startup check uses `buildx --load`
when `DOCKER_STARTUP_CACHE` is set; ordinary local execution still uses `docker build`.
Replace the local layer cache after a successful build to avoid unbounded growth.
Only the fixed dummy mode-0600 build fixture enters cached layers. Runtime database
credentials remain in the separate temporary environment file and never enter the
build context. Keep the default-user, file ownership/mode and API health assertions.

## Validation and consequences

The previous measured run took 10m35s, including 8.2 minutes for 262 browser tests
on two workers. Four shards each use two workers; actual elapsed improvement must
be measured in GitHub, including runner queue and database startup overhead.
Parallel jobs use more runner capacity and repeat dependency/database setup.

Run lint, server and deployment tests, both builds, workflow syntax validation,
Jekyll/link/hash checks, and list all four Playwright shards to check complete,
disjoint test coverage. Exercise the Docker startup check with a cold and warm
BuildKit cache. Policy tests reject failed, canceled, missing and unexpectedly
skipped dependencies. The first hosted CI run remains the end-to-end verification
of GitHub expressions, caches, isolation and aggregate behavior.

Revert the workflow, shared action, policy helpers and optional Docker cache path
to restore serial CI. No database migration or application restart is needed.

## Safari/iPhone container update — December 11, 2026

Run only `browser_webkit` in the official Playwright **1.66.0 noble** image,
pinned by immutable manifest digest
`sha256:34fd38488e4367bb217f88795119f8f07eb2822ee8684d7f24d3430945319bbe`.
The host runner is Ubuntu 24.04; `actions/setup-node` still selects Node 24.24.0 inside
the container. Browsers and Linux libraries are baked into the image. Use
`/ms-playwright`, disable browser downloads and remove this job's browser cache
and `playwright install --with-deps webkit` step. `--init` handles child processes.

Before tests, `scripts/check-playwright-container.mjs` compares the image's baked
Playwright metadata with both installed and locked package versions, and checks
Node >=24.24.0 <25. Version/image drift fails before tests rather than downloading different
browsers. When upgrading Playwright, update the image tag and registry-verified
digest alongside the package lock. Refresh a vendor-rebuilt digest through a
reviewed PR and repeat CI even when the Playwright version is unchanged.

The container migration preserved **30 Safari + 25 iPhone tests**. ADR 0231 adds
three maintenance-window regressions to each project, for **33 Safari + 28 iPhone
tests (61 total)**. Retain two workers, existing
fixture server, assertions, retry policy and failure traces/artifact retention.
The complete pre/post test inventories match by project, file, line and title.
The iPhone project is WebKit device emulation; physical-phone acceptance remains
separate. Other jobs, change classification, full checks on main pushes and the
required aggregate/deployment gate are unchanged.

Measure the first real GitHub run, including container initialization/image pull,
package installation, tests and whole-job time; image pulls still depend on the
registry/network. See the [deployment timing evidence](../hosted-test.md#safariiphone-ci-container-and-timing-verification).
To roll back, restore the previous WebKit runner/cache/install steps in the
workflow and remove its container preflight. No application deployment is needed.

References: [Playwright Docker image](https://playwright.dev/docs/docker),
[Playwright CI guidance](https://playwright.dev/docs/ci).

## Safari gallery readiness — December 15, 2026

PR #1017's post-merge CI failed the generated-thumbnail test before the gallery
opened. The trace showed the lazy inspection section replacing its fallback
during the gallery-button click; no PhotoWorkspace module request followed. A
controlled pointer-down/mount/pointer-up reproduction in Chromium and Safari
moved the button 42 pixels, exceeding its 40-pixel height, and lost the click.
Twelve unchanged local Safari repetitions passed, consistent with a timing race.

Synchronize the photo-loading fixture with the visible New inspection action
before clicking its following gallery button, as the photo-orientation test
already does. Assert the named gallery dialog is open before testing its media.
Include controlled delayed-inspection module loading for both stored and
generated thumbnail variants, and explicitly stub empty photo associations.
Retain authentication, deferred thumbnail loading and original-on-open assertions.
Do not increase timeouts, add sleeps, retry clicks or enable test retries to hide
a lost click. Application behavior and thumbnail generation are unchanged.
