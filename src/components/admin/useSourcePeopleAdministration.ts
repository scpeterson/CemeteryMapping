import { useAdminSearch } from "./useAdminSearch";
import { useConfirmation } from "../ui/confirmationContext";
import { useDraftState } from "../../hooks/useDraftState";
import type * as React from "react";
import { type SubmitEvent, useMemo, useState } from "react";
import {
  createSourcePersonRecord,
  deleteSourcePersonRecord,
  fetchSourcePersonRecords,
  updateSourcePersonRecord,
} from "../../api/cemeteryApi";
import type {
  SaveSourcePersonRecordInput,
  SourcePersonRecord,
  SourcePersonRecordFilters,
  SourcePersonRecordReview,
} from "../../types";
import {
  AdminTab,
  blankSourcePersonRecordForm,
  defaultSourcePersonFilters,
  emptySourcePersonReview,
  sourcePersonFormFromRecord,
} from "./adminWorkflowConfig";

type Context = {
  activeTab: AdminTab;
  setError: React.Dispatch<React.SetStateAction<string | undefined>>;
  setActiveTab: React.Dispatch<React.SetStateAction<AdminTab>>;
  setMessage: React.Dispatch<React.SetStateAction<string | undefined>>;
  scrollAdminItemIntoView: (elementId: string) => void;
};

export function useSourcePeopleAdministration({
  activeTab,
  setError,
  setActiveTab,
  setMessage,
  scrollAdminItemIntoView,
}: Context) {
  const confirm = useConfirmation();
  const [sourcePersonReview, setSourcePersonReview] =
    useState<SourcePersonRecordReview>(emptySourcePersonReview);

  const [sourcePersonFilters, setSourcePersonFilters] = useState<SourcePersonRecordFilters>(
    defaultSourcePersonFilters,
  );

  const [selectedSourcePersonRecordId, setSelectedSourcePersonRecordId] = useState("");

  const [focusedSourcePersonRecordId, setFocusedSourcePersonRecordId] = useState("");

  const [sourcePersonForm, setSourcePersonForm, isDirty] =
    useDraftState<SaveSourcePersonRecordInput>(() => blankSourcePersonRecordForm());

  const search = useAdminSearch(sourcePersonFilters, setError, activeTab, "sourcePeople");
  const isLoadingSourcePersonRecords = search.loading;

  const [savingSourcePersonKey, setSavingSourcePersonKey] = useState<string>();

  const selectedSourcePersonRecord = useMemo(
    () => sourcePersonReview.records.find((record) => record.id === selectedSourcePersonRecordId),
    [sourcePersonReview.records, selectedSourcePersonRecordId],
  );

  const nextUnresolvedSourcePersonRecord = useMemo(
    () =>
      sourcePersonReview.records.find(
        (record) => record.status === "unmatched" || record.status === "candidate_match",
      ),
    [sourcePersonReview.records],
  );

  const loadSourcePersonRecords = async (nextFilters = sourcePersonFilters) => {
    if (savingSourcePersonKey) return;
    return search.run(
      (signal) => fetchSourcePersonRecords(nextFilters, signal),
      (nextReview) => {
        const selected = nextReview.records.find(
          (record) => record.id === selectedSourcePersonRecordId,
        );
        if (
          selectedSourcePersonRecordId &&
          !selected &&
          isDirty() &&
          !window.confirm("Discard unsaved source person changes? Choose Cancel to keep editing.")
        )
          return;
        setSourcePersonReview(nextReview);
        const onlyCemetery = nextReview.cemeteries.length === 1 ? nextReview.cemeteries[0].id : "";
        setSourcePersonFilters((current) => ({
          ...current,
          cemeteryId: current.cemeteryId || onlyCemetery,
        }));
        const defaultId = nextFilters.cemeteryId || nextReview.cemeteries[0]?.id || "";
        if (selectedSourcePersonRecordId && !selected) {
          setSelectedSourcePersonRecordId("");
          setSourcePersonForm(blankSourcePersonRecordForm(defaultId));
        } else if (selected && !isDirty()) {
          setSourcePersonForm(sourcePersonFormFromRecord(selected));
        } else if (!sourcePersonForm.cemeteryId && defaultId && !isDirty()) {
          setSourcePersonForm(blankSourcePersonRecordForm(defaultId));
        }
      },
      "Unable to load source-only person records.",
    );
  };

  const updateSourcePersonFilter = (patch: Partial<SourcePersonRecordFilters>) => {
    search.cancel();
    setSourcePersonFilters((current) => ({ ...current, ...patch }));
  };

  const applySourcePersonFilters = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadSourcePersonRecords(sourcePersonFilters);
  };

  const openSourcePeopleTab = () => {
    setActiveTab("sourcePeople");
    if (sourcePersonReview.records.length === 0 && !isLoadingSourcePersonRecords)
      void loadSourcePersonRecords();
  };

  const openSourcePeopleReviewQueue = () => {
    const filters = { ...defaultSourcePersonFilters, status: "unmatched", limit: 50 };
    setActiveTab("sourcePeople");
    setSourcePersonFilters(filters);
    void loadSourcePersonRecords(filters);
    setMessage("Showing unmatched source-only people first.");
  };

  const goToNextUnresolvedSourcePersonRecord = () => {
    if (!nextUnresolvedSourcePersonRecord) {
      setMessage("No unresolved source-only people are visible with the current filters.");
      return;
    }
    setFocusedSourcePersonRecordId(nextUnresolvedSourcePersonRecord.id);
    startSourcePersonRecordEdit(nextUnresolvedSourcePersonRecord);
    scrollAdminItemIntoView(`source-person-record-${nextUnresolvedSourcePersonRecord.id}`);
    setMessage(
      `Next unresolved source-only person: ${nextUnresolvedSourcePersonRecord.fullName || "unnamed record"}.`,
    );
  };

  const startNewSourcePersonRecord = () => {
    search.cancel();
    const defaultCemeteryId =
      sourcePersonFilters.cemeteryId || sourcePersonReview.cemeteries[0]?.id || "";
    setSelectedSourcePersonRecordId("");
    setSourcePersonForm(blankSourcePersonRecordForm(defaultCemeteryId));
    setMessage(undefined);
    setError(undefined);
  };

  const startSourcePersonRecordEdit = (record: SourcePersonRecord) => {
    search.cancel();
    setSelectedSourcePersonRecordId(record.id);
    setSourcePersonForm(sourcePersonFormFromRecord(record));
    setMessage(undefined);
    setError(undefined);
  };

  const updateSourcePersonForm = (patch: Partial<SaveSourcePersonRecordInput>) => {
    search.cancel();
    setSourcePersonForm((current) => ({ ...current, ...patch }));
  };

  const saveSourcePersonRecord = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    search.cancel();
    setSavingSourcePersonKey(selectedSourcePersonRecordId || "new");
    setMessage(undefined);
    setError(undefined);

    try {
      const saved = selectedSourcePersonRecordId
        ? await updateSourcePersonRecord(selectedSourcePersonRecordId, sourcePersonForm)
        : await createSourcePersonRecord(sourcePersonForm);
      setSelectedSourcePersonRecordId(saved.id);
      setSourcePersonForm(sourcePersonFormFromRecord(saved));
      setSourcePersonReview((current) => ({
        ...current,
        records: [saved, ...current.records.filter((record) => record.id !== saved.id)],
      }));
      setMessage(`Saved source-only person record for ${saved.fullName}.`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save source-only person record.",
      );
    } finally {
      setSavingSourcePersonKey(undefined);
    }
  };

  const softDeleteSourcePersonRecord = async (record: SourcePersonRecord) => {
    if (!(await confirm(`Soft delete source-only person record for ${record.fullName}?`))) return;
    const reason = window.prompt(
      "Reason for soft delete:",
      "Soft-delete source-only person record.",
    );
    if (reason === null) return;
    search.cancel();
    setSavingSourcePersonKey(`delete:${record.id}`);
    setMessage(undefined);
    setError(undefined);

    try {
      await deleteSourcePersonRecord(record.id, reason);
      setSourcePersonReview((current) => ({
        ...current,
        records: current.records.filter((currentRecord) => currentRecord.id !== record.id),
      }));
      if (selectedSourcePersonRecordId === record.id) {
        setSelectedSourcePersonRecordId("");
        setSourcePersonForm(
          blankSourcePersonRecordForm(
            sourcePersonFilters.cemeteryId || sourcePersonReview.cemeteries[0]?.id || "",
          ),
        );
      }
      setMessage(`Soft-deleted source-only person record for ${record.fullName}.`);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to soft delete source-only person record.",
      );
    } finally {
      setSavingSourcePersonKey(undefined);
    }
  };
  return {
    sourcePersonReview,
    sourcePersonFilters,
    setSourcePersonFilters,
    selectedSourcePersonRecordId,
    focusedSourcePersonRecordId,
    sourcePersonForm,
    isLoadingSourcePersonRecords,
    savingSourcePersonKey,
    selectedSourcePersonRecord,
    nextUnresolvedSourcePersonRecord,
    loadSourcePersonRecords,
    updateSourcePersonFilter,
    applySourcePersonFilters,
    openSourcePeopleTab,
    openSourcePeopleReviewQueue,
    goToNextUnresolvedSourcePersonRecord,
    startNewSourcePersonRecord,
    startSourcePersonRecordEdit,
    updateSourcePersonForm,
    saveSourcePersonRecord,
    softDeleteSourcePersonRecord,
  };
}
