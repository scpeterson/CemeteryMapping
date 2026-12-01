import { useEffect, useRef, useState } from "react";
import { authorizedFetch, jsonResponse, normalizeBaseUrl } from "../../api/apiClient";
import { apiBaseUrl } from "../../config/environment";
import type { GraveSpace, OwnershipPartyInput } from "../../types";
import { DeedPreview } from "./GravesiteDeeds";

type Deed = { id: string; filename: string; appliesTo?: { id: string; label: string }[] };
export type DeedOwnershipReview = {
  deedId: string; filename: string; appliesTo: { id: string; label: string }[];
  method: "ocr" | "text"; pages: number; owners: OwnershipPartyInput[];
  effectiveDate: string; holderText: string; addressText: string; plotText: string;
  warnings: string[]; text: string;
};

export default function DeedOwnershipAssist({ grave, onApply }: { grave: GraveSpace; onApply: (review: DeedOwnershipReview) => void }) {
  const [deeds, setDeeds] = useState<Deed[]>();
  const [selected, setSelected] = useState("");
  const [review, setReview] = useState<DeedOwnershipReview>();
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reviewRequest = useRef<AbortController | null>(null);
  const url = `${normalizeBaseUrl(apiBaseUrl)}/cemeteries/${encodeURIComponent(grave.cemeteryId)}/grave-spaces/${encodeURIComponent(grave.uuid ?? "")}/deeds`;
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const list = await jsonResponse<Deed[]>(await authorizedFetch(url, { signal: controller.signal }), "Deed list");
        if (!controller.signal.aborted) { setDeeds(list); setSelected(list.length === 1 ? list[0].id : ""); }
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Unable to load deeds.");
      }
    }
    void load();
    return () => { controller.abort(); reviewRequest.current?.abort(); };
  }, [url]);

  async function extract() {
    reviewRequest.current?.abort();
    const controller = new AbortController();
    reviewRequest.current = controller;
    setBusy(true); setError(""); setReview(undefined);
    try {
      const result = await jsonResponse<DeedOwnershipReview>(await authorizedFetch(`${url}/${encodeURIComponent(selected)}/review`, { method: "POST", signal: controller.signal }), "Deed review");
      if (!controller.signal.aborted) setReview(result);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : "Unable to read this deed.");
    } finally { if (!controller.signal.aborted) setBusy(false); }
  }
  const deed = deeds?.find(item => item.id === selected);
  return <section className="deed-ownership-assist ownership-wide-field" aria-label="Review uploaded deed" aria-busy={busy}>
    <h4>Review uploaded deed</h4>
    <p>Read names and mailing details from a linked PDF, then check the editable draft before saving. Scans may take up to two minutes. Nothing is saved by extraction.</p>
    {deeds?.length === 0 ? <p>No deed is linked to this gravesite. Upload or link one in Gravesite deeds, then reopen this form, or continue manually.</p> : <>
      <label>Uploaded deed<select aria-label="Uploaded deed" value={selected} disabled={busy || !deeds} onChange={event => { setSelected(event.target.value); setReview(undefined); setError(""); }}>
        <option value="">Choose a deed</option>
        {deeds?.map(item => <option key={item.id} value={item.id}>{item.filename}</option>)}
      </select></label>
      <div className="ownership-form-actions">
        <button type="button" disabled={!selected || busy} onClick={() => void extract()}>Extract information</button>
        <button type="button" className="secondary-button" disabled={!selected} onClick={() => setPreview(true)}>View source deed</button>
      </div>
    </>}
    {busy && <p role="status">Reading deed… You can continue entering information manually.</p>}
    {error && <p role="alert" className="detail-message is-error">{error}</p>}
    {review && <>
      <p>{review.method === "ocr" ? "Scanned text recognized" : "Searchable text read"} from {review.pages} page{review.pages === 1 ? "" : "s"}.</p>
      <dl>
        <dt>Deed holder text</dt><dd>{review.holderText || "Not recognized"}</dd>
        <dt>Mailing address text</dt><dd>{review.addressText || "Not recognized"}</dd>
        <dt>Plot description</dt><dd>{review.plotText || "Not recognized"}</dd>
      </dl>
      <ul>{review.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>
      <details><summary>Extracted source text</summary><pre>{review.text || "No readable text found. Continue manually."}</pre></details>
      <p>Fill draft replaces its owner and deed-detail fields. Gravesites are suggested from existing document links; confirm the actual rights in the deed.</p>
      <button type="button" disabled={busy} onClick={() => onApply(review)}>Fill draft for review</button>
    </>}
    {preview && deed && <DeedPreview filename={deed.filename} url={`${url}/${encodeURIComponent(deed.id)}`} onClose={() => setPreview(false)} />}
  </section>;
}
