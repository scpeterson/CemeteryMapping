import { useEffect, useState, type SubmitEvent } from "react";
import { authorizedFetch, jsonResponse, normalizeBaseUrl } from "../../api/apiClient";
import { Modal } from "../ui/Modal";
import { apiBaseUrl } from "../../config/environment";

type Deed = { id: string; filename: string; appliesTo?: { id: string; label: string }[] };

export function DeedPreview({
  filename,
  url,
  onClose,
}: {
  filename: string;
  url: string;
  onClose: () => void;
}) {
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";
    async function load() {
      try {
        const response = await authorizedFetch(url, { signal: controller.signal });
        if (!response.ok) await jsonResponse(response, "Gravesite deed preview");
        const pdf = await response.blob();
        if (controller.signal.aborted) return;
        if (pdf.type !== "application/pdf")
          throw new Error("The deed could not be opened as a PDF.");
        objectUrl = URL.createObjectURL(pdf);
        setPreview(objectUrl);
      } catch (failure) {
        if (!controller.signal.aborted)
          setError(failure instanceof Error ? failure.message : "Unable to open the deed.");
      }
    }
    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [url]);

  return (
    <Modal className="deed-preview" label="Deed preview" onClose={onClose}>
      <header>
        <h3>{filename}</h3>
        <button className="ui-button ui-button--secondary" type="button" onClick={onClose}>
          Close
        </button>
      </header>
      {error ? (
        <p className="ui-notice ui-notice--error" role="alert">
          {error}
        </p>
      ) : preview ? (
        <>
          <a href={preview} download={filename}>
            Download PDF
          </a>
          <iframe title={filename} src={preview} />
        </>
      ) : (
        <p role="status">Loading PDF…</p>
      )}
    </Modal>
  );
}

export default function GravesiteDeeds({
  cemeteryId,
  graveId,
  canUpload,
  onAvailability,
  onUploaded,
}: {
  cemeteryId: string;
  graveId: string;
  canUpload: boolean;
  onUploaded?: () => void;
  onAvailability: (hasDeed: boolean) => void;
}) {
  const [selectedDeed, setSelectedDeed] = useState<Deed>();
  const [deeds, setDeeds] = useState<Deed[]>();
  const [available, setAvailable] = useState<Deed[]>();
  const [existingId, setExistingId] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const url = `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(cemeteryId)}/grave-spaces/${encodeURIComponent(graveId)}/deeds`;

  useEffect(() => {
    const controller = new AbortController();
    setDeeds(undefined);
    setAvailable(undefined);
    setExistingId("");
    setNotice("");
    setError("");
    async function load() {
      try {
        const list = await jsonResponse<Deed[]>(
          await authorizedFetch(url, { signal: controller.signal }),
          "Gravesite deeds",
        );
        if (!controller.signal.aborted) {
          setDeeds(list);
          onAvailability(list.length > 0);
        }
      } catch (failure) {
        if (!controller.signal.aborted)
          setError(failure instanceof Error ? failure.message : "Unable to load deeds.");
      }
    }
    void load();
    return () => controller.abort();
  }, [url, onAvailability]);

  async function upload(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("deed");
    if (!(file instanceof File) || !file.size) return;
    setBusy(true);
    setError("");
    setNotice("");
    setAvailable(undefined);
    try {
      const response = await authorizedFetch(
        `${url}?${new URLSearchParams({ filename: file.name })}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/pdf" },
          body: file,
        },
      );
      const deed = await jsonResponse<Deed>(response, "Gravesite deed upload");
      setDeeds((current) => [deed, ...(current ?? [])]);
      onAvailability(true);
      form.reset();
      onUploaded?.();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to upload the deed.");
    } finally {
      setBusy(false);
    }
  }

  async function showExisting() {
    setBusy(true);
    setError("");
    try {
      const list = await jsonResponse<Deed[]>(
        await authorizedFetch(`${url}/available`),
        "Available deeds",
      );
      setAvailable(list.filter((deed) => !deed.appliesTo?.some((grave) => grave.id === graveId)));
      setExistingId("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to load existing deeds.");
    } finally {
      setBusy(false);
    }
  }

  async function changeLink(deedId: string, remove = false) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await jsonResponse(
        await authorizedFetch(`${url}/${encodeURIComponent(deedId)}/link`, {
          method: remove ? "DELETE" : "POST",
        }),
        "Gravesite deed link",
      );
      const list = await jsonResponse<Deed[]>(await authorizedFetch(url), "Gravesite deeds");
      setDeeds(list);
      onAvailability(list.length > 0);
      setAvailable(undefined);
      setExistingId("");
      setNotice(
        remove
          ? "Deed removed from this gravesite. The document is still available to link."
          : "Existing deed linked to this gravesite.",
      );
      onUploaded?.();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to update the deed link.");
    } finally {
      setBusy(false);
    }
  }

  async function download(deed: Deed) {
    setError("");
    try {
      const response = await authorizedFetch(`${url}/${encodeURIComponent(deed.id)}`);
      if (!response.ok) await jsonResponse(response, "Gravesite deed download");
      const objectUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = deed.filename;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unable to download the deed.");
    }
  }

  return (
    <section className="detail-section gravesite-deeds" aria-label="Gravesite deeds">
      <h3>Gravesite deeds</h3>
      {deeds?.length === 0 && <p className="muted">No deed available</p>}
      {!!deeds?.length && (
        <label className="checkbox-row">
          <input type="checkbox" checked readOnly disabled />
          Deed on file
        </label>
      )}
      {!!deeds?.length && (
        <ul className="gravesite-deed-list">
          {deeds.map((deed) => (
            <li key={deed.id}>
              <button
                className="ui-button ui-button--secondary"
                type="button"
                onClick={() => setSelectedDeed(deed)}
              >
                View {deed.filename}
              </button>
              <button
                className="ui-button ui-button--secondary"
                type="button"
                onClick={() => void download(deed)}
              >
                Download {deed.filename}
              </button>
              {!!deed.appliesTo?.length && (
                <span className="deed-applies-to">
                  Applies to: {deed.appliesTo.map((grave) => grave.label).join(", ")}
                </span>
              )}
              {canUpload && (
                <button
                  className="ui-button ui-button--secondary"
                  type="button"
                  disabled={busy}
                  aria-label={`Remove from this gravesite: ${deed.filename}`}
                  onClick={() => void changeLink(deed.id, true)}
                >
                  Remove from this gravesite
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {selectedDeed && (
        <DeedPreview
          filename={selectedDeed.filename}
          url={`${url}/${encodeURIComponent(selectedDeed.id)}`}
          onClose={() => setSelectedDeed(undefined)}
        />
      )}
      {canUpload && (
        <form className="gravesite-policy-form" onSubmit={(event) => void upload(event)}>
          <label className="ui-field">
            Deed PDF{" "}
            <input type="file" accept=".pdf,application/pdf" name="deed" required disabled={busy} />
          </label>
          <button className="ui-button" type="submit" disabled={busy || !deeds}>
            {busy ? "Uploading…" : "Upload deed"}
          </button>
        </form>
      )}
      {canUpload && (
        <div className="gravesite-deed-link">
          <button
            className="ui-button ui-button--secondary"
            type="button"
            disabled={busy || !deeds}
            onClick={() => void showExisting()}
          >
            Link existing deed
          </button>
          {available &&
            (available.length ? (
              <form
                className="gravesite-policy-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (existingId) void changeLink(existingId);
                }}
              >
                <label className="ui-field">
                  Existing deed
                  <select
                    value={existingId}
                    onChange={(event) => setExistingId(event.target.value)}
                    required
                    disabled={busy}
                  >
                    <option value="">Choose a deed</option>
                    {available.map((deed) => (
                      <option key={deed.id} value={deed.id}>
                        {deed.filename} —{" "}
                        {deed.appliesTo?.map((grave) => grave.label).join(", ") ||
                          "No linked gravesites"}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="ui-button" type="submit" disabled={busy || !existingId}>
                  Link to this gravesite
                </button>
              </form>
            ) : (
              <p className="muted">No other deeds available in this cemetery.</p>
            ))}
          <p className="muted">
            A deed can cover several gravesites. Linking a document does not change ownership or
            approved exceptions.
          </p>
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && (
        <p className="ui-notice ui-notice--error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
