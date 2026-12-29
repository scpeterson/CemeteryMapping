import { lazyModule } from "../../../lazyModule";
import type { AdminWorkflows } from "../useAdminWorkflows";
const DeedsAdminTab = lazyModule(() =>
  import("../DeedsAdminTab").then((module) => ({ default: module.DeedsAdminTab })),
);

export function DeedsWorkflow({ model }: { model: AdminWorkflows }) {
  const {
    deedRegistryReview,
    deedReviewFilters,
    setDeedReviewFilters,
    deedCases,
    deedCaseFilters,
    setDeedCaseFilters,
    selectedDeedCaseId,
    deedCaseForm,
    setDeedCaseForm,
    selectedDeedActionId,
    deedActionForm,
    setDeedActionForm,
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
    cancelDeedSearch,
    loadDeedRegistryReview,
    updateDeedReviewFilter,
    applyDeedReviewFilters,
    loadDeedCases,
    selectDeedCase,
    startNewDeedCase,
    saveDeedCase,
    selectDeedAction,
    startNewDeedAction,
    saveDeedAction,
    attachEntryToSelectedDeedCase,
  } = model.deeds;
  return (
    <DeedsAdminTab
      deedCaseFilters={deedCaseFilters}
      setDeedCaseFilters={setDeedCaseFilters}
      isLoadingDeedCases={isLoadingDeedCases}
      loadDeedCases={loadDeedCases}
      startNewDeedCase={startNewDeedCase}
      deedCases={deedCases}
      selectedDeedCaseId={selectedDeedCaseId}
      selectDeedCase={selectDeedCase}
      deedCaseForm={deedCaseForm}
      setDeedCaseForm={setDeedCaseForm}
      selectedDeedCase={selectedDeedCase}
      savingDeedCaseKey={savingDeedCaseKey}
      saveDeedCase={(event) => void saveDeedCase(event)}
      startNewDeedAction={startNewDeedAction}
      selectedDeedActionId={selectedDeedActionId}
      selectDeedAction={selectDeedAction}
      deedActionForm={deedActionForm}
      setDeedActionForm={setDeedActionForm}
      savingDeedActionKey={savingDeedActionKey}
      saveDeedAction={(event) => void saveDeedAction(event)}
      deedReviewFilters={deedReviewFilters}
      updateDeedReviewFilter={updateDeedReviewFilter}
      deedRegistryReview={deedRegistryReview}
      applyDeedReviewFilters={applyDeedReviewFilters}
      isLoadingDeedReview={isLoadingDeedReview}
      setDeedReviewFilters={setDeedReviewFilters}
      loadDeedRegistryReview={loadDeedRegistryReview}
      selectedDeedBatch={selectedDeedBatch}
      deedResearchTerms={deedResearchTerms}
      deedInvestigationOwners={deedInvestigationOwners}
      deedInvestigationLots={deedInvestigationLots}
      deedOnFileCount={deedOnFileCount}
      deedRegisterOnFileCount={deedRegisterOnFileCount}
      deedInvestigationNoteCount={deedInvestigationNoteCount}
      cancelDeedSearch={cancelDeedSearch}
      attachEntryToSelectedDeedCase={attachEntryToSelectedDeedCase}
      removedOriginalDeedEntries={removedOriginalDeedEntries}
    />
  );
}
