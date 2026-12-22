import { useEffect, useState } from "react";
import { Modal } from "./ui/Modal";
import { authorizedFetch, jsonRequest, jsonResponse, normalizeBaseUrl } from "../api/apiClient";
import { apiBaseUrl } from "../config/environment";

type Rules = {
  source_title: string;
  source_url: string;
  effective_date: string;
  summary: string;
  revision: number;
};
type Snapshot = { id: string; name: string; rules: Rules | null; canManage: boolean };
type Draft = {
  sourceTitle: string;
  sourceUrl: string;
  effectiveDate: string;
  summary: string;
  reason: string;
  revision: number;
};
const draftFor = (r: Rules | null): Draft => ({
  sourceTitle: r?.source_title ?? "",
  sourceUrl: r?.source_url ?? "",
  effectiveDate: r?.effective_date ?? "",
  summary: r?.summary ?? "",
  reason: "",
  revision: Number(r?.revision ?? 0),
});
export default function CemeteryRules({
  cemeteries,
  cemeteryScope,
}: {
  cemeteries: { id: string; name: string }[];
  cemeteryScope?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(cemeteryScope ?? "");
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [draft, setDraft] = useState<Draft>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const url = `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(selected)}/rules`;
  useEffect(() => {
    setSnapshot(undefined);
    setDraft(undefined);
    setError("");
    setLoading(false);
    if (!open || !selected) return;
    let live = true;
    const controller = new AbortController();
    setLoading(true);
    authorizedFetch(url, { signal: controller.signal })
      .then((r) => jsonResponse<Snapshot>(r, "Cemetery rules"))
      .then((data) => {
        if (live) setSnapshot(data);
      })
      .catch((e) => {
        if (live) setError(e.message);
      })
      .finally(() => {
        if (live) setLoading(false);
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, [open, selected, url, attempt]);
  const editing = Boolean(draft);
  useEffect(() => {
    if (!editing) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = ""; // Keep the legacy browser fallback used by the shared draft guard.
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [editing]);
  const discard = () => !draft || window.confirm("Discard the unsaved rules draft?");
  const close = () => {
    if (!busy && discard()) {
      setOpen(false);
      setDraft(undefined);
    }
  };
  const save = async () => {
    if (!draft) return;
    setBusy(true);
    setError("");
    try {
      const rules = await jsonResponse<Rules>(
        await authorizedFetch(url, jsonRequest("PUT", draft)),
        "Save cemetery rules",
      );
      setSnapshot((old) => (old ? { ...old, rules } : old));
      setDraft(undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rules could not be saved.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Cemetery rules
      </button>
      {open && (
        <Modal className="cemetery-rules-panel" label="Cemetery rules" onClose={close}>
          <button type="button" disabled={busy} onClick={close}>
            Close
          </button>
          <h2>Cemetery rules</h2>
          {!cemeteryScope && (
            <label>
              Rules for cemetery
              <select
                value={selected}
                disabled={busy}
                onChange={(e) => {
                  if (discard()) setSelected(e.target.value);
                }}
              >
                <option value="">Choose a cemetery</option>
                {cemeteries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!selected && <p>Choose a cemetery to view its rules.</p>}
          {loading && <p role="status">Loading cemetery rules…</p>}
          {error && (
            <p role="alert">
              {error}{" "}
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (discard()) setAttempt((n) => n + 1);
                }}
              >
                {draft ? "Reload latest rules" : "Retry"}
              </button>
            </p>
          )}
          {snapshot && (
            <>
              <h3>{snapshot.name}</h3>
              <p>
                Use the source document and applicable deed for operational decisions. This
                reference does not change enforced policies or approved gravesite exceptions.
              </p>
              {draft ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void save();
                  }}
                >
                  <fieldset disabled={busy}>
                    <legend>Edit cemetery rules</legend>
                    <label>
                      Source document reference
                      <input
                        required
                        maxLength={500}
                        value={draft.sourceTitle}
                        onChange={(e) => setDraft({ ...draft, sourceTitle: e.target.value })}
                      />
                    </label>
                    <label>
                      Source document URL (HTTPS, optional)
                      <input
                        type="url"
                        maxLength={2000}
                        value={draft.sourceUrl}
                        onChange={(e) => setDraft({ ...draft, sourceUrl: e.target.value })}
                      />
                    </label>
                    <label>
                      Effective date
                      <input
                        required
                        type="date"
                        value={draft.effectiveDate}
                        onChange={(e) => setDraft({ ...draft, effectiveDate: e.target.value })}
                      />
                    </label>
                    <label>
                      Rules summary
                      <textarea
                        required
                        rows={16}
                        maxLength={60000}
                        value={draft.summary}
                        onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                      />
                    </label>
                    <label>
                      Change reason
                      <textarea
                        required
                        maxLength={500}
                        value={draft.reason}
                        onChange={(e) => setDraft({ ...draft, reason: e.target.value })}
                      />
                    </label>
                    <button type="submit">{busy ? "Saving…" : "Save rules"}</button>
                    <button
                      type="button"
                      onClick={() => {
                        if (discard()) {
                          setDraft(undefined);
                          setError("");
                        }
                      }}
                    >
                      Cancel
                    </button>
                  </fieldset>
                </form>
              ) : (
                <>
                  {snapshot.rules ? (
                    <>
                      <p>
                        <strong>{snapshot.rules.source_title}</strong> · Effective{" "}
                        {snapshot.rules.effective_date}
                      </p>
                      {snapshot.rules.source_url && (
                        <p>
                          <a
                            href={snapshot.rules.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View source document
                          </a>
                        </p>
                      )}
                      <div className="cemetery-rules-summary">{snapshot.rules.summary}</div>
                    </>
                  ) : (
                    <p>
                      No rules have been published for this cemetery. Contact the cemetery
                      administrator for its current rules.
                    </p>
                  )}
                  {snapshot.canManage && (
                    <button
                      type="button"
                      onClick={() => {
                        setError("");
                        setDraft(draftFor(snapshot.rules));
                      }}
                    >
                      Edit rules
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </Modal>
      )}
    </>
  );
}
