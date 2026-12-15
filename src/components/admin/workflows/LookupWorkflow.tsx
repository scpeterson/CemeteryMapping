import type { AdminWorkflows } from "../useAdminWorkflows";
import { LookupAdminTab } from "../LookupAdminTab";

export function LookupWorkflow({ model }: { model: AdminWorkflows }) {
  const {
    lookupRecords,
    selectedLookupTable,
    setSelectedLookupTable,
    showInactiveLookups,
    setShowInactiveLookups,
    newLookupRecord,
    setNewLookupRecord,
    isLoadingLookups,
    savingLookupKey,
    selectedLookupDefinition,
    selectedLookupRows,
    loadLookupRecords,
    updateLocalLookupRecord,
    saveLookupRecord,
    viewLookupAudit,
    addLookupRecord,
  } = model.lookups;
  return (
    <LookupAdminTab
      selectedLookupTable={selectedLookupTable}
      setSelectedLookupTable={setSelectedLookupTable}
      lookupRecords={lookupRecords}
      loadLookupRecords={loadLookupRecords}
      isLoadingLookups={isLoadingLookups}
      showInactiveLookups={showInactiveLookups}
      setShowInactiveLookups={setShowInactiveLookups}
      selectedLookupDefinition={selectedLookupDefinition}
      selectedLookupRows={selectedLookupRows}
      savingLookupKey={savingLookupKey}
      updateLocalLookupRecord={updateLocalLookupRecord}
      viewLookupAudit={viewLookupAudit}
      saveLookupRecord={saveLookupRecord}
      newLookupRecord={newLookupRecord}
      setNewLookupRecord={setNewLookupRecord}
      addLookupRecord={addLookupRecord}
    />
  );
}
