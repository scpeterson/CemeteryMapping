import { useEffect, useState } from "react";
import {
  fetchCloudflareAccessSyncStatus,
  retryCloudflareAccessSync,
  type CloudflareAccessSyncStatus,
} from "../../api/cloudflareAccessApi";
import { Notice } from "../ui/Feedback";

export function CloudflareAccessSyncPanel({ refreshKey }: { refreshKey: number }) {
  const [state, setState] = useState<CloudflareAccessSyncStatus>();
  const [error, setError] = useState("");
  const [retrying, setRetrying] = useState(false);
  useEffect(() => {
    let mounted = true;
    const refresh = () =>
      void fetchCloudflareAccessSyncStatus()
        .then((value) => {
          if (mounted) {
            setState(value);
            setError("");
          }
        })
        .catch(() => {
          if (mounted) setError("Unable to check Cloudflare Access synchronization.");
        });
    refresh();
    const timer = setInterval(refresh, 3000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [refreshKey]);
  const labels = {
    disabled:
      "Automatic Cloudflare Access synchronization is disabled. Gateway access must be managed separately.",
    pending: "Cloudflare access pending. Approved-user access changes are queued.",
    failed: "Cloudflare access synchronization failed. Automatic retries are scheduled.",
    synced: "Cloudflare access synced for active application users.",
  };

  async function retrySync() {
    setRetrying(true);
    setError("");
    try {
      setState(await retryCloudflareAccessSync());
    } catch {
      setError("Unable to queue Cloudflare Access synchronization. Try again.");
    } finally {
      setRetrying(false);
    }
  }

  return (
    <section className="admin-section" aria-label="Cloudflare Access synchronization">
      <h3>Cloudflare Access</h3>
      {error && <Notice tone="error">{error}</Notice>}
      {state && (
        <>
          <p role="status">{labels[state.status]}</p>
          {state.lastError && <Notice tone="error">{state.lastError}</Notice>}
          {state.syncedAt && <p>Last synchronized: {new Date(state.syncedAt).toLocaleString()}</p>}
          {state.status !== "disabled" && (
            <>
              <p>
                Deactivation blocks application access immediately. Gateway changes take effect
                after synchronization and Cloudflare session/policy refresh. Separate administrator
                allowances are managed independently.
              </p>
              <button
                type="button"
                className="secondary-button"
                disabled={retrying}
                onClick={() => void retrySync()}
              >
                {retrying ? "Queueing…" : "Retry Cloudflare synchronization"}
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}
