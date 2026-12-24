import { lazyModule } from "./lazyModule";
import { EditingOptionsContext } from "./components/detail/editingOptionsContext";
import { ConfirmationProvider } from "./components/ui/ConfirmationProvider";
import { confirmDiscardChanges, useDraftNavigationGuard } from "./hooks/useDraftState";
import { Suspense, useMemo, useState } from "react";
import { ApplicationHeader } from "./components/ApplicationHeader";
import { appVersionMetadata } from "./config/environment";
import { useCemeterySearchResults } from "./hooks/useCemeterySearchResults";
import { useApplicationData } from "./hooks/useApplicationData";
import { useCemeteryScope } from "./hooks/useCemeteryScope";
import { roleForCemetery, selectionPermissions } from "./lib/selectionPermissions";
import { CemeteryMap } from "./components/CemeteryMap";
import { DetailPanel } from "./components/DetailPanel";
import { SearchPanel } from "./components/SearchPanel";
import { graveSelectionKey, lotSelectionKey } from "./lib/format";
import { useSelectedRecordDetails } from "./hooks/useSelectedRecordDetails";
import { createGraveSpace, createHeadstoneGravesiteRelationship } from "./api/cemeteryApi";
import { Modal } from "./components/ui/Modal";
import { useRecordMutations } from "./hooks/useRecordMutations";
import type {
  CemeterySearchMatch,
  CemeteryLot,
  GraveSpaceSummary,
  GraveStatus,
  HeadstoneSummary,
  SaveHeadstoneCreateInput,
} from "./types";

const CreateGraveSpaceForm = lazyModule(() => import("./components/CreateGraveSpaceForm"));
const SystemMaintenanceNotices = lazyModule(() =>
  import("./components/SystemMaintenanceNotices").then((module) => ({
    default: module.SystemMaintenanceNotices,
  })),
);
const UserProfilePanel = lazyModule(() =>
  import("./components/UserProfilePanel").then((module) => ({ default: module.UserProfilePanel })),
);
const AdminPanel = lazyModule(() =>
  import("./components/AdminPanel").then((module) => ({ default: module.AdminPanel })),
);
const ReportsPanel = lazyModule(() =>
  import("./components/ReportsPanel").then((module) => ({ default: module.ReportsPanel })),
);
const WhatsNewPanel = lazyModule(() => import("./components/WhatsNewPanel"));

const allStatuses: GraveStatus[] = [
  "available",
  "reserved",
  "occupied",
  "sold",
  "needs_review",
  "unknown",
];
type PickedMarkerPoint = {
  latitude: number;
  longitude: number;
  pickedAt: number;
};

function useGraveCemeteryRecords<T extends { cemeteryId: string }>(
  records: T[],
  cemeteryId: string | undefined,
) {
  return useMemo(
    () => (cemeteryId ? records.filter((record) => record.cemeteryId === cemeteryId) : []),
    [records, cemeteryId],
  );
}

export default function App() {
  useDraftNavigationGuard();
  const [mobileView, setMobileView] = useState<"search" | "map" | "details">("map");
  const [selectionVersion, setSelectionVersion] = useState(0);
  const [adminCemeteryScope, setAdminCemeteryScope] = useState("__default");
  const [query, setQuery] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<Set<GraveStatus>>(
    () => new Set(allStatuses),
  );
  const [selectedGrave, setSelectedGrave] = useState<GraveSpaceSummary | undefined>();
  const [selectedLot, setSelectedLot] = useState<CemeteryLot | undefined>();
  const [selectedHeadstone, setSelectedHeadstone] = useState<HeadstoneSummary | undefined>();
  const {
    refreshCemeteryData,
    refreshCurrentUser,
    data,
    setData,
    loadError,
    isLoading,
    currentUser,
    userError,
    headstoneLookups,
    lookupError,
    lookupLoading,
    retryLookups,
  } = useApplicationData(setSelectedGrave);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isReportsPanelOpen, setIsReportsPanelOpen] = useState(false);
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);
  const [isPickingMarkerPoint, setIsPickingMarkerPoint] = useState(false);
  const [pickedMarkerPoint, setPickedMarkerPoint] = useState<PickedMarkerPoint>();
  const [isCreatingGravesite, setIsCreatingGravesite] = useState(false);
  const [createGravesiteCemeteryId, setCreateGravesiteCemeteryId] = useState("");
  const [isPickingGravesiteMonument, setIsPickingGravesiteMonument] = useState(false);
  const [gravesiteMonumentChoice, setGravesiteMonumentChoice] = useState("");
  const {
    selectedGraveDetails,
    setSelectedGraveDetails,
    selectedHeadstoneDetails,
    setSelectedHeadstoneDetails,
    selectedGraveOwners,
    detailError,
    isDetailLoading,
    refreshDetails,
  } = useSelectedRecordDetails({ selectedGrave, selectedHeadstone });

  const { cemeteryScope, cemeteries, mapData, cemeteryScopeLabel } = useCemeteryScope(
    data,
    currentUser,
    adminCemeteryScope,
  );
  const { matches, searchResultIds, searchError, isSearching, hasMore, loadMore, retry } =
    useCemeterySearchResults(mapData, query, selectedStatuses, cemeteryScope);
  const isInitialMapFitReady = Boolean(currentUser) && cemeteryScope !== null && !isLoading;
  const initialMapFitCemeteryIds = cemeteryScope ? [cemeteryScope] : undefined;
  const selectedLotGraves = useMemo(() => {
    if (!selectedLot) return [];
    return data.graves.filter(
      (grave) =>
        grave.cemeteryId === selectedLot.cemeteryId &&
        grave.section === selectedLot.section &&
        grave.lot === selectedLot.id,
    );
  }, [data.graves, selectedLot]);
  const graveCemeteryId = selectedGrave?.cemeteryId;
  const selectedCemeteryGraves = useGraveCemeteryRecords(data.graves, graveCemeteryId);
  const selectedCemeteryLots = useGraveCemeteryRecords(data.lots, graveCemeteryId);
  const selectedCemeteryHeadstones = useGraveCemeteryRecords(data.headstones, graveCemeteryId);
  const selectedLotRestrictedAreas = useMemo(() => {
    if (!selectedLot) return [];
    return (data.lotRestrictedAreas ?? []).filter(
      (area) => area.cemeteryId === selectedLot.cemeteryId && area.lotId === selectedLot.id,
    );
  }, [data.lotRestrictedAreas, selectedLot]);
  const selectedHeadstoneGraves = useMemo(() => {
    if (!selectedHeadstone) return [];
    const associatedIds = selectedHeadstoneDetails?.associatedGravesiteIds?.length
      ? selectedHeadstoneDetails.associatedGravesiteIds
      : selectedHeadstone.gravesiteId
        ? [selectedHeadstone.gravesiteId]
        : [];
    const associatedIdSet = new Set(associatedIds);
    return data.graves.filter(
      (grave) => grave.cemeteryId === selectedHeadstone.cemeteryId && associatedIdSet.has(grave.id),
    );
  }, [data.graves, selectedHeadstone, selectedHeadstoneDetails]);
  const {
    canViewSelectedOwnership,
    canUpdateSelectedHeadstones,
    canUpdateSelectedGravesites,
    canManageSelectedGraveLot,
    canUpdateSelectedBurials,
  } = selectionPermissions(currentUser, selectedGrave?.cemeteryId, selectedHeadstone?.cemeteryId);

  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const changeCemeteryScope = (id: string) => {
    if (
      !currentUser ||
      (currentUser.role !== "admin" && !currentUser.assignedCemeteryIds.includes(id)) ||
      !confirmDiscardChanges()
    )
      return;
    setAdminCemeteryScope(id);
    setSelectedGrave(undefined);
    setSelectedLot(undefined);
    setSelectedHeadstone(undefined);
    setIsPickingMarkerPoint(false);
    setPickedMarkerPoint(undefined);
    setMobileView("map");
  };

  const toggleStatus = (status: GraveStatus) => {
    setSelectedStatuses((current) => {
      const next = new Set(current);
      if (next.has(status) && next.size > 1) next.delete(status);
      else next.add(status);
      return next;
    });
  };

  const selectMatch = (match: CemeterySearchMatch) => {
    setMobileView("details");
    setSelectionVersion((version) => version + 1);
    setSelectedHeadstone(undefined);
    if ("headstone" in match) {
      setSelectedGrave(undefined);
      setSelectedLot(undefined);
      setSelectedHeadstone(match.headstone);
      return;
    }
    if ("lot" in match) {
      setSelectedGrave(undefined);
      setSelectedLot(match.lot);
      return;
    }
    setSelectedLot(undefined);
    setSelectedGrave(match.grave);
  };

  const selectGrave = (grave: GraveSpaceSummary) => {
    if (!confirmDiscardChanges()) return;
    setMobileView("details");
    setSelectionVersion((version) => version + 1);
    setSelectedHeadstone(undefined);
    setSelectedLot(undefined);
    setSelectedGrave(grave);
  };

  const selectLot = (lot: CemeteryLot) => {
    if (!confirmDiscardChanges()) return;
    setMobileView("details");
    setSelectedHeadstone(undefined);
    setSelectedGrave(undefined);
    setSelectedLot(lot);
  };

  function closeGravesiteForm() {
    setIsCreatingGravesite(false);
    setIsPickingGravesiteMonument(false);
    setPickedMarkerPoint(undefined);
  }

  function changeGravesiteCemetery(id: string, monument = "") {
    setCreateGravesiteCemeteryId(id);
    setGravesiteMonumentChoice(monument);
    setPickedMarkerPoint(undefined);
  }

  const selectHeadstone = (headstone: HeadstoneSummary) => {
    if (isCreatingGravesite && isPickingGravesiteMonument) {
      changeGravesiteCemetery(headstone.cemeteryId, headstone.id);
      setIsPickingGravesiteMonument(false);
      setMobileView("details");
      return true;
    }
    if (!confirmDiscardChanges()) return false;
    setMobileView("details");
    setSelectionVersion((version) => version + 1);
    setSelectedHeadstone(headstone);
    setSelectedLot(undefined);
    setSelectedGrave(undefined);
    return true;
  };

  const {
    saveHeadstone,
    createHeadstoneForGrave,
    saveHeadstoneRelationship,
    updateSavedHeadstoneRelationship,
    deleteSavedHeadstoneRelationship,
    saveHeadstoneGravesiteRelationship,
    updateSavedHeadstoneGravesiteRelationship,
    deleteSavedHeadstoneGravesiteRelationship,
    saveGraveSpace,
    saveBurial,
    addBurial,
    saveGraveFeature,
    updateSavedGraveFeature,
    deleteSavedGraveFeature,
    saveMaintenanceRecord,
    updateSavedMaintenanceRecord,
    saveMonumentPhoto,
    deletePhoto,
    movePhoto,
    saveOwnershipEvent,
    saveOwner,
    removeOwnershipConnection,
    saveGraveLot,
  } = useRecordMutations({
    selectedGrave,
    selectedHeadstone,
    setSelectedGrave,
    setData,
    setSelectedGraveDetails,
    setSelectedHeadstoneDetails,
    refreshDetails,
    refreshCemeteryData,
  });
  const startMarkerPointPick = () => {
    setMobileView("map");
    setPickedMarkerPoint(undefined);
    setIsPickingMarkerPoint(true);
  };

  const cancelMarkerPointPick = () => {
    setIsPickingMarkerPoint(false);
    setPickedMarkerPoint(undefined);
  };

  const pickMarkerPoint = (point: { latitude: number; longitude: number }) => {
    setMobileView("details");
    setPickedMarkerPoint({ ...point, pickedAt: Date.now() });
    setIsPickingMarkerPoint(false);
  };

  return (
    <ConfirmationProvider>
      <div className="application-workspace">
        {currentUser ? (
          <Suspense fallback={null}>
            <SystemMaintenanceNotices />
          </Suspense>
        ) : null}
        <ApplicationHeader
          cemeteryScopeLabel={cemeteryScopeLabel}
          cemeteries={cemeteries}
          cemeteryScope={cemeteryScope ?? ""}
          onCemeteryScopeChange={changeCemeteryScope}
          currentUser={currentUser}
          onOpenProfile={() => setIsProfileOpen(true)}
          onOpenWhatsNew={() => setIsWhatsNewOpen(true)}
          onOpenReports={() => setIsReportsPanelOpen(true)}
          onOpenAdmin={() => setIsAdminPanelOpen(true)}
          onOpenCreateGravesite={() => {
            const isSystemAdmin = currentUser?.role === "admin";
            changeGravesiteCemetery(isSystemAdmin ? "" : (cemeteryScope ?? ""));
            setIsPickingGravesiteMonument(false);
            setIsCreatingGravesite(true);
            setMobileView("details");
          }}
        />
        <main className="app-shell" data-mobile-view={mobileView}>
          <nav className="mobile-workspace-nav" aria-label="Workspace views">
            {(["search", "map", "details"] as const).map((view) => (
              <button
                key={view}
                type="button"
                aria-pressed={mobileView === view}
                onClick={() => setMobileView(view)}
              >
                {view === "search" ? "Search" : view === "map" ? "Map" : "Details"}
              </button>
            ))}
          </nav>
          <SearchPanel
            hasMore={hasMore}
            onLoadMore={loadMore}
            scopeKey={cemeteryScope ?? "unassigned"}
            isSearching={isSearching}
            error={searchError}
            onRetry={retry}
            query={query}
            onQueryChange={setQuery}
            selectedStatuses={selectedStatuses}
            onToggleStatus={toggleStatus}
            onResetStatuses={() => setSelectedStatuses(new Set(allStatuses))}
            onOnlyStatus={(status) => setSelectedStatuses(new Set([status]))}
            matches={matches}
            canViewOwnership={currentUser?.permissions.canViewOwnership ?? false}
            selectedGraveKey={selectedGrave ? graveSelectionKey(selectedGrave) : undefined}
            selectedHeadstoneId={selectedHeadstone?.id}
            selectedLotKey={selectedLot ? lotSelectionKey(selectedLot) : undefined}
            onSelectMatch={selectMatch}
          />
          <section
            className={`map-region ${isLoading || loadError || userError ? "has-data-status" : ""}`}
          >
            {isLoading || loadError || userError ? (
              <div
                className={`data-status ${loadError || userError ? "is-error" : ""}`}
                role={loadError || userError ? "alert" : "status"}
              >
                {isLoading && !loadError ? <p>Loading cemetery records...</p> : null}
                {loadError ? (
                  <p>
                    <strong>Cemetery data API:</strong> {loadError}
                  </p>
                ) : null}
                {userError ? (
                  <p>
                    <strong>Current user API:</strong> {userError}
                  </p>
                ) : null}
              </div>
            ) : null}
            <CemeteryMap
              data={mapData}
              selectedGrave={selectedGrave}
              selectedLot={selectedLot}
              selectedHeadstone={selectedHeadstone}
              selectedStatuses={selectedStatuses}
              searchResultIds={searchResultIds}
              initialFitCemeteryIds={initialMapFitCemeteryIds}
              cemeteryScope={cemeteryScope ?? ""}
              isInitialFitReady={isInitialMapFitReady}
              isPickingMarkerPoint={isPickingMarkerPoint}
              isPickingGravesiteMonument={isPickingGravesiteMonument}
              onSelectGrave={selectGrave}
              onSelectLot={selectLot}
              onSelectHeadstone={selectHeadstone}
              onPickMarkerPoint={pickMarkerPoint}
            />
          </section>
          <EditingOptionsContext.Provider
            value={{ loading: lookupLoading, error: lookupError, retry: retryLookups }}
          >
            <DetailPanel
              selectionVersion={selectionVersion}
              onSelectHeadstone={selectHeadstone}
              owners={selectedGraveOwners}
              summary={selectedGrave}
              lot={selectedLot}
              lotGraves={selectedLotGraves}
              cemeteryGraves={selectedCemeteryGraves}
              cemeteryLots={selectedCemeteryLots}
              cemeteryHeadstones={selectedCemeteryHeadstones}
              lotRestrictedAreas={selectedLotRestrictedAreas}
              grave={selectedGraveDetails}
              standaloneHeadstoneSummary={selectedHeadstone}
              standaloneHeadstone={selectedHeadstoneDetails}
              markerGraves={selectedHeadstoneGraves}
              canViewOwnership={canViewSelectedOwnership}
              canUpdateGravesites={canUpdateSelectedGravesites}
              canManageLotAssignment={canManageSelectedGraveLot}
              canUpdateBurials={canUpdateSelectedBurials}
              canUpdateHeadstones={canUpdateSelectedHeadstones}
              canEditInspections={
                canUpdateSelectedHeadstones &&
                ["admin", "cemetery-admin"].includes(
                  roleForCemetery(currentUser, selectedHeadstone?.cemeteryId),
                )
              }
              headstoneLookups={headstoneLookups}
              pickedMarkerPoint={pickedMarkerPoint}
              isPickingMarkerPoint={isPickingMarkerPoint}
              onSaveGraveSpace={saveGraveSpace}
              onSaveBurial={saveBurial}
              onCreateBurial={addBurial}
              onSaveHeadstone={saveHeadstone}
              onCreateHeadstone={createHeadstoneForGrave}
              onSaveHeadstoneRelationship={saveHeadstoneRelationship}
              onUpdateHeadstoneRelationship={updateSavedHeadstoneRelationship}
              onDeleteHeadstoneRelationship={deleteSavedHeadstoneRelationship}
              onSaveHeadstoneGravesiteRelationship={saveHeadstoneGravesiteRelationship}
              onUpdateHeadstoneGravesiteRelationship={updateSavedHeadstoneGravesiteRelationship}
              onDeleteHeadstoneGravesiteRelationship={deleteSavedHeadstoneGravesiteRelationship}
              onSaveGraveFeature={saveGraveFeature}
              onUpdateGraveFeature={updateSavedGraveFeature}
              onDeleteGraveFeature={deleteSavedGraveFeature}
              onSaveMaintenanceRecord={saveMaintenanceRecord}
              onUpdateMaintenanceRecord={updateSavedMaintenanceRecord}
              onSaveOwnershipEvent={saveOwnershipEvent}
              onUpdateOwner={saveOwner}
              onRemoveOwnershipConnection={removeOwnershipConnection}
              onUpdateGraveLot={saveGraveLot}
              onSelectLotGrave={selectGrave}
              onSelectMarkerGrave={selectGrave}
              onUploadPhoto={saveMonumentPhoto}
              onDeletePhoto={deletePhoto}
              onMovePhoto={movePhoto}
              onStartMarkerPointPick={startMarkerPointPick}
              onCancelMarkerPointPick={cancelMarkerPointPick}
              canDeleteGraveFeatures={["admin", "cemetery-admin"].includes(
                roleForCemetery(
                  currentUser,
                  selectedGrave?.cemeteryId ?? selectedHeadstone?.cemeteryId,
                ),
              )}
              canDeletePhotos={["admin", "cemetery-admin"].includes(
                roleForCemetery(
                  currentUser,
                  selectedHeadstone?.cemeteryId ?? selectedGrave?.cemeteryId,
                ),
              )}
              canReorderPhotos={canUpdateSelectedHeadstones}
              isLoading={isDetailLoading}
              error={detailError}
              onRetry={refreshDetails}
            />
          </EditingOptionsContext.Provider>
        </main>
        <Suspense
          fallback={
            <Modal label="Loading gravesite form" onClose={closeGravesiteForm}>
              <p role="status">Loading gravesite form…</p>
              <button type="button" onClick={closeGravesiteForm}>
                Cancel
              </button>
            </Modal>
          }
        >
          {isCreatingGravesite &&
          (currentUser?.role === "admin" || currentUser?.role === "cemetery-admin") ? (
            <CreateGraveSpaceForm
              cemeteryId={createGravesiteCemeteryId}
              cemeteries={cemeteries}
              headstones={data.headstones}
              graves={data.graves}
              monumentChoice={gravesiteMonumentChoice}
              onMonumentChange={(choice) => {
                setGravesiteMonumentChoice(choice);
                if (choice && choice !== "__new__") setPickedMarkerPoint(undefined);
              }}
              isPickingMonument={isPickingGravesiteMonument}
              isPickingPoint={isPickingMarkerPoint}
              canChooseCemetery={currentUser.role === "admin"}
              onCemeteryChange={changeGravesiteCemetery}
              onPickMonument={() => {
                setIsPickingGravesiteMonument(true);
                setMobileView("map");
              }}
              point={pickedMarkerPoint}
              onPickPoint={() => {
                setMobileView("map");
                setIsPickingMarkerPoint(true);
              }}
              onCancel={closeGravesiteForm}
              onSave={createGraveSpace}
              onSaved={async (grave, monumentChoice, coordinates) => {
                setData((current) => ({ ...current, graves: [...current.graves, grave] }));
                if (monumentChoice && monumentChoice !== "__new__") {
                  await createHeadstoneGravesiteRelationship(monumentChoice, {
                    gravesiteId: grave.uuid ?? grave.id,
                    relationshipType: "primary",
                    notes: "Associated during gravesite creation.",
                  });
                }
                if (monumentChoice === "__new__") {
                  const option = (code: string, values: { code: string; id: string }[]) =>
                    values.find((value) => value.code === code)?.id ?? values[0]?.id ?? "";
                  const createdMonument: SaveHeadstoneCreateInput = {
                    headstoneId: "",
                    graveSpaceId: grave.id,
                    relationshipType: "primary",
                    relationshipNotes: "Created during gravesite creation.",
                    markerTypeId: option("upright", headstoneLookups.markerTypes),
                    markerScopeId: option("unknown", headstoneLookups.markerScopes),
                    materialId: option("unknown", headstoneLookups.materials),
                    conditionId: option("unknown", headstoneLookups.conditions),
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
                    nhgInclusion: "not_checked",
                    provenanceVerificationSource: "manual_review",
                    provenanceVerifiedAt: "",
                    applyNhgInclusionToBurials: false,
                    latitude: coordinates.latitude.toString(),
                    longitude: coordinates.longitude.toString(),
                    reason: "Create monument with gravesite",
                  };
                  await createHeadstoneForGrave(grave, createdMonument);
                }
                setSelectedGrave(grave);
                setIsCreatingGravesite(false);
                setPickedMarkerPoint(undefined);
              }}
            />
          ) : null}
        </Suspense>
        <Suspense fallback={null}>
          {isWhatsNewOpen ? (
            <WhatsNewPanel
              version={appVersionMetadata.version}
              onClose={() => setIsWhatsNewOpen(false)}
            />
          ) : null}
          {isReportsPanelOpen && currentUser ? (
            <ReportsPanel
              currentUser={currentUser}
              data={data}
              onOpenMonument={(monument) => {
                if (selectHeadstone(monument)) setIsReportsPanelOpen(false);
              }}
              onClose={() => setIsReportsPanelOpen(false)}
            />
          ) : null}
          {isProfileOpen && currentUser ? (
            <UserProfilePanel
              user={currentUser}
              cemeteries={cemeteries}
              onClose={() => setIsProfileOpen(false)}
              onSaved={refreshCurrentUser}
            />
          ) : null}
          {isAdminPanelOpen && currentUser ? (
            <AdminPanel
              currentUser={currentUser}
              onLookupsChanged={retryLookups}
              onClose={() => {
                setIsAdminPanelOpen(false);
                refreshCemeteryData();
                refreshDetails();
              }}
            />
          ) : null}
        </Suspense>
      </div>
    </ConfirmationProvider>
  );
}
