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

## Numbered setup procedure

Use this for an authorized rebuild or domain change. The existing domain is
already configured: check its current state before creating or replacing
records. You need administration access to the **scpeterson GitHub account**, the
**CemeteryMapping repository**, and Cloudflare's **nhcemeteries.org** DNS zone.
Do not change the website, TEST tunnel, root-domain mail or alert-subdomain
records while setting up Help.

1. **Get GitHub's verification value from account settings.** Sign in as the
   repository owner, open the profile-picture menu → **Settings → Pages**
   ([account Pages settings](https://github.com/settings/pages)), then choose
   **Add a domain** and enter **help.nhcemeteries.org**. GitHub displays
   **Add a DNS TXT record**, including the record name and a generated value.
   Copy the **value shown by GitHub** for this domain; it is not the domain name,
   username, CNAME target or an API token. This happens in personal account
   settings, not repository Settings → Pages. If verification is unfinished,
   use the domain's menu → **Continue verifying** to return to the instructions.
   If it is already verified, retain the existing TXT record instead of
   restarting verification.

2. **Publish that TXT record in Cloudflare.** Select **nhcemeteries.org → DNS →
   Records → Add record**. Choose **TXT**, set Name to
   **\_github-pages-challenge-scpeterson.help** (the resulting full name must be
   **\_github-pages-challenge-scpeterson.help.nhcemeteries.org**), paste GitHub's
   generated value into Content, leave TTL at Auto and save. Do not duplicate
   the zone suffix or copy another account/domain's verification value.

3. **Confirm TXT publication, then verify in GitHub.** Run:

   ```sh
   dig TXT _github-pages-challenge-scpeterson.help.nhcemeteries.org +short
   ```

   The answer must contain the quoted value GitHub supplied. An empty answer or
   only an SOA record is not verification. Allow DNS propagation, return to the
   account's Pages domain instructions and select **Verify**. Confirm GitHub
   reports the domain verified. Keep the TXT record after verification.

4. **Confirm the repository's publishing source.** Open
   [CemeteryMapping → Settings → Pages](https://github.com/scpeterson/CemeteryMapping/settings/pages).
   This site uses **Deploy from a branch**, branch **main**, folder **/docs**.
   Preserve that source and the existing Jekyll configuration. Domain ownership
   verification in step 3 does not itself configure this repository's custom
   domain.

5. **Associate the custom domain through the protected-branch workflow.** Create
   a PR adding or updating **docs/CNAME** to contain only:

   ```text
   help.nhcemeteries.org
   ```

   Run the normal documentation checks and merge after they pass. In repository
   **Settings → Pages**, confirm **Custom domain** is **help.nhcemeteries.org**.
   If it needs setting, enter that hostname without a scheme/path and save.
   Saving a branch-published domain can try to commit CNAME directly; protected
   `main` blocked that during the original setup. Use the reviewed CNAME PR
   rather than disabling branch protection. Do not proceed with routing DNS
   until the repository's domain association is confirmed.

6. **Route only the Help hostname in Cloudflare.** In **DNS → Records**, add or
   edit the **help** record as follows. Review any conflicting records for that
   exact hostname before replacing them; leave unrelated records alone.

   | Field        | Value                 |
   | ------------ | --------------------- |
   | Type         | CNAME                 |
   | Name         | help                  |
   | Target       | scpeterson.github.io  |
   | Proxy status | DNS only (gray cloud) |
   | TTL          | Auto                  |

   The target has no `https://`, repository name or trailing path. Confirm:

   ```sh
   dig CNAME help.nhcemeteries.org +short
   ```

   Expect **scpeterson.github.io.** Keep the verification TXT alongside this
   routing CNAME. Do not use a wildcard record for the setup.

7. **Wait for GitHub's certificate and enforce HTTPS.** Recheck repository
   Settings → Pages for successful DNS/certificate checks, then enable
   **Enforce HTTPS** when available. DNS propagation and certificate setup may
   take up to 24 hours. GitHub supplies this certificate in the documented
   DNS-only arrangement. If issuance stalls, review DNS/Pages diagnostics;
   do not bypass browser certificate warnings or disable TLS validation.

8. **Verify publication and existing links.** Wait for the Pages build and
   deployment for the intended merge commit to succeed. Check normal HTTPS
   certificate validation and the HTTP redirect:

   ```sh
   curl -I https://help.nhcemeteries.org/user-guide.html
   curl -I http://help.nhcemeteries.org/user-guide.html
   curl -IL https://scpeterson.github.io/CemeteryMapping/user-guide.html
   ```

   Expect HTTPS **200**, HTTP redirecting to HTTPS, and the old GitHub address
   reaching the matching custom-domain page. Also check the home page,
   Administrator/Technical guides, existing heading links, downloads, assets,
   navigation and search. Paths now start at `/`, without `/CemeteryMapping/`.
   Preserve existing filenames/anchors and use Jekyll's `relative_url` for
   internal navigation. Before merging the documentation branch, run the same
   build and changed-link checks as CI from the repository root:

   ```sh
   BUNDLE_GEMFILE=docs/Gemfile bundle exec jekyll build --source docs --destination /tmp/cemetery-docs-site
   python3 scripts/check-docs.py /tmp/cemetery-docs-site origin/main
   ```

9. **Update and deploy the application's Help destination if needed.** Keep
   **https://help.nhcemeteries.org/user-guide.html** as the Help URL through a
   tested application PR. Deploy using the normal environment release process;
   a Pages publication does not deploy the application. Verify desktop Help and
   narrow-screen Menu open the guide in a new tab and preserve the original
   selected record and unsaved edits. Existing installations already using that
   URL need no application URL change.

10. **Record the result and recovery path.** Record the configuration PR,
    publication run, DNS/HTTPS/redirect checks, application verification and any
    remaining uncertainty in the deployment documentation. Keep the ownership
    TXT and use the recovery procedure below when retiring or moving the site.
    This procedure documents setup; it does not authorize changing MFA or Access
    policies, which remain separate from public Help hosting.

The dashboard steps were reviewed December 17, 2026 against
[GitHub domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages),
[GitHub custom-domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
and [Cloudflare DNS record management](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/).
For a future repository owner or organization, use that owner's verification
instructions, TXT name/value and Pages target; do not reuse scpeterson's values
unchanged.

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
