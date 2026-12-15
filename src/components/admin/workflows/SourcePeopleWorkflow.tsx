import type { AdminWorkflows } from "../useAdminWorkflows";
import { lazy } from "react";
const SourcePeopleAdminTab = lazy(() =>
  import("../SourcePeopleAdminTab").then((module) => ({ default: module.SourcePeopleAdminTab })),
);

export function SourcePeopleWorkflow({ model }: { model: AdminWorkflows }) {
  const {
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
    goToNextUnresolvedSourcePersonRecord,
    startNewSourcePersonRecord,
    startSourcePersonRecordEdit,
    updateSourcePersonForm,
    saveSourcePersonRecord,
    softDeleteSourcePersonRecord,
  } = model.sourcePeople;
  return (
    <SourcePeopleAdminTab
      applySourcePersonFilters={applySourcePersonFilters}
      sourcePersonFilters={sourcePersonFilters}
      updateSourcePersonFilter={updateSourcePersonFilter}
      sourcePersonReview={sourcePersonReview}
      isLoadingSourcePersonRecords={isLoadingSourcePersonRecords}
      setSourcePersonFilters={setSourcePersonFilters}
      loadSourcePersonRecords={loadSourcePersonRecords}
      startNewSourcePersonRecord={startNewSourcePersonRecord}
      nextUnresolvedSourcePersonRecord={nextUnresolvedSourcePersonRecord}
      goToNextUnresolvedSourcePersonRecord={goToNextUnresolvedSourcePersonRecord}
      selectedSourcePersonRecordId={selectedSourcePersonRecordId}
      focusedSourcePersonRecordId={focusedSourcePersonRecordId}
      startSourcePersonRecordEdit={startSourcePersonRecordEdit}
      saveSourcePersonRecord={saveSourcePersonRecord}
      selectedSourcePersonRecord={selectedSourcePersonRecord}
      sourcePersonForm={sourcePersonForm}
      updateSourcePersonForm={updateSourcePersonForm}
      savingSourcePersonKey={savingSourcePersonKey}
      softDeleteSourcePersonRecord={softDeleteSourcePersonRecord}
    />
  );
}
