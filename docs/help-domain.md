---
layout: default
title: Help domain configuration and recovery
guide: technical
---

# Help domain configuration and recovery

The public documentation uses **https://help.nhcemeteries.org**. Application Help
opens **https://help.nhcemeteries.org/user-guide.html** in a separate tab, keeping
the selected record and unsaved work. The User, Administrator and Technical
guides remain public; their navigation is not access control.

## Configuration

GitHub Pages publishes `scpeterson/CemeteryMapping`, branch `main`, directory
`/docs`. Keep `docs/CNAME` containing only `help.nhcemeteries.org`. Domain
configuration PR #1023 added this file after GitHub rejected a direct settings
write because `main` is protected. Changes to this file must follow the PR checks.

Cloudflare's `nhcemeteries.org` zone has a **DNS-only CNAME** named `help`, targeting
`scpeterson.github.io` without a repository path. Keep the GitHub verification TXT
record at `_github-pages-challenge-scpeterson.help.nhcemeteries.org`; the GitHub
account's Pages settings show the domain as verified. GitHub issues the TLS
certificate; enable **Enforce HTTPS** in repository Settings → Pages.

The new address serves documentation from `/`, without `/CemeteryMapping/`.
Existing GitHub Pages addresses redirect to matching custom-domain paths. Keep
page filenames and heading IDs stable for existing bookmarks and evidence links.
Historical release records retain their original URLs. Jekyll's `relative_url`
filter keeps navigation, search and assets aligned with the active Pages domain.

## December 16, 2026 activation and verification

[PR #1023](https://github.com/scpeterson/CemeteryMapping/pull/1023) merged the domain
configuration after all applicable PR checks passed. DNS resolves publicly to
`scpeterson.github.io`. GitHub approved a certificate for
`help.nhcemeteries.org`, expiring March 16, 2027, and HTTPS enforcement is enabled.
Validated HTTPS requests returned HTTP 200 on all four GitHub Pages IPv4 endpoints.
HTTP requests to the home page and User Guide returned 301 redirects to their
matching HTTPS addresses after edge propagation.

A public crawl verified **253 HTML pages**, their former GitHub addresses
redirecting to matching HTTPS paths, and **291 internal heading references**.
Search for “offline” in Chrome returned four results; opening Operator Workflows
used the custom domain. The crawl found three pre-existing Markdown-source links
returning 404. PR #1024 corrected those links to HTML destinations, preserving their
heading anchors. Those corrections were published with PR #1024.

The application URL update passed **14 Chromium** and **28 Safari/iPhone** focused
header tests, covering responsive placement, keyboard activation, opener
isolation, read-only access and unsaved-draft preservation. PR #1024 deployed the application change to DEV, local TEST and hosted TEST on
December 16 after all 12 post-merge checks passed. Signed-in verification confirmed
the custom-domain guide opens separately while retaining the selected record and
unsaved Notes draft in every environment. The three HTML-link corrections were
included in the published PR #1024 documentation. See the
[deployment and final CI record](hosted-test.md#december-16-2026-help-custom-domain-deployed-to-dev-and-both-test-environments).

## Verification and recovery

After a domain or documentation change:

1. Confirm `dig CNAME help.nhcemeteries.org +short` returns `scpeterson.github.io.`.
2. Confirm the verification TXT remains and GitHub Pages reports the expected
   custom domain, an approved certificate and HTTPS enforcement.
3. Use normal certificate validation to request the User Guide and check HTTP
   redirects to HTTPS. Certificate issuance and edge configuration can take time
   to propagate; do not bypass certificate warnings.
4. Check old GitHub addresses, heading links, CSS/images/downloads, guide
   navigation and search. Build locally and run `scripts/check-docs.py` as in CI.
5. After deploying an application Help URL change, open Help at desktop and
   narrow widths, then return to confirm selected records and unsaved edits remain.

For recovery, keep DNS and GitHub Pages settings consistent. To return to the
original GitHub address, first prepare a PR removing `docs/CNAME` and reverting
the application Help URL/tests, then coordinate the Pages setting and DNS change.
Remove the `help` CNAME if the Pages custom-domain association is removed; retain
the ownership-verification TXT. Never leave DNS pointing to an unclaimed Pages
site. Recheck HTTPS and old links after any rollback.

See [GitHub's custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
