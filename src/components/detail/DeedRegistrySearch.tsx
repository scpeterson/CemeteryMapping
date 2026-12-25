import { useEffect, useState } from "react";
import { fetchDeedRegistrySuggestions } from "../../api/ownershipApi";
import type { DeedRegistrySuggestion, OwnershipPartyInput } from "../../types";

type SearchState =
  | { status: "idle" | "searching" }
  | { status: "ready"; suggestions: DeedRegistrySuggestion[] }
  | { status: "error"; message: string };

// OwnershipEventForm keys this component by the draft context and each owner's
// name. A changed key drops both pending and completed searches, even A → B → A.
export function DeedRegistrySearch({
  cemeteryId,
  owners,
  onApply,
}: {
  cemeteryId: string;
  owners: OwnershipPartyInput[];
  onApply: (suggestion: DeedRegistrySuggestion) => void;
}) {
  const [state, setState] = useState<SearchState>({ status: "idle" });
  const query = owners
    .flatMap((owner) => [owner.firstName.trim(), owner.lastName.trim()])
    .filter(Boolean)
    .join(" ");
  useEffect(() => {
    if (state.status !== "searching") return;
    const controller = new AbortController();
    const { signal } = controller;
    void fetchDeedRegistrySuggestions(cemeteryId, query, signal)
      .then((suggestions) => {
        if (!signal.aborted) setState({ status: "ready", suggestions });
      })
      .catch((error: unknown) => {
        if (!signal.aborted)
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Unable to search the imported deed registry.",
          });
      });
    return () => controller.abort();
  }, [state.status, cemeteryId, query]);

  return (
    <section className="ownership-registry-assist ownership-wide-field">
      <div>
        <strong>Imported registry</strong>
        <span>
          Reuse the source, tab lines, remarks, date, deed-file status, and available address from
          the 2017 and Updated 2022 tabs.
        </span>
      </div>
      <button
        type="button"
        className="secondary-button"
        onClick={() => setState({ status: "searching" })}
        disabled={state.status === "searching" || !query}
      >
        {state.status === "searching" ? "Searching..." : "Find imported record"}
      </button>
      {state.status === "error" && (
        <p className="detail-message is-error" role="alert">
          {state.message}
        </p>
      )}
      {state.status === "ready" && (
        <div className="ownership-registry-results">
          {state.suggestions.map((suggestion) => (
            <article key={suggestion.id}>
              <div>
                <strong>{suggestion.ownerDisplayName}</strong>
                <span>{suggestion.notes.replace(/\n/gu, " · ")}</span>
                <span>
                  Date: {suggestion.effectiveDate || "not recorded"} · Historical location:{" "}
                  {[
                    suggestion.modernSection && `Section ${suggestion.modernSection}`,
                    suggestion.lotText && `Lot ${suggestion.lotText}`,
                  ]
                    .filter(Boolean)
                    .join(", ") || "not recorded"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onApply(suggestion);
                  setState({ status: "idle" });
                }}
              >
                Use this record
              </button>
            </article>
          ))}
          {state.suggestions.length === 0 ? <p>No imported owner matched those names.</p> : null}
        </div>
      )}
    </section>
  );
}
