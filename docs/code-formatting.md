---
layout: default
title: Automatic formatting
---

# Automatic formatting

The repository pins Prettier **3.10.3** as a development dependency. Its shared
configuration uses two-space indentation, LF line endings, double quotes,
semicolons, trailing commas and a 100-column print width. `.editorconfig` supplies
basic whitespace settings for compatible editors.

## Format your changes

From the repository checkout, run:

```sh
npm run format
npm run format:check
```

Both commands compare against the merge base with `origin/main`. They include
committed branch changes, staged and unstaged edits, and new maintained files.
They format the whole changed file, not just its modified lines. Unchanged legacy
files are left alone, allowing incremental adoption without a repository-wide
rewrite. Fetch `origin/main` before comparing with current main.

To choose a different comparison revision, pass it explicitly:

```sh
npm run format -- --base HEAD^
npm run format:check -- --base HEAD^
```

The check command returns a nonzero exit status for unformatted files. Git-base
or formatter errors also fail the command rather than silently skipping checks.
Review and commit the formatted changes as usual. Editor integrations should use
the project's installed Prettier and shared configuration.

## Scope and exclusions

The selector considers maintained source, tests, benchmarks, scripts, public assets,
documentation, GitHub configuration and recognized root configuration files.
Only supported file types are formatted. Deleted files and symbolic links are
skipped. New personal files outside those maintained paths are not selected.

`.gitignore` and `.prettierignore` exclude generated output, dependencies, private
runtime/settings files, uploads, backup material, lockfiles, database migrations,
source data, GeoJSON, Jekyll/Liquid templates and archived ADR supporting evidence. Keep these exclusions
when using an editor or invoking Prettier directly; archived evidence and migration
checksums must remain unchanged. Unsupported languages, including SQL and Python,
continue to use their existing checks.

## CI enforcement

**Formatting (changed files)** runs for application and documentation changes.
PRs compare against the PR base; main pushes compare against the previous commit
from the push event. Manual runs compare against `HEAD^`. Checkout history is
available for merge-base resolution. The job uses the locked dependency install
with install scripts disabled and checks formatting without writing files.

The required **Lint, build, and test** aggregate rejects a failed, cancelled,
skipped or missing formatting job. Existing lint, build, browser and database
checks retain their coverage. Formatting and lint serve different purposes; both
must pass where applicable.

See [Prettier installation](https://prettier.io/docs/install) and
[editor integration](https://prettier.io/docs/editors).
