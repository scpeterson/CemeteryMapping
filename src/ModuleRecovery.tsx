import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import "./moduleRecovery.css";

export function ModuleRecovery() {
  const [offline, setOffline] = useState(!navigator.onLine);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  function refresh() {
    // Leave drafts mounted and let the existing beforeunload guards run.
    if (navigator.onLine && window.confirm("Refresh this page? Unsaved changes may be lost."))
      window.location.reload();
  }

  return createPortal(
    <aside className="module-recovery" aria-label="Download recovery">
      {collapsed ? (
        <button type="button" onClick={() => setCollapsed(false)}>
          Feature unavailable
        </button>
      ) : (
        <>
          <div role="alert">
            <strong>This feature couldn’t load.</strong>
            <p>
              {offline
                ? "You’re offline. Keep this page open and reconnect before refreshing."
                : "The connection may have dropped or a new version may be available. Save your work before refreshing."}
            </p>
          </div>
          <button type="button" disabled={offline} onClick={refresh}>
            Refresh page
          </button>{" "}
          <button type="button" onClick={() => setCollapsed(true)}>
            Minimize
          </button>
        </>
      )}
    </aside>,
    document.body,
  );
}
