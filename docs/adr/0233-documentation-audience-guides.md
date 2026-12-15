---
---

# ADR 0233: Documentation guides by audience

- Status: Accepted
- Date: 2026-12-15
- Owners: Project maintainers
- Related: [ADR 0232](0232-maintainability-and-performance-validation.md)

## Context

A single sidebar mixed routine cemetery work with development, infrastructure and
historical decisions. Users needed a shorter path to tasks without losing any
operational knowledge, published links or evidence.

## Decision

Provide User, Administrator and Technical landing pages. Keep all existing
articles and their URLs. Preserve the home page's original directory and rebuild
notes in an expandable section, including its heading anchors. Keep the complete
navigation catalog for search and ADR ordering; define audience membership in
`docs/_data/guides.yml`.

Show the three guide choices on every page and limit the topic sidebar and
previous/next links to the article's primary guide. ADRs retain their historical
sequence within the Technical Guide. Shared articles can belong to multiple
search audiences; the first matching guide is their default navigation context.
Landing pages explicitly select their guide. Other unmatched legacy pages use
Technical, while Home starts with User.

Search defaults to the current guide and provides an explicit All guides option.
All existing indexed material remains searchable; previously unlisted top-level
articles and the new landing pages are also included. Task links on landing pages
point to existing article sections rather than copying or rewriting instructions.
This organization does not restrict access or grant application permissions.

## Consequences

Users see a short list of relevant topics while technical and historical content
remains available. Some older reference articles still mix audiences; task links
reduce unnecessary reading without invalidating existing anchors. No application
Help button, new hostname or deployment-domain change is introduced here.

## Validation and maintenance

Build with `BUNDLE_GEMFILE=docs/Gemfile bundle exec jekyll build --source docs` and
run the repository documentation checker against the output. Check audience
navigation, scoped/all-guide search, keyboard controls and narrow layouts in a
browser. Compare rendered paths and heading anchors with the previous build.
Preserve archived evidence hashes and verify that old article sources remain
unchanged when updating navigation.

When adding a page, update both the audience memberships and searchable navigation
catalog. Keep labels task-oriented. Add a shared article to each relevant audience,
and choose the default by guide ordering or explicit page front matter. Update
this ADR when audience routing, search scope or URL-preservation policy changes.
