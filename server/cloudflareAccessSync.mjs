import { withAuditContext } from "./auditContext.mjs";
import { recordSystemEvent } from "./systemEventRepository.mjs";
import { createCloudflareAccessClient } from "./cloudflareAccess.mjs";

const targetFor = config => `${config.accountId}/${config.groupId}`;
export async function getCloudflareAccessSyncStatus(pool, config = {}) {
  if (!config.enabled) return { status: "disabled" };
  const { rows: [row] } = await pool.query("SELECT * FROM cloudflare_access_sync WHERE id=1");
  return { status: row.target !== targetFor(config) ? "pending" : row.last_error ? "failed" : row.revision !== row.synced_revision ? "pending" : "synced",
    lastError: row.last_error ?? undefined, syncedAt: row.synced_at ?? undefined,
    lastAttemptAt: row.last_attempt_at ?? undefined, nextAttemptAt: row.next_attempt_at, attempts: row.attempts };
}

export async function retryCloudflareAccessSync(pool, config, actorUser) {
  if (!config?.enabled) return { status: "disabled" };
  await withAuditContext(pool, { actorUser }, async client => {
    await client.query(`UPDATE cloudflare_access_sync SET revision=revision+1, attempts=0,
      last_error=NULL, next_attempt_at=now() WHERE id=1`);
    await recordSystemEvent(client, { eventType: "job_run", source: "cloudflare-access-sync", status: "started",
      message: "Administrator requested Cloudflare Access synchronization.", actorEmail: actorUser?.email, actorRole: actorUser?.role });
  });
  return getCloudflareAccessSyncStatus(pool, config);
}

export async function runCloudflareAccessSync(pool, config, { client = createCloudflareAccessClient(config) } = {}) {
  if (!config?.enabled) return;
  return withAuditContext(pool, { source: "cloudflare-access-sync" }, async db => {
    // A transaction-scoped lock serializes writers across API replicas. User saves
    // don't take this lock and can enqueue newer revisions while HTTP is in flight.
    const { rows: [lock] } = await db.query("SELECT pg_try_advisory_xact_lock(528, 1) AS acquired");
    if (!lock.acquired) return;
    const { rows: [job] } = await db.query(`SELECT *, next_attempt_at <= now() AS due FROM cloudflare_access_sync WHERE id=1`);
    const target = targetFor(config);
    if (job.target === target && !job.due) return;
    const { rows } = await db.query("SELECT DISTINCT lower(trim(email)) AS email FROM app_users WHERE is_active ORDER BY email");
    try {
      const count = await client.synchronize(rows.map(row => row.email));
      await db.query(`UPDATE cloudflare_access_sync SET synced_revision=$1, target=$2, attempts=0,
        last_error=NULL, last_attempt_at=now(), synced_at=now(), next_attempt_at=CASE
          WHEN revision=$1 THEN now()+interval '5 minutes' ELSE now() END WHERE id=1`, [job.revision, target]);
      // Write outcome and durable status together; an interrupted/rolled-back run
      // is retried idempotently, including a successful PUT whose response was lost.
      if (job.revision !== job.synced_revision || job.target !== target || job.last_error) {
        await recordSystemEvent(db, { eventType: "job_run", source: "cloudflare-access-sync", status: "succeeded",
          message: "Cloudflare Access approved-user group synchronized.", metadata: { userCount: count, revision: job.revision } });
      }
      return { status: "synced" };
    } catch (error) {
      const message = error.message.startsWith("Cloudflare Access") ? error.message : "Cloudflare Access synchronization failed.";
      const delay = Math.min(300, 10 * 2 ** Math.min(job.attempts, 5));
      await db.query(`UPDATE cloudflare_access_sync SET target=$1, attempts=attempts+1, last_error=$2,
        last_attempt_at=now(), next_attempt_at=CASE WHEN revision=$3 THEN now()+make_interval(secs=>$4)
          ELSE now() END WHERE id=1`, [target, message, job.revision, delay]);
      await recordSystemEvent(db, { eventType: "integration_failure", source: "cloudflare-access-sync", status: "failed",
        severity: "error", message, metadata: { revision: job.revision, retryAfterSeconds: delay } });
      return { status: "failed" };
    }
  });
}

export function startCloudflareAccessSyncWorker(pool, config) {
  if (!config?.enabled) return async () => {};
  let active;
  const tick = () => {
    if (!active) active = runCloudflareAccessSync(pool, config).catch(() => {
      console.error("Cloudflare Access worker failed; durable work will be retried.");
    }).finally(() => { active = undefined; });
  };
  tick();
  const timer = setInterval(tick, 2000);
  timer.unref();
  return async () => { clearInterval(timer); await active; };
}
