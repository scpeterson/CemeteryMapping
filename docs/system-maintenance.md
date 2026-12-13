---
---

# System maintenance windows

System administrators can schedule application maintenance from **Admin →
Maintenance windows**. Cemetery administrators and other roles can read published
notices but cannot manage system windows or email notifications. Cemetery **Tasks**
remain a separate workflow for work on cemetery records and markers.

## Schedule and notify

1. Enter a short title and a purpose that users can understand, including any
   expected interruption and preparation they should complete.
2. Choose start and end in the time zone shown in the form. The application
   records exact instants and displays the named time zone in notices and emails.
   An end must follow its start. Clock-change gaps are rejected; during a repeated
   autumn hour, the browser selects its first occurrence, so choose an unambiguous
   time if a later occurrence is required.
3. Save as **Draft** while preparing. Drafts are visible only to system admins.
   Choose **Scheduled** and save to publish the in-app notice immediately.
   Notices identify upcoming/in-progress windows and disappear after the end.
4. Review the saved window, then choose **Send notification** and confirm the
   purpose and schedule. This queues a separate email for each active user's
   address. Inactive accounts are excluded; addresses are not shared with other
   recipients. Saving, editing and scheduling never send email automatically.
5. Use **Refresh windows and email status** to inspect outcomes. Repeated clicks
   reuse the same notification batch for that saved revision. Editing creates a
   new revision; explicitly send again if users need the changed information.
6. To cancel, edit the window, select **Cancelled**, and save. Its banner is
   removed. Choose **Send cancellation** to email the cancellation; cancellation
   does not send an email automatically.

The notice appears in the signed-in map, Tasks and Export workspaces, and in
Field collection while connected. It refreshes every minute and on window focus.
Offline devices cannot receive new notices; an already loaded notice is retained
through a temporary connection failure until it expires. Downloaded work remains
available.
A maintenance window is informational: it does not log users out, lock writes,
stop services, or run the described maintenance. Coordinate the actual operation
and pause writes through the normal deployment/synchronization procedures.

The form retains a failed save and rejects stale edits. The admin list displays
the latest 100 windows. Notification status is retained separately from the
published notice and remains visible on cancelled and ended windows.

## Email status and recovery

- **pending**: durable work waiting for the API worker.
- **sending**: a request may be in flight.
- **accepted**: Cloudflare accepted or queued the message. This is not proof of
  inbox receipt; confirm delivery in Cloudflare's activity log or with recipients.
- **failed**: a definite rejection or invalid address. Correct the configuration
  or recipient, then choose **Retry rejected emails** for the current revision.
  This does not resend accepted, unknown or skipped deliveries.
- **unknown**: the request timed out, was interrupted, or returned an ambiguous
  result. Check provider logs before considering a separately reviewed resend;
  the application does not automatically retry a possibly accepted email.
- **skipped**: the recipient became inactive, the notice was superseded/ended,
  or a non-production recipient allowlist excluded the address.

Worker claims are durable before the network request. A shared PostgreSQL lock
prevents concurrent workers sending the same work. Window edits serialize with
in-flight sends, which have a 20-second timeout. New revisions supersede pending
older notifications; a message already accepted by the provider cannot be recalled.
Account status is rechecked before each send. No automatic reminder, completion
email or promotional mailing is introduced.

## Secure activation

Migration **529-system-maintenance-windows** adds the audited windows, immutable
notification snapshots and durable per-recipient delivery state. Apply it through
the normal reviewed migration procedure before starting this API revision.
Do not apply it to live environments merely to run feature tests.

Email is disabled by default. The existing host operational-alert configuration
is independent and is not read by the application API. Use Cloudflare Email
Service with the already onboarded alert subdomain and a dedicated sending token.
Never use the Access synchronization token or expose any token through `VITE_`
settings, browser code, logs or documentation.

Install these entries with a secure server-side editor in the API's protected
runtime environment (hosted TEST: `deploy/test/runtime.env`, mode 0600). Preserve
all existing entries. The token value must be entered privately:

```dotenv
MAINTENANCE_EMAIL_ENABLED=false
MAINTENANCE_EMAIL_ACCOUNT_ID=<Cloudflare account ID>
MAINTENANCE_EMAIL_FROM=test@alerts.nhcemeteries.org
MAINTENANCE_EMAIL_API_TOKEN=<dedicated Email Sending token; server-side only>
MAINTENANCE_EMAIL_ALLOWED_RECIPIENTS=<controlled verified test addresses, comma-separated>
```

An optional `MAINTENANCE_EMAIL_TOKEN_FILE` can replace the token environment entry.
It must be an absolute path readable by the API user, mode 0600 or stricter. A
container path requires an explicitly configured read-only mount in both the
candidate and live API; prefer the protected runtime environment with the
maintained hosted deployment command to avoid an unmounted candidate credential.
Never copy a token into a tracked environment template.

DEV/TEST/STAGE require an explicit recipient allowlist whenever sending is enabled.
Only active application accounts on that list receive test messages; other active
accounts show **skipped**. Production can omit the allowlist to notify all active
accounts. It may retain a list during a controlled pilot. The provider's plan
must permit the intended recipients: Cloudflare's free plan restricts sending to
verified destinations; the paid plan with an onboarded sending domain allows
arbitrary recipients. See the [current provider limits](https://developers.cloudflare.com/email-service/platform/limits/)
and [REST response documentation](https://developers.cloudflare.com/email-service/api/send-emails/rest-api/).
Do not assume that membership in the Cloudflare Access group verifies an email
address for Email Service.

After saving the configuration, recreate the API through the standard deployment
workflow so it loads the entries. Keep sending disabled until the token, sender
and recipient restrictions have been reviewed. To activate, set the enabled entry
to `true` and recreate the API again. Invalid enabled configuration fails startup.

Verify with a clearly labelled synthetic future window and controlled accounts:
confirm draft/scheduled visibility and role restrictions; send explicitly; confirm
provider status **and inbox receipt**; confirm a duplicate click creates no second
batch; then cancel and explicitly send the cancellation. Leave no misleading
published synthetic window. Do not send a test to all real users. Keep provider
acceptance and observed inbox receipt distinct in the deployment record.
