import { useLayoutEffect, useRef, useState } from "react";
import { LookupSelect } from "./EditingOptions";
import { importVerifiedPlace, searchGeographicPlaces } from "../../api/cemeteryApi";
import type { GeographicPlaceCandidate, HeadstoneLookups, VerifiedPlace } from "../../types";

type Lookup = {
  status: "idle" | "searching" | "verifying";
  candidates?: GeographicPlaceCandidate[];
  message?: string;
  retry?: "search" | GeographicPlaceCandidate;
};

export default function BurialPlaceField({
  label,
  value,
  places,
  onChange,
  onVerifyingChange,
}: {
  onVerifyingChange: (verifying: boolean) => void;
  label: string;
  value: string;
  places: HeadstoneLookups["verifiedPlaces"];
  onChange: (id: string) => void;
}) {
  const [placeQuery, setPlaceQuery] = useState("");
  const [lookup, setLookup] = useState<Lookup>({ status: "idle" });
  const [importedPlace, setImportedPlace] = useState<VerifiedPlace>();
  const active = useRef<AbortController | null>(null);
  const { status, candidates = [], message, retry } = lookup;
  const verifying = status === "verifying";

  useLayoutEffect(
    () => () => {
      active.current?.abort();
    },
    [],
  );
  useLayoutEffect(() => {
    if (!verifying) return;
    onVerifyingChange(true);
    return () => onVerifyingChange(false);
  }, [verifying, onVerifyingChange]);

  function clearLookup() {
    active.current?.abort();
    active.current = null;
    setLookup({ status: "idle" });
  }

  // Each field owns its request. Canceling a verification stops this draft from
  // using its response even if the server has already imported the place.
  async function runLookup(target: "search" | GeographicPlaceCandidate) {
    const query = placeQuery.trim();
    if (status !== "idle" || query.length < 2) return;
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    try {
      if (target === "search") {
        setLookup({ status: "searching" });
        const response = await searchGeographicPlaces(query, signal);
        if (signal.aborted) return;
        if (!response.available) {
          setLookup({
            status: "idle",
            retry: "search",
            message: response.message || "Geographic search is unavailable.",
          });
        } else {
          setLookup({
            status: "idle",
            candidates: response.results,
            message: response.results.length ? undefined : "No matching places found.",
          });
        }
      } else {
        setLookup({ status: "verifying", message: `Verifying ${target.displayName}…` });
        const place = await importVerifiedPlace(target, signal);
        if (signal.aborted) return;
        setImportedPlace(place);
        onChange(place.id);
        setLookup({ status: "idle", message: `${place.displayName} is verified and selected.` });
      }
    } catch (error) {
      if (signal.aborted) return;
      setLookup({
        status: "idle",
        retry: target,
        candidates: target === "search" ? [] : candidates,
        message:
          error instanceof Error
            ? error.message
            : target === "search"
              ? "Geographic search couldn't be completed. Try again."
              : "That place couldn't be verified. Try again.",
      });
    } finally {
      if (active.current === controller) active.current = null;
    }
  }

  return (
    <>
      <label className="burial-wide-field">
        {label}
        <LookupSelect
          value={value}
          onChange={(event) => {
            clearLookup();
            onChange(event.target.value);
          }}
        >
          <option value="">Unknown / not recorded</option>
          {places.map((place) => (
            <option key={place.id} value={place.id}>
              {place.label}
            </option>
          ))}
          {importedPlace && !places.some((place) => place.id === importedPlace.id) ? (
            <option value={importedPlace.id}>{importedPlace.displayName}</option>
          ) : null}
        </LookupSelect>
        <small>
          Only places verified against an authoritative geographic registry are available.
        </small>
      </label>
      <div className="burial-wide-field" role="group" aria-label={`${label} geographic search`}>
        <label>
          Find another verified {label.toLowerCase()}
          <input
            value={placeQuery}
            onChange={(event) => {
              clearLookup();
              setPlaceQuery(event.target.value);
            }}
            placeholder="City, state, or country"
          />
        </label>
        <button
          type="button"
          className="secondary-button"
          onClick={() => void runLookup("search")}
          disabled={status !== "idle" || placeQuery.trim().length < 2}
        >
          {status === "searching" ? "Searching..." : "Search geographic registry"}
        </button>
        {message && (
          <p className="detail-message" role={retry ? "alert" : "status"}>
            {message}
          </p>
        )}
        {retry && (
          <button type="button" onClick={() => void runLookup(retry)}>
            Retry place {retry === "search" ? "search" : "verification"}
          </button>
        )}
        {candidates.length ? (
          <ul className="burial-notes" aria-label={`${label} search results`}>
            {candidates.map((candidate) => (
              <li key={`${candidate.provider}-${candidate.providerId}`}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => void runLookup(candidate)}
                >
                  Use {candidate.displayName}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </>
  );
}
