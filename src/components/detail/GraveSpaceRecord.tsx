import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import { useDraftState } from "../../hooks/useDraftState";
import { Pencil } from "lucide-react";
import { type SubmitEvent, useMemo, useState } from "react";
import { ApiError } from "../../api/apiClient";
import { fetchGraveSpace } from "../../api/cemeteryApi";
import { formatGraveLabel } from "../../lib/format";
import { inferredLotForGrave } from "./lotInference";
import type {
  HeadstoneSummary,
  CemeteryLot,
  GraveSpace,
  GraveStatus,
  SaveGraveSpaceInput,
} from "../../types";

const lotKey = (lot: CemeteryLot) => lot.uuid ?? JSON.stringify([lot.section, lot.id]);

const graveStatusOptions: { value: GraveStatus; label: string }[] = [
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "occupied", label: "Occupied" },
  { value: "sold", label: "Sold" },
  { value: "needs_review", label: "Needs review" },
  { value: "unknown", label: "Unknown" },
];

function blankGraveSpaceForm(grave: GraveSpace): SaveGraveSpaceInput {
  return {
    stackGroup: grave.stackGroup ?? "",
    stackLevel: grave.stackLevel ?? null,
    stackingAuthorizedOn: grave.stackingAuthorizedOn ?? "",
    stackingAuthorizationReference: grave.stackingAuthorizationReference ?? "",
    name: grave.name,
    expectedVersion: grave.version,
    status: grave.status,
    cost: grave.cost === undefined ? "" : String(grave.cost),
    reason: "Gravesite detail update",
  };
}

export default function GraveSpaceRecord({
  grave,
  lots,
  headstones,
  canUpdate,
  canManageLot,
  onSave,
  onUpdateLot,
}: {
  grave: GraveSpace;
  lots: CemeteryLot[];
  headstones: HeadstoneSummary[];
  canUpdate: boolean;
  canManageLot: boolean;
  onSave: (graveSpace: SaveGraveSpaceInput) => Promise<GraveSpace>;
  onUpdateLot: (lotId: string, lotUuid?: string) => Promise<void>;
}) {
  const inferredLot = useMemo(
    () => inferredLotForGrave(grave, lots, headstones),
    [grave, lots, headstones],
  );
  const [hasConflict, setHasConflict] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useDraftState<SaveGraveSpaceInput>(() => blankGraveSpaceForm(grave));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>();
  const assignedLot = lots.find((lot) => lot.id === grave.lot && lot.section === grave.section);
  const assignedLotValue = grave.lot
    ? assignedLot
      ? lotKey(assignedLot)
      : JSON.stringify([grave.section, grave.lot])
    : "";
  const [lotValue, setLotValue] = useState(assignedLotValue);
  const [isSavingLot, setIsSavingLot] = useState(false);
  const [isConfirmingUnlink, setIsConfirmingUnlink] = useState(false);

  const startEditing = () => {
    setForm(blankGraveSpaceForm(grave));
    setHasConflict(false);
    setError(undefined);
    setIsEditing(true);
  };

  const save = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setError(undefined);
    try {
      await onSave(form);
      setForm(form);
      setIsEditing(false);
    } catch (saveError) {
      setHasConflict(saveError instanceof ApiError && saveError.status === 409);
      setError(saveError instanceof Error ? saveError.message : "Unable to save gravesite.");
    } finally {
      setIsSaving(false);
    }
  };

  const reloadLatest = async () => {
    setIsSaving(true);
    try {
      const latest = await fetchGraveSpace(grave.cemeteryId, grave.id);
      setForm(blankGraveSpaceForm(latest));
      setHasConflict(false);
      setError(undefined);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to reload gravesite.");
    } finally {
      setIsSaving(false);
    }
  };

  const saveLot = async (nextLotId: string) => {
    setIsSavingLot(true);
    setError(undefined);
    try {
      const lot = nextLotId ? lots.find((item) => lotKey(item) === nextLotId) : undefined;
      if (nextLotId && !lot) throw new Error("Reload and select a lot before saving.");
      await onUpdateLot(lot?.id ?? "", lot?.uuid);
      setLotValue(nextLotId);
      setIsConfirmingUnlink(false);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update lot assignment.");
    } finally {
      setIsSavingLot(false);
    }
  };

  if (isEditing) {
    return (
      <form className="grave-record grave-form" onSubmit={(event) => void save(event)}>
        <TextField
          className="grave-wide-field"
          label="Name"
          value={form.name}
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
        />
        <label>
          Status
          <select
            value={form.status}
            onChange={(event) =>
              setForm((current) => ({ ...current, status: event.target.value as GraveStatus }))
            }
          >
            {graveStatusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Cost
          <input
            inputMode="decimal"
            value={form.cost}
            onChange={(event) => setForm((current) => ({ ...current, cost: event.target.value }))}
          />
        </label>
        {canManageLot ? (
          <fieldset className="grave-wide-field">
            <legend>Vertical stacking</legend>
            <p>
              Leave single-level graves ungrouped. Related graves share a group; level 1 is the
              bottom.
            </p>
            {(
              [
                ["stackGroup", "Stack group", "text"],
                ["stackLevel", "Level (1 = bottom)", "number"],
                ["stackingAuthorizedOn", "Stacking authorization date", "date"],
                ["stackingAuthorizationReference", "Authorization reference", "text"],
              ] as const
            )
              .filter(([key]) => key === "stackGroup" || form.stackGroup)
              .map(([key, label, type]) => (
                <label key={key}>
                  {label}
                  <input
                    type={type}
                    min={type === "number" ? 1 : undefined}
                    step={type === "number" ? 1 : undefined}
                    maxLength={key === "stackGroup" ? 100 : 1000}
                    required={key !== "stackGroup" && (form.stackLevel ?? 1) > 1}
                    value={form[key] ?? ""}
                    onChange={(event) =>
                      setForm((current) => {
                        const value = event.target.value;
                        if (key === "stackGroup")
                          return value.trim()
                            ? { ...current, stackGroup: value, stackLevel: current.stackLevel ?? 1 }
                            : {
                                ...current,
                                stackGroup: "",
                                stackLevel: null,
                                stackingAuthorizedOn: "",
                                stackingAuthorizationReference: "",
                              };
                        return { ...current, [key]: key === "stackLevel" ? Number(value) : value };
                      })
                    }
                  />
                </label>
              ))}
            {form.stackGroup ? (
              <p>
                Upper graves need the original authorization date and reference. Unknown dates
                require review. Geometry and monument links stay separate.
              </p>
            ) : null}
          </fieldset>
        ) : null}
        {error ? (
          <p className="detail-message is-error" role="alert">
            {error}
          </p>
        ) : null}
        {hasConflict ? (
          <button type="button" disabled={isSaving} onClick={() => void reloadLatest()}>
            Reload latest values (discard edits)
          </button>
        ) : null}
        <div className="grave-form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setIsEditing(false)}
            disabled={isSaving}
          >
            Cancel
          </button>
          <Button type="submit" busy={isSaving} disabled={hasConflict}>
            {isSaving ? "Saving..." : "Save gravesite"}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <article className="grave-record">
      <div className="grave-record-header">
        <strong>{grave.name || formatGraveLabel(grave)}</strong>
        {canUpdate ? (
          <button
            type="button"
            className="icon-text-button"
            onClick={startEditing}
            aria-label={`Edit gravesite ${formatGraveLabel(grave)}`}
          >
            <Pencil size={14} aria-hidden="true" />
            Edit
          </button>
        ) : null}
      </div>
      <dl>
        <div>
          <dt>Stacking</dt>
          <dd>
            {grave.stackGroup
              ? `${grave.stackGroup} · Level ${grave.stackLevel}${grave.stackLevel === 1 ? " (Bottom)" : grave.stackLevel === grave.stackTopLevel ? " (Top)" : " (Upper)"}`
              : "Single-level"}
          </dd>
        </div>
        {grave.stackingAuthorizedOn ? (
          <div>
            <dt>Stacking authorization</dt>
            <dd>
              {grave.stackingAuthorizedOn} · {grave.stackingAuthorizationReference}
            </dd>
          </div>
        ) : null}
        <div>
          <dt>Record ID</dt>
          <dd>{grave.id}</dd>
        </div>
        <div>
          <dt>Section</dt>
          <dd>{grave.section || "Unknown"}</dd>
        </div>
        <div>
          <dt>{assignedLot?.areaType === "passageway" ? "Passageway" : "Lot"}</dt>
          <dd>{grave.lot || "Unknown"}</dd>
        </div>
        <div>
          <dt>Space</dt>
          <dd>{grave.space || "Unknown"}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>
            {graveStatusOptions.find((option) => option.value === grave.status)?.label ?? "Unknown"}
          </dd>
        </div>
        {grave.cost !== undefined ? (
          <div>
            <dt>Cost</dt>
            <dd>${grave.cost.toFixed(2)}</dd>
          </div>
        ) : null}
      </dl>
      {!grave.lot && inferredLot ? (
        <p className="inferred-lot-note">
          <strong>Suggested lot {inferredLot.lot.id}</strong> — inferred from {inferredLot.source}.
          Review against the paper map before assigning.
        </p>
      ) : null}
      {canManageLot ? (
        <div className="grave-lot-assignment">
          <label>
            {lots.some((lot) => lot.areaType === "passageway")
              ? "Assigned lot or passageway"
              : "Assigned lot"}
            <select value={lotValue} onChange={(event) => setLotValue(event.target.value)}>
              <option value="">No assigned lot or passageway</option>
              {lots
                .slice()
                .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
                .map((lot) => (
                  <option key={lotKey(lot)} value={lotKey(lot)}>
                    {lot.section ? `${lot.section}-${lot.id}` : lot.id}
                    {lot.areaType === "passageway" ? " (Passageway)" : ""}
                  </option>
                ))}
            </select>
          </label>
          {inferredLot && !grave.lot ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setLotValue(lotKey(inferredLot.lot))}
            >
              Use suggested lot
            </button>
          ) : null}
          <button
            type="button"
            disabled={isSavingLot || lotValue === assignedLotValue}
            onClick={() => void saveLot(lotValue)}
          >
            {isSavingLot ? "Saving..." : "Save lot assignment"}
          </button>
          {grave.lot && !isConfirmingUnlink ? (
            <button
              type="button"
              className="text-button grave-lot-unlink"
              disabled={isSavingLot}
              onClick={() => setIsConfirmingUnlink(true)}
            >
              Unlink from lot {grave.lot}
            </button>
          ) : null}
          {isConfirmingUnlink ? (
            <div className="grave-lot-unlink-confirmation">
              <p>
                This removes the explicit lot assignment. A spatially inferred suggestion may still
                appear for review.
              </p>
              <div>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setIsConfirmingUnlink(false)}
                  disabled={isSavingLot}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="danger-button"
                  onClick={() => void saveLot("")}
                  disabled={isSavingLot}
                >
                  {isSavingLot ? "Unlinking..." : "Confirm unlink"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      {error && !isEditing ? (
        <p className="detail-message is-error" role="alert">
          {error}
        </p>
      ) : null}
    </article>
  );
}
