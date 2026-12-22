import { lazyModule } from "../../../lazyModule";
import type { AdminWorkflows } from "../useAdminWorkflows";
const NorthHillsAdminTab = lazyModule(() =>
  import("../NorthHillsAdminTab").then((module) => ({ default: module.NorthHillsAdminTab })),
);

export function ReadingsWorkflow({ model }: { model: AdminWorkflows }) {
  const {
    northHillsOcrReview,
    northHillsReviewFilters,
    setNorthHillsReviewFilters,
    editingNorthHillsEntryId,
    focusedNorthHillsEntryId,
    northHillsEntryForm,
    selectedNorthHillsEntryIds,
    isLoadingNorthHillsReview,
    savingEvidenceKey,
    selectedNorthHillsBatch,
    selectedNorthHillsEntries,
    visibleNorthHillsEntryIds,
    nextUnresolvedNorthHillsEntry,
    loadNorthHillsOcrReview,
    updateNorthHillsReviewFilter,
    applyNorthHillsReviewFilters,
    toggleNorthHillsEntrySelection,
    toggleVisibleNorthHillsEntries,
    goToNextUnresolvedNorthHillsEntry,
    startNorthHillsEntryEdit,
    cancelNorthHillsEntryEdit,
    updateNorthHillsEntryForm,
    updateNorthHillsSourceFactForm,
    updateNorthHillsObservationForm,
    saveNorthHillsEntryEdit,
    reviewNorthHillsObservation,
    saveNorthHillsEvidence,
    unlinkNorthHillsEvidence,
    saveNorthHillsSourceFactReview,
    promoteNorthHillsDeathDate,
  } = model.readings;
  const { savingBulkKey, openBulkToolsTab, markSelectedNorthHillsReviewed } = model.bulk;
  const canEditNorthHillsEntries = model.access.canUseCemeteryAdminTools;
  const canUnlinkNorthHillsEvidence = model.access.canUseCemeteryAdminTools;
  return (
    <NorthHillsAdminTab
      applyNorthHillsReviewFilters={applyNorthHillsReviewFilters}
      northHillsReviewFilters={northHillsReviewFilters}
      updateNorthHillsReviewFilter={updateNorthHillsReviewFilter}
      northHillsOcrReview={northHillsOcrReview}
      isLoadingNorthHillsReview={isLoadingNorthHillsReview}
      setNorthHillsReviewFilters={setNorthHillsReviewFilters}
      loadNorthHillsOcrReview={loadNorthHillsOcrReview}
      selectedNorthHillsBatch={selectedNorthHillsBatch}
      nextUnresolvedNorthHillsEntry={nextUnresolvedNorthHillsEntry}
      goToNextUnresolvedNorthHillsEntry={goToNextUnresolvedNorthHillsEntry}
      canEditNorthHillsEntries={canEditNorthHillsEntries}
      visibleNorthHillsEntryIds={visibleNorthHillsEntryIds}
      selectedNorthHillsEntryIds={selectedNorthHillsEntryIds}
      toggleVisibleNorthHillsEntries={toggleVisibleNorthHillsEntries}
      selectedNorthHillsEntries={selectedNorthHillsEntries}
      markSelectedNorthHillsReviewed={markSelectedNorthHillsReviewed}
      savingBulkKey={savingBulkKey}
      openBulkToolsTab={openBulkToolsTab}
      focusedNorthHillsEntryId={focusedNorthHillsEntryId}
      toggleNorthHillsEntrySelection={toggleNorthHillsEntrySelection}
      startNorthHillsEntryEdit={startNorthHillsEntryEdit}
      savingEvidenceKey={savingEvidenceKey}
      editingNorthHillsEntryId={editingNorthHillsEntryId}
      northHillsEntryForm={northHillsEntryForm}
      saveNorthHillsEntryEdit={saveNorthHillsEntryEdit}
      reviewNorthHillsObservation={reviewNorthHillsObservation}
      updateNorthHillsEntryForm={updateNorthHillsEntryForm}
      updateNorthHillsSourceFactForm={updateNorthHillsSourceFactForm}
      updateNorthHillsObservationForm={updateNorthHillsObservationForm}
      cancelNorthHillsEntryEdit={cancelNorthHillsEntryEdit}
      saveNorthHillsSourceFactReview={saveNorthHillsSourceFactReview}
      promoteNorthHillsDeathDate={promoteNorthHillsDeathDate}
      saveNorthHillsEvidence={saveNorthHillsEvidence}
      canUnlinkNorthHillsEvidence={canUnlinkNorthHillsEvidence}
      unlinkNorthHillsEvidence={unlinkNorthHillsEvidence}
    />
  );
}
