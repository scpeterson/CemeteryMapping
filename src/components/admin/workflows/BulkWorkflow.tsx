import { lazyModule } from "../../../lazyModule";
import type { AdminWorkflows } from "../useAdminWorkflows";
const BulkAdminTab = lazyModule(() =>
  import("../BulkAdminTab").then((module) => ({ default: module.BulkAdminTab })),
);

export function BulkWorkflow({ model }: { model: AdminWorkflows }) {
  const { cemeteryRecords } = model.cemetery;
  const { selectedNorthHillsEntries, openNorthHillsReviewTab } = model.readings;
  const {
    headstoneLookups,
    savingBulkKey,
    bulkMarkerIdentifiers,
    setBulkMarkerIdentifiers,
    bulkMarkerTypeId,
    setBulkMarkerTypeId,
    bulkMarkerMaterialId,
    setBulkMarkerMaterialId,
    bulkMarkerConditionId,
    setBulkMarkerConditionId,
    bulkGravesiteIdentifiers,
    setBulkGravesiteIdentifiers,
    bulkLotId,
    setBulkLotId,
    bulkNorthHillsNote,
    setBulkNorthHillsNote,
    bulkReason,
    setBulkReason,
    saveBulkHeadstoneUpdate,
    saveBulkGravesiteLotAssignment,
    markSelectedNorthHillsReviewed,
    addNoteToSelectedNorthHillsEntries,
  } = model.bulk;
  return (
    <BulkAdminTab
      reason={bulkReason}
      setReason={setBulkReason}
      markerIdentifiers={bulkMarkerIdentifiers}
      setMarkerIdentifiers={setBulkMarkerIdentifiers}
      markerTypeId={bulkMarkerTypeId}
      setMarkerTypeId={setBulkMarkerTypeId}
      markerMaterialId={bulkMarkerMaterialId}
      setMarkerMaterialId={setBulkMarkerMaterialId}
      markerConditionId={bulkMarkerConditionId}
      setMarkerConditionId={setBulkMarkerConditionId}
      gravesiteIdentifiers={bulkGravesiteIdentifiers}
      setGravesiteIdentifiers={setBulkGravesiteIdentifiers}
      lotId={bulkLotId}
      setLotId={setBulkLotId}
      northHillsNote={bulkNorthHillsNote}
      setNorthHillsNote={setBulkNorthHillsNote}
      selectedNorthHillsCount={selectedNorthHillsEntries.length}
      savingKey={savingBulkKey}
      lookups={headstoneLookups}
      cemeteryRecords={cemeteryRecords}
      onSaveMarkers={(event) => void saveBulkHeadstoneUpdate(event)}
      onAssignLot={(event) => void saveBulkGravesiteLotAssignment(event)}
      onMarkReadingsReviewed={() => void markSelectedNorthHillsReviewed()}
      onAddReadingNote={() => void addNoteToSelectedNorthHillsEntries()}
      onOpenReadings={openNorthHillsReviewTab}
    />
  );
}
