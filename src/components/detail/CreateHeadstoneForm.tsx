import { ApiError, SignInError } from "../../api/apiClient";
import { MarkerDimensionFields } from "./MarkerDimensionFields";
import { normalizeInscriptionPlaceholder } from "../../../shared/inscriptionStatus.mjs";
import { InscriptionFields } from "./InscriptionFields";
import { LookupForm, LookupSelect, LookupSaveButton } from "./EditingOptions";
import { useDraftState } from "../../hooks/useDraftState";
import { MapPinned } from "lucide-react";
import { type SubmitEvent, useEffect, useState } from "react";
import type {
  GraveSpace,
  Headstone,
  HeadstoneLookups,
  SaveHeadstoneCreateInput,
} from "../../types";
import { PickedMarkerPoint } from "./detailTypes";

function defaultLookupId(options: HeadstoneLookups["materials"]) {
  return options.find((option) => option.code === "unknown")?.id ?? "";
}

function blankCreateHeadstoneForm(
  grave: GraveSpace,
  headstones: Headstone[],
  lookups: HeadstoneLookups,
): SaveHeadstoneCreateInput {
  const isFirstMarker = headstones.length === 0;
  const footstoneType = isFirstMarker
    ? undefined
    : lookups.markerTypes.find((option) => option.code === "footstone");
  const defaultMarkerType =
    footstoneType ?? lookups.markerTypes.find((option) => option.code === "flat_marker");

  return {
    operationId: crypto.randomUUID(),
    headstoneId: "",
    graveSpaceId: grave.id,
    relationshipType: isFirstMarker ? "primary" : footstoneType ? "footstone" : "secondary",
    relationshipNotes: "",
    markerTypeId: defaultMarkerType?.id ?? "",
    markerScopeId: defaultLookupId(lookups.markerScopes),
    materialId: defaultLookupId(lookups.materials),
    conditionId: defaultLookupId(lookups.conditions),
    vaseTypeId: "",
    vaseMaterialId: "",
    vasePlacementId: "",
    vaseNotes: "",
    conditionNotes: "",
    inscription: "",
    inscriptionStatus: "not_recorded",
    designNotes: "",
    photoUrl: "",
    lastInspectedAt: "",
    dataConfidence: "unknown",
    reviewStatus: "needs_review",
    reviewNotes: "",
    sourceConflict: false,
    nhgInclusion:
      grave.cemeteryName === "Trinity Lutheran Church Cemetery" ? "listed" : "not_checked",
    provenanceVerificationSource: "manual_review",
    provenanceVerifiedAt: "",
    applyNhgInclusionToBurials: false,
    latitude: "",
    longitude: "",
    reason: "Add gravesite marker",
  };
}

export function CreateHeadstoneForm({
  grave,
  headstones,
  lookups,
  pickedMarkerPoint,
  isPickingMarkerPoint,
  onSave,
  onStartMarkerPointPick,
  onCancelMarkerPointPick,
}: {
  grave: GraveSpace;
  headstones: Headstone[];
  lookups: HeadstoneLookups;
  sectionName: string;
  pickedMarkerPoint?: PickedMarkerPoint;
  isPickingMarkerPoint: boolean;
  onSave: (headstone: SaveHeadstoneCreateInput) => Promise<Headstone>;
  onStartMarkerPointPick: () => void;
  onCancelMarkerPointPick: () => void;
}) {
  const policies = grave.locationPolicies;
  const singlePrimary = policies?.single_primary_marker;
  const flatMarkersOnly = policies?.flat_markers_only || singlePrimary;
  const markerLimitReached = singlePrimary && headstones.length > 0;
  const markerTypeOptions = flatMarkersOnly
    ? lookups.markerTypes.filter((option) => option.code === "flat_marker")
    : lookups.markerTypes;
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useDraftState<SaveHeadstoneCreateInput>(() =>
    blankCreateHeadstoneForm(grave, headstones, { ...lookups, markerTypes: markerTypeOptions }),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  const open = () => {
    setForm(
      blankCreateHeadstoneForm(grave, headstones, { ...lookups, markerTypes: markerTypeOptions }),
    );
    setMessage(undefined);
    setError(undefined);
    setIsAdding(true);
  };

  useEffect(() => {
    if (!isAdding || !pickedMarkerPoint) return;
    setForm((current) => ({
      ...current,
      latitude: pickedMarkerPoint.latitude.toFixed(8),
      longitude: pickedMarkerPoint.longitude.toFixed(8),
    }));
  }, [isAdding, pickedMarkerPoint, setForm]);

  const validType = markerTypeOptions.some((option) => option.id === form.markerTypeId);
  const validScope = lookups.markerScopes.some((option) => option.id === form.markerScopeId);
  const validMaterial = lookups.materials.some((option) => option.id === form.materialId);
  const validCondition = lookups.conditions.some((option) => option.id === form.conditionId);
  const canSave =
    !isSaving &&
    !markerLimitReached &&
    validType &&
    validScope &&
    validMaterial &&
    validCondition &&
    (!singlePrimary || form.relationshipType === "primary" || form.relationshipType === "spans");

  const save = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) return;
    setIsSaving(true);
    setMessage(undefined);
    setError(undefined);
    try {
      const saved = await onSave(normalizeInscriptionPlaceholder(form));
      setForm(form);
      setMessage(`Marker ${saved.headstoneId} added.`);
      setIsAdding(false);
      onCancelMarkerPointPick();
    } catch (saveError) {
      if (
        saveError instanceof ApiError &&
        saveError.status === 0 &&
        !(saveError instanceof SignInError)
      ) {
        setError(
          "Could not confirm whether the marker was saved. Check your connection and retry without changing or closing this form.",
        );
      } else {
        setError(saveError instanceof Error ? saveError.message : "Unable to add marker.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const cancel = () => {
    onCancelMarkerPointPick();
    setIsAdding(false);
  };

  if (!isAdding) {
    return (
      <div className="headstone-form-actions">
        <button
          type="button"
          className="secondary-button"
          onClick={open}
          disabled={markerLimitReached}
        >
          <MapPinned size={15} aria-hidden="true" />
          Add marker
        </button>
        {markerLimitReached ? (
          <p className="muted">One flat marker per gravesite; sharing is allowed.</p>
        ) : null}
        {message ? <p className="detail-message is-success">{message}</p> : null}
        {error ? (
          <p className="detail-message is-error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <LookupForm
      inert={isSaving}
      className="headstone-record headstone-form"
      onSubmit={(event) => void save(event)}
    >
      <div className="headstone-record-header">
        <strong>New marker</strong>
      </div>
      {flatMarkersOnly && markerTypeOptions.length === 0 ? (
        <p role="alert">
          This location requires a flat marker, but that marker type is unavailable.
        </p>
      ) : null}
      <label>
        Marker ID
        <input
          placeholder="Assigned automatically when saved"
          value={form.headstoneId}
          onChange={(event) =>
            setForm((current) => ({ ...current, headstoneId: event.target.value }))
          }
        />
      </label>
      <label>
        Marker type
        <LookupSelect
          value={validType ? form.markerTypeId : ""}
          onChange={(event) => {
            const selectedType = markerTypeOptions.find(
              (option) => option.id === event.target.value,
            );
            setForm((current) => ({
              ...current,
              markerTypeId: event.target.value,
              relationshipType:
                selectedType?.code === "footstone" ? "footstone" : current.relationshipType,
            }));
          }}
        >
          {!validType ? (
            <option disabled value="">
              Choose a marker type
            </option>
          ) : null}
          {markerTypeOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </LookupSelect>
      </label>
      <MarkerDimensionFields
        dimensions={form.dimensions}
        onChange={(dimensions) => setForm((current) => ({ ...current, dimensions }))}
      />
      <label>
        Marker scope
        <LookupSelect
          value={validScope ? form.markerScopeId : ""}
          onChange={(event) =>
            setForm((current) => ({ ...current, markerScopeId: event.target.value }))
          }
        >
          {!validScope ? (
            <option disabled value="">
              Choose a marker scope
            </option>
          ) : null}
          {lookups.markerScopes.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </LookupSelect>
      </label>
      <label>
        Relationship
        <LookupSelect
          value={form.relationshipType}
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              relationshipType: event.target.value as SaveHeadstoneCreateInput["relationshipType"],
            }))
          }
        >
          <option value="primary">Primary marker</option>
          <option value="spans">Spans gravesites</option>
          {!singlePrimary ? (
            <>
              <option value="footstone">Footstone</option>
              <option value="secondary">Secondary marker</option>
              <option value="nearby">Nearby</option>
              <option value="inferred">Inferred</option>
            </>
          ) : null}
        </LookupSelect>
      </label>
      <label>
        Material
        <LookupSelect
          value={validMaterial ? form.materialId : ""}
          onChange={(event) =>
            setForm((current) => ({ ...current, materialId: event.target.value }))
          }
        >
          {!validMaterial ? (
            <option disabled value="">
              Choose a material
            </option>
          ) : null}
          {lookups.materials.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </LookupSelect>
      </label>
      <label>
        Condition
        <LookupSelect
          value={validCondition ? form.conditionId : ""}
          onChange={(event) =>
            setForm((current) => ({ ...current, conditionId: event.target.value }))
          }
        >
          {!validCondition ? (
            <option disabled value="">
              Choose a condition
            </option>
          ) : null}
          {lookups.conditions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </LookupSelect>
      </label>
      <label>
        Latitude
        <input
          inputMode="decimal"
          value={form.latitude}
          onChange={(event) => setForm((current) => ({ ...current, latitude: event.target.value }))}
        />
      </label>
      <label>
        Longitude
        <input
          inputMode="decimal"
          value={form.longitude}
          onChange={(event) =>
            setForm((current) => ({ ...current, longitude: event.target.value }))
          }
        />
      </label>
      <div className="headstone-form-actions headstone-wide-field marker-point-picker">
        {isPickingMarkerPoint ? (
          <button
            type="button"
            className="secondary-button"
            onClick={onCancelMarkerPointPick}
            disabled={isSaving}
          >
            Cancel pick
          </button>
        ) : null}
        <button
          type="button"
          className="secondary-button"
          onClick={onStartMarkerPointPick}
          disabled={isSaving}
        >
          <MapPinned size={15} aria-hidden="true" />
          {isPickingMarkerPoint ? "Click map to place marker" : "Pick point on map"}
        </button>
      </div>
      <InscriptionFields
        text={form.inscription}
        status={form.inscriptionStatus}
        currentLegibility={form.currentLegibility}
        historicalTranscriptions={form.historicalTranscriptions}
        rows={3}
        disabled={isSaving}
        onChange={(value) => setForm((current) => ({ ...current, ...value }))}
      />
      <label className="headstone-wide-field">
        Relationship notes
        <textarea
          value={form.relationshipNotes}
          onChange={(event) =>
            setForm((current) => ({ ...current, relationshipNotes: event.target.value }))
          }
          rows={2}
        />
      </label>
      <label className="headstone-wide-field">
        Condition notes
        <textarea
          value={form.conditionNotes}
          onChange={(event) =>
            setForm((current) => ({ ...current, conditionNotes: event.target.value }))
          }
          rows={2}
        />
      </label>
      <label className="headstone-wide-field">
        Review notes
        <textarea
          value={form.reviewNotes}
          onChange={(event) =>
            setForm((current) => ({ ...current, reviewNotes: event.target.value }))
          }
          rows={2}
        />
      </label>
      {error ? (
        <p className="detail-message is-error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="headstone-form-actions">
        <button type="button" className="secondary-button" onClick={cancel} disabled={isSaving}>
          Cancel
        </button>
        <LookupSaveButton type="submit" disabled={!canSave}>
          <MapPinned size={15} aria-hidden="true" />
          {isSaving ? "Saving..." : "Save marker"}
        </LookupSaveButton>
      </div>
    </LookupForm>
  );
}
