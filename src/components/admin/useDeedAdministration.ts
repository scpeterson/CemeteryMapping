import { useAdminSearch } from "./useAdminSearch";
import { useDraftState } from "../../hooks/useDraftState";
import type * as React from "react";
import { type SubmitEvent, useCallback, useLayoutEffect, useRef, useMemo, useState } from "react";
import {
  createDeedInvestigationAction,
  createDeedInvestigationCase,
  fetchDeedInvestigationCases,
  fetchDeedRegistryReview,
  linkDeedInvestigationCaseEntry,
  updateDeedInvestigationAction,
  updateDeedInvestigationCase,
} from "../../api/cemeteryApi";
import type {
  DeedInvestigationAction,
  DeedInvestigationCase,
  DeedRegistryReview,
  DeedRegistryReviewEntry,
  DeedRegistryReviewFilters,
  SaveDeedInvestigationActionInput,
  SaveDeedInvestigationCaseInput,
} from "../../types";
import {
  blankDeedActionForm,
  blankDeedCaseForm,
  defaultDeedCaseFilters,
  defaultDeedReviewFilters,
} from "../AdminPanelDeedConfig";
import {
  AdminTab,
  deedActionFormFromAction,
  deedCaseFormFromCase,
  deedSearchTerms,
  emptyDeedRegistryReview,
  uniqueFilled,
} from "./adminWorkflowConfig";

type Context = {
  activeTab: AdminTab;
  setError: React.Dispatch<React.SetStateAction<string | undefined>>;
  setMessage: React.Dispatch<React.SetStateAction<string | undefined>>;
  setActiveTab: React.Dispatch<React.SetStateAction<AdminTab>>;
};

export function useDeedAdministration({ activeTab, setError, setMessage, setActiveTab }: Context) {
  const [deedRegistryReview, setDeedRegistryReview] =
    useState<DeedRegistryReview>(emptyDeedRegistryReview);

  const [deedReviewFilters, setDeedReviewFilters] =
    useState<DeedRegistryReviewFilters>(defaultDeedReviewFilters);

  const [deedCases, setDeedCases] = useState<DeedInvestigationCase[]>([]);

  const [deedCaseFilters, setDeedCaseFilters] = useState(defaultDeedCaseFilters);

  const [selectedDeedCaseId, setSelectedDeedCaseId] = useState("");

  const [deedCaseForm, setDeedCaseForm, caseDirty] = useDraftState<SaveDeedInvestigationCaseInput>(
    () => blankDeedCaseForm(),
  );

  const [selectedDeedActionId, setSelectedDeedActionId] = useState("");

  const [deedActionForm, setDeedActionForm, actionDirty] =
    useDraftState<SaveDeedInvestigationActionInput>(() => blankDeedActionForm());

  const search = useAdminSearch(deedReviewFilters, setError, activeTab, "deeds");
  const isLoadingDeedReview = search.loading;

  const [isLoadingDeedCases, setIsLoadingDeedCases] = useState(false);

  const [savingDeedCaseKey, setSavingDeedCaseKey] = useState<string>();

  const [savingDeedActionKey, setSavingDeedActionKey] = useState<string>();

  const selectedDeedBatch = useMemo(
    () =>
      deedRegistryReview.batches.find((batch) => batch.id === deedRegistryReview.selectedBatchId),
    [deedRegistryReview.batches, deedRegistryReview.selectedBatchId],
  );

  const removedOriginalDeedEntries = deedRegistryReview.removedOriginalEntries ?? [];

  const selectedDeedCase = useMemo(
    () => deedCases.find((investigation) => investigation.id === selectedDeedCaseId),
    [deedCases, selectedDeedCaseId],
  );

  const deedResearchTerms = useMemo(
    () => deedSearchTerms(deedReviewFilters.q ?? ""),
    [deedReviewFilters.q],
  );

  const deedInvestigationOwners = useMemo(
    () =>
      uniqueFilled(deedRegistryReview.entries.map((entry) => entry.ownerDisplayName)).slice(0, 8),
    [deedRegistryReview.entries],
  );

  const deedInvestigationLots = useMemo(
    () =>
      uniqueFilled(
        deedRegistryReview.entries.flatMap((entry) => [
          ...entry.parsedLotNumbers,
          ...entry.parsedPlotNumbers,
          entry.rawLotText,
          entry.parsedSectionAlias ? `${entry.parsedSectionAlias} ${entry.rawLotText}` : "",
        ]),
      ).slice(0, 10),
    [deedRegistryReview.entries],
  );

  const deedInvestigationNoteCount = useMemo(
    () =>
      deedRegistryReview.entries.reduce(
        (count, entry) => count + entry.relatedInvestigationNotes.length,
        0,
      ),
    [deedRegistryReview.entries],
  );

  const deedOnFileCount = useMemo(
    () =>
      deedRegistryReview.entries.filter((entry) =>
        /^(yes|y|true|1)$/iu.test(entry.deedOnFile.trim()),
      ).length,
    [deedRegistryReview.entries],
  );

  const deedRegisterOnFileCount = useMemo(
    () =>
      deedRegistryReview.entries.filter((entry) =>
        /^(yes|y|true|1)$/iu.test(entry.deedRegisterOnFile.trim()),
      ).length,
    [deedRegistryReview.entries],
  );

  const loadDeedRegistryReview = async (nextFilters = deedReviewFilters) => {
    return search.run(
      (signal) => fetchDeedRegistryReview(nextFilters, signal),
      (nextReview) => {
        setDeedRegistryReview(nextReview);
        setDeedReviewFilters((current) => ({ ...current, batchId: nextReview.selectedBatchId }));
      },
      "Unable to load deed registry evidence.",
    );
  };

  const updateDeedReviewFilter = (patch: Partial<DeedRegistryReviewFilters>) => {
    search.cancel();
    setDeedReviewFilters((current) => ({ ...current, ...patch }));
  };

  const applyDeedReviewFilters = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    void loadDeedRegistryReview(deedReviewFilters);
  };

  const caseRequest = useRef<AbortController | null>(null);
  const writing = Boolean(savingDeedCaseKey || savingDeedActionKey);

  const cancelCaseRequest = useCallback(() => {
    caseRequest.current?.abort();
    caseRequest.current = null;
    setIsLoadingDeedCases(false);
  }, []);

  useLayoutEffect(() => {
    if (activeTab === "deeds") return cancelCaseRequest;
  }, [activeTab, cancelCaseRequest]);

  // A case and its action editor always move together, including an empty result.
  const showCase = (investigation?: DeedInvestigationCase, action?: DeedInvestigationAction) => {
    setSelectedDeedCaseId(investigation?.id ?? "");
    setDeedCaseForm(investigation ? deedCaseFormFromCase(investigation) : blankDeedCaseForm());
    setSelectedDeedActionId(action?.id ?? "");
    setDeedActionForm(action ? deedActionFormFromAction(action) : blankDeedActionForm());
  };

  const loadDeedCases = async (filters = deedCaseFilters) => {
    if (writing) return;
    caseRequest.current?.abort();
    const controller = new AbortController();
    caseRequest.current = controller;
    setIsLoadingDeedCases(true);
    setError(undefined);
    try {
      const nextCases = await fetchDeedInvestigationCases(filters, controller.signal);
      if (controller.signal.aborted) return;
      // Wait for a successful response before asking to replace either draft.
      if (
        (caseDirty() || actionDirty()) &&
        !window.confirm("Discard unsaved case and action changes? Choose Cancel to keep editing.")
      )
        return;
      const next = nextCases.find((item) => item.id === selectedDeedCaseId) ?? nextCases[0];
      const action =
        next?.id === selectedDeedCaseId
          ? next.recommendedActions.find((item) => item.id === selectedDeedActionId)
          : undefined;
      setDeedCases(nextCases);
      showCase(next, action);
    } catch (loadError) {
      if (!controller.signal.aborted)
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load deed investigation cases.",
        );
    } finally {
      if (caseRequest.current === controller && !controller.signal.aborted) {
        caseRequest.current = null;
        setIsLoadingDeedCases(false);
      }
    }
  };

  const selectDeedCase = (investigation?: DeedInvestigationCase) => {
    cancelCaseRequest();
    showCase(investigation);
  };

  const saveDeedCase = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (writing) return;
    cancelCaseRequest();
    setSavingDeedCaseKey(selectedDeedCaseId || "new");
    setError(undefined);
    setMessage(undefined);

    try {
      const saved = selectedDeedCaseId
        ? await updateDeedInvestigationCase(selectedDeedCaseId, deedCaseForm)
        : await createDeedInvestigationCase(deedCaseForm);
      setSelectedDeedCaseId(saved.id);
      setDeedCaseForm(deedCaseFormFromCase(saved));
      setDeedCases((current) => [
        saved,
        ...current.filter((investigation) => investigation.id !== saved.id),
      ]);
      setMessage(`Saved deed investigation case ${saved.caseNumber}.`);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save deed investigation case.",
      );
    } finally {
      setSavingDeedCaseKey(undefined);
    }
  };

  const selectDeedAction = (action: DeedInvestigationAction) => {
    cancelCaseRequest();
    setSelectedDeedActionId(action.id);
    setDeedActionForm(deedActionFormFromAction(action));
  };

  const startNewDeedAction = () => {
    cancelCaseRequest();
    setSelectedDeedActionId("");
    setDeedActionForm({
      ...blankDeedActionForm(),
      subjectName: deedCaseForm.subjectName,
      plotReference: deedCaseForm.plotReference,
    });
  };

  const saveDeedAction = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (writing) return;
    cancelCaseRequest();
    if (!selectedDeedCaseId) {
      setError("Save or select an investigation case before adding recommended actions.");
      return;
    }

    setSavingDeedActionKey(selectedDeedActionId || "new");
    setError(undefined);
    setMessage(undefined);

    try {
      const saved = selectedDeedActionId
        ? await updateDeedInvestigationAction(
            selectedDeedCaseId,
            selectedDeedActionId,
            deedActionForm,
          )
        : await createDeedInvestigationAction(selectedDeedCaseId, deedActionForm);
      setSelectedDeedActionId(saved.id);
      setDeedActionForm(deedActionFormFromAction(saved));
      setDeedCases((current) =>
        current.map((investigation) =>
          investigation.id === selectedDeedCaseId
            ? {
                ...investigation,
                recommendedActions: [
                  ...investigation.recommendedActions.filter((action) => action.id !== saved.id),
                  saved,
                ].sort(
                  (left, right) =>
                    left.sortOrder - right.sortOrder ||
                    left.subjectName.localeCompare(right.subjectName),
                ),
              }
            : investigation,
        ),
      );
      setMessage(`Saved recommended action for ${saved.subjectName}.`);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Unable to save recommended action.",
      );
    } finally {
      setSavingDeedActionKey(undefined);
    }
  };

  const attachEntryToSelectedDeedCase = async (entry: DeedRegistryReviewEntry) => {
    if (writing) return;
    cancelCaseRequest();
    if (!selectedDeedCaseId) {
      setError("Select or create an investigation case before attaching deed evidence.");
      return;
    }
    const note = window.prompt(`Optional note for row ${entry.sourceRowNumber}:`, "");
    if (note === null) return;
    const key = `${selectedDeedCaseId}:${entry.id}`;
    setSavingDeedCaseKey(key);
    setError(undefined);
    setMessage(undefined);

    try {
      const saved = await linkDeedInvestigationCaseEntry(selectedDeedCaseId, entry.id, note);
      setDeedCases((current) =>
        current.map((investigation) => (investigation.id === saved.id ? saved : investigation)),
      );
      setMessage(`Linked row ${entry.sourceRowNumber} to ${saved.caseNumber}.`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to link deed evidence to the selected case.",
      );
    } finally {
      setSavingDeedCaseKey(undefined);
    }
  };

  const openDeedReviewTab = () => {
    setActiveTab("deeds");
    if (deedRegistryReview.batches.length === 0 && !isLoadingDeedReview)
      void loadDeedRegistryReview();
    if (deedCases.length === 0 && !isLoadingDeedCases) void loadDeedCases();
  };
  return {
    deedRegistryReview,
    deedReviewFilters,
    setDeedReviewFilters,
    deedCases,
    deedCaseFilters,
    setDeedCaseFilters: (next: Parameters<typeof setDeedCaseFilters>[0]) => {
      cancelCaseRequest();
      setDeedCaseFilters(next);
    },
    selectedDeedCaseId,
    deedCaseForm,
    setDeedCaseForm: (next: Parameters<typeof setDeedCaseForm>[0]) => {
      cancelCaseRequest();
      setDeedCaseForm(next);
    },
    selectedDeedActionId,
    deedActionForm,
    setDeedActionForm: (next: Parameters<typeof setDeedActionForm>[0]) => {
      cancelCaseRequest();
      setDeedActionForm(next);
    },
    isLoadingDeedReview,
    isLoadingDeedCases,
    savingDeedCaseKey,
    savingDeedActionKey,
    selectedDeedBatch,
    removedOriginalDeedEntries,
    selectedDeedCase,
    deedResearchTerms,
    deedInvestigationOwners,
    deedInvestigationLots,
    deedInvestigationNoteCount,
    deedOnFileCount,
    deedRegisterOnFileCount,
    cancelDeedSearch: search.cancel,
    loadDeedRegistryReview,
    updateDeedReviewFilter,
    applyDeedReviewFilters,
    loadDeedCases,
    selectDeedCase,
    startNewDeedCase: () => selectDeedCase(),
    saveDeedCase,
    selectDeedAction,
    startNewDeedAction,
    saveDeedAction,
    attachEntryToSelectedDeedCase,
    openDeedReviewTab,
  };
}
