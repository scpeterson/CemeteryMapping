import type { AdminWorkflows } from "../useAdminWorkflows";
import { RecordsAdminTab } from "../RecordsAdminTab";
import { roleForCemetery } from "../../../lib/selectionPermissions";

export function RecordsWorkflow({ model }: { model: AdminWorkflows }) {
  const { currentUser } = model;
  const {
    cemeteryRecords,
    selectedCemeteryId,
    selectedSectionId,
    selectedLotId,
    savingRecordKey,
    selectedCemetery,
    sectionsForSelectedCemetery,
    selectedSection,
    lotsForSelectedSection,
    selectedLot,
    canEditSelectedCemetery,
    updateCemeteryRecord,
    updateSectionRecord,
    updateLotRecord,
    saveCemeteryRecord,
    saveSectionRecord,
    saveLotRecord,
    selectCemeteryById,
    selectSectionById,
    selectLotById,
  } = model.cemetery;
  return (
    <RecordsAdminTab
      cemeteryRecords={cemeteryRecords}
      selectedCemeteryId={selectedCemeteryId}
      selectedSectionId={selectedSectionId}
      selectedLotId={selectedLotId}
      selectedCemetery={selectedCemetery}
      selectedSection={selectedSection}
      selectedLot={selectedLot}
      sectionsForSelectedCemetery={sectionsForSelectedCemetery}
      lotsForSelectedSection={lotsForSelectedSection}
      canManageRules={["admin", "cemetery-admin"].includes(
        roleForCemetery(currentUser, selectedCemeteryId),
      )}
      canEditSelectedCemetery={canEditSelectedCemetery}
      savingRecordKey={savingRecordKey}
      selectCemeteryById={selectCemeteryById}
      selectSectionById={selectSectionById}
      selectLotById={selectLotById}
      updateCemeteryRecord={updateCemeteryRecord}
      updateSectionRecord={updateSectionRecord}
      updateLotRecord={updateLotRecord}
      saveCemeteryRecord={saveCemeteryRecord}
      saveSectionRecord={saveSectionRecord}
      saveLotRecord={saveLotRecord}
    />
  );
}
