import { lazyModule } from "../../lazyModule";
import { DetailTabs } from "./DetailTabs";
import { GraveOverview } from "./FeatureOverview";
import { FileText, Flag, History, Landmark, MapPinned, Plus, UserRound } from "lucide-react";
import { Suspense, useMemo, useState } from "react";
import { formatDate, formatGraveLabel } from "../../lib/format";
import type {
  Burial,
  CreateBurialInput,
  CemeteryLot,
  GraveFeature,
  GraveSpace,
  GraveSpaceSummary,
  Headstone,
  HeadstoneLookups,
  HeadstoneSummary,
  MaintenanceRecord,
  MediaAsset,
  NorthHillsLinkedEvidence,
  Owner,
  SaveBurialInput,
  SaveGraveFeatureInput,
  SaveGraveSpaceInput,
  SaveHeadstoneCreateInput,
  SaveHeadstoneInput,
  SaveMaintenanceRecordInput,
  SaveOwnershipEventInput,
  UpdateOwnerInput,
} from "../../types";
import { CreateBurialForm } from "./CreateBurialForm";
import { GraveGeometryMetadata } from "./DetailGeometry";
import { inferredLotForGrave } from "./lotInference";
import { GraveFeatureForm, GraveFeatureList } from "./GraveFeatureRecords";
import { GraveSpaceRecord } from "./GraveSpaceRecord";
import { HeadstoneRecord } from "./HeadstoneRecord";
import { MaintenanceRecordForm, MaintenanceRecordList } from "./MaintenanceRecords";
import { NorthHillsEvidenceList } from "./NorthHillsEvidenceList";
import { EditOwnershipRecord, OwnerRecord, OwnershipEventForm } from "./OwnershipRecords";
import { PickedMarkerPoint } from "./detailTypes";

const ownerName = (ownersById: Map<string, Owner>, ownerId: string) =>
  ownersById.get(ownerId)?.displayName ?? "Unknown owner";

const GraveExceptions = lazyModule(() => import("./GraveExceptions"));
const CreateHeadstoneForm = lazyModule(() =>
  import("./CreateHeadstoneForm").then((module) => ({ default: module.CreateHeadstoneForm })),
);
const BurialRecord = lazyModule(() =>
  import("./BurialRecord").then((module) => ({ default: module.BurialRecord })),
);

export function GraveDetailPanel({
  onSelectHeadstone,
  ownersById,
  summary,
  grave,
  cemeteryGraves,
  cemeteryLots,
  cemeteryHeadstones,
  headstones,
  northHillsEvidence,
  canViewOwnership,
  canUpdateGravesites,
  canManageLotAssignment,
  canUpdateBurials,
  canUpdateHeadstones,
  canEditInspections,
  headstoneLookups,
  pickedMarkerPoint,
  isPickingMarkerPoint,
  onSaveGraveSpace,
  onSaveBurial,
  onCreateBurial,
  onSaveHeadstone,
  onCreateHeadstone,
  onSaveGraveFeature,
  onUpdateGraveFeature,
  onDeleteGraveFeature,
  onSaveMaintenanceRecord,
  onUpdateMaintenanceRecord,
  onSaveOwnershipEvent,
  onUpdateOwner,
  onRemoveOwnershipConnection,
  onUpdateGraveLot,
  onUploadPhoto,
  onDeletePhoto,
  onMovePhoto,
  onStartMarkerPointPick,
  onCancelMarkerPointPick,
  canDeleteGraveFeatures,
  canDeletePhotos,
  canReorderPhotos,
  isLoading,
  error,
  onRetry,
}: {
  onSelectHeadstone: (marker: HeadstoneSummary) => void;
  ownersById: Map<string, Owner>;
  summary: GraveSpaceSummary;
  grave?: GraveSpace;
  cemeteryGraves: GraveSpaceSummary[];
  cemeteryLots: CemeteryLot[];
  cemeteryHeadstones: HeadstoneSummary[];
  headstones: Headstone[];
  northHillsEvidence: NorthHillsLinkedEvidence[];
  canViewOwnership: boolean;
  canUpdateGravesites: boolean;
  canManageLotAssignment: boolean;
  canUpdateBurials: boolean;
  canUpdateHeadstones: boolean;
  canEditInspections: boolean;
  headstoneLookups: HeadstoneLookups;
  pickedMarkerPoint?: PickedMarkerPoint;
  isPickingMarkerPoint: boolean;
  onSaveGraveSpace: (graveSpace: SaveGraveSpaceInput) => Promise<GraveSpace>;
  onSaveBurial: (id: string, burial: SaveBurialInput) => Promise<Burial>;
  onCreateBurial: (input: CreateBurialInput) => Promise<Burial>;
  onSaveHeadstone: (id: string, headstone: SaveHeadstoneInput) => Promise<Headstone>;
  onCreateHeadstone: (grave: GraveSpace, headstone: SaveHeadstoneCreateInput) => Promise<Headstone>;
  onSaveGraveFeature: (feature: SaveGraveFeatureInput) => Promise<GraveFeature>;
  onUpdateGraveFeature: (id: string, feature: SaveGraveFeatureInput) => Promise<GraveFeature>;
  onDeleteGraveFeature: (id: string, reason?: string) => Promise<void>;
  onSaveMaintenanceRecord: (record: SaveMaintenanceRecordInput) => Promise<MaintenanceRecord>;
  onUpdateMaintenanceRecord: (
    id: string,
    record: SaveMaintenanceRecordInput,
  ) => Promise<MaintenanceRecord>;
  onSaveOwnershipEvent: (event: SaveOwnershipEventInput) => Promise<void>;
  onUpdateOwner: (partyId: string, eventId: string, owner: UpdateOwnerInput) => Promise<void>;
  onRemoveOwnershipConnection: (rightId: string) => Promise<void>;
  onUpdateGraveLot: (lotId: string, lotUuid?: string) => Promise<void>;
  onUploadPhoto: (input: {
    file: File;
    headstoneId?: string;
    notes?: string;
    capturedAt?: string;
    inspectionId?: string;
    maintenanceRecordId?: string;
    faceId?: string;
    phase?: "unspecified" | "before" | "during" | "after";
  }) => Promise<void>;
  onDeletePhoto: (assetId: string, reason?: string) => Promise<void>;
  onMovePhoto: (
    asset: MediaAsset,
    direction: "earlier" | "later" | "primary" | "automatic",
  ) => Promise<void>;
  onStartMarkerPointPick: () => void;
  onCancelMarkerPointPick: () => void;
  canDeleteGraveFeatures: boolean;
  canDeletePhotos: boolean;
  canReorderPhotos: boolean;
  isLoading: boolean;
  error?: string;
  onRetry?: (options?: { preserveCurrent?: boolean }) => void;
}) {
  const title = formatGraveLabel(summary);
  const [addingBurial, setAddingBurial] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "people" | "monuments" | "records" | "sources" | "location"
  >("overview");

  const inferredLot = useMemo(
    () =>
      activeTab === "location" && grave
        ? inferredLotForGrave(grave, cemeteryLots, cemeteryHeadstones)
        : undefined,
    [activeTab, grave, cemeteryLots, cemeteryHeadstones],
  );
  const detailTabs: {
    id: "overview" | "people" | "monuments" | "records" | "sources" | "location";
    label: string;
    description: string;
    count?: number;
  }[] = grave
    ? [
        { id: "overview", label: "Overview", description: "Overview" },
        {
          id: "people",
          label: "People",
          description: "People and ownership",
          count: grave.burials.length + (canViewOwnership ? grave.currentOwnerIds.length : 0),
        },
        {
          id: "monuments",
          label: "Monuments",
          description: "Monuments and photos",
          count: headstones.length + (grave.features?.length ?? 0),
        },
        {
          id: "records",
          label: "Maintenance",
          description: "Maintenance records",
          count: grave.maintenanceRecords?.length ?? 0,
        },
        {
          id: "sources",
          label: "Sources / Evidence",
          description: "Sources / Evidence",
          count: northHillsEvidence.length,
        },
        { id: "location", label: "Location", description: "Location and geometry" },
      ]
    : [];

  return (
    <aside className="detail-panel">
      <div className="grave-title-row">
        <div>
          <p className="eyebrow">Grave site</p>
          <h2>{title}</h2>
          <p className="grave-record-id">Record ID: {summary.id}</p>
          <p className="grave-cemetery">{summary.cemeteryName}</p>
        </div>
      </div>

      {isLoading && !grave ? (
        <div className="detail-message" role="status">
          Loading grave details...
        </div>
      ) : null}

      {error ? (
        <div className="detail-message is-error" role="alert">
          <p>Unable to load grave details: {error}</p>
          {onRetry ? (
            <button type="button" onClick={() => onRetry()}>
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      {!grave || error ? null : (
        <>
          <DetailTabs
            prefix="grave-detail"
            label="Gravesite details"
            tabs={detailTabs}
            active={activeTab}
            onSelect={setActiveTab}
          />

          <div
            role="tabpanel"
            id={`grave-detail-panel-${activeTab}`}
            aria-labelledby={`grave-detail-tab-${activeTab}`}
            className="detail-tab-panel"
          >
            {activeTab === "overview" ? (
              <>
                <GraveOverview
                  grave={grave}
                  headstones={headstones}
                  owners={grave.currentOwnerIds.flatMap((id) =>
                    ownersById.get(id) ? [ownersById.get(id)!] : [],
                  )}
                  canViewOwnership={canViewOwnership}
                  markerSummaries={cemeteryHeadstones}
                  onSelectMarker={onSelectHeadstone}
                  onShowPeople={() => {
                    setActiveTab("people");
                    document.getElementById("grave-detail-tab-people")?.focus();
                  }}
                  onShowMonuments={() => {
                    setActiveTab("monuments");
                    document.getElementById("grave-detail-tab-monuments")?.focus();
                  }}
                />
                {grave.uuid && (grave.approvedExceptions || canViewOwnership) && (
                  <Suspense fallback={null}>
                    <GraveExceptions
                      key={grave.uuid}
                      grave={grave}
                      canViewOwnership={canViewOwnership}
                      onSaved={() => onRetry?.({ preserveCurrent: true })}
                      onShowApprovals={() => {
                        setActiveTab("people");
                        document.getElementById("grave-detail-tab-people")?.focus();
                      }}
                    />
                  </Suspense>
                )}
              </>
            ) : null}

            {activeTab === "people" ? (
              <>
                {canViewOwnership ? (
                  <section className="detail-section">
                    <div className="section-title">
                      <Landmark size={17} aria-hidden="true" />
                      <h3>Current Owner</h3>
                    </div>
                    <div className="owner-list">
                      {grave.currentOwnerIds.length ? (
                        grave.currentOwnerIds.map((id, index) => {
                          const owner = ownersById.get(id);
                          const isFirstOwnerForRight = owner?.ownershipEventRightId
                            ? grave.currentOwnerIds.findIndex(
                                (candidateId) =>
                                  ownersById.get(candidateId)?.ownershipEventRightId ===
                                  owner.ownershipEventRightId,
                              ) === index
                            : false;
                          return owner ? (
                            <OwnerRecord
                              key={id}
                              owner={owner}
                              hasDeedDocument={grave.hasDeedDocument}
                              canUpdate={canUpdateGravesites}
                              canRemove={canManageLotAssignment && isFirstOwnerForRight}
                              onSave={onUpdateOwner}
                              onRemove={onRemoveOwnershipConnection}
                            />
                          ) : null;
                        })
                      ) : (
                        <p className="muted">No current ownership is recorded.</p>
                      )}
                    </div>
                    {canManageLotAssignment
                      ? [
                          ...new Set(
                            grave.currentOwnerIds.flatMap((id) => {
                              const eventId = ownersById.get(id)?.ownershipEventId;
                              return eventId ? [eventId] : [];
                            }),
                          ),
                        ].map((eventId) => (
                          <EditOwnershipRecord
                            key={`${grave.id}:${eventId}`}
                            eventId={eventId}
                            grave={grave}
                            cemeteryGraves={cemeteryGraves}
                            onSave={onSaveOwnershipEvent}
                          />
                        ))
                      : null}
                    {canUpdateGravesites ? (
                      <OwnershipEventForm
                        grave={grave}
                        cemeteryGraves={cemeteryGraves}
                        onSave={onSaveOwnershipEvent}
                      />
                    ) : null}
                  </section>
                ) : null}

                {grave.uuid && (canViewOwnership || grave.canManageExceptions) && (
                  <Suspense fallback={null}>
                    <GraveExceptions
                      key={grave.uuid}
                      grave={grave}
                      canViewOwnership={canViewOwnership}
                      onSaved={() => onRetry?.({ preserveCurrent: true })}
                    />
                  </Suspense>
                )}

                <section className="detail-section">
                  <div className="section-title burial-section-title">
                    <UserRound size={17} aria-hidden="true" />
                    <h3>Burials</h3>
                    {canUpdateBurials && !addingBurial && (
                      <button
                        type="button"
                        className="icon-text-button"
                        onClick={() => setAddingBurial(true)}
                      >
                        <Plus size={15} aria-hidden="true" />
                        Add burial
                      </button>
                    )}
                    <span className="burial-gravesite-id">
                      Gravesite {title} · Record ID {summary.id}
                    </span>
                  </div>
                  {canUpdateBurials && addingBurial && (
                    <CreateBurialForm
                      key={grave.uuid ?? grave.id}
                      grave={grave}
                      lookups={headstoneLookups}
                      onCreate={onCreateBurial}
                      onClose={() => setAddingBurial(false)}
                    />
                  )}
                  {grave.burials.length ? (
                    <div className="burial-list">
                      <Suspense fallback={<p role="status">Loading burial records…</p>}>
                        {grave.burials.map((burial) => (
                          <BurialRecord
                            key={burial.id}
                            burial={burial}
                            canUpdate={canUpdateBurials}
                            lookups={headstoneLookups}
                            onSave={onSaveBurial}
                          />
                        ))}
                      </Suspense>
                    </div>
                  ) : (
                    <p className="muted">No burials are recorded for this grave site.</p>
                  )}
                </section>

                {canViewOwnership ? (
                  <section className="detail-section">
                    <div className="section-title">
                      <History size={17} aria-hidden="true" />
                      <h3>Ownership Timeline</h3>
                    </div>
                    <ol className="timeline">
                      {[...grave.ownershipHistory]
                        .sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate))
                        .map((event) => (
                          <li key={event.id}>
                            <time>{formatDate(event.effectiveDate)}</time>
                            <strong>{event.eventType}</strong>
                            {event.fromOwnerNames.length ? (
                              <div className="ownership-transfer-flow">
                                <span>
                                  <small>From</small>
                                  {event.fromOwnerNames.join(", ")}
                                </span>
                                <span aria-hidden="true">→</span>
                                <span>
                                  <small>To</small>
                                  {event.toOwnerNames.join(", ")}
                                </span>
                              </div>
                            ) : (
                              <span>
                                {event.ownerIds.map((id) => ownerName(ownersById, id)).join(", ")}
                              </span>
                            )}
                            <small>
                              <span className="timeline-field-label">Recorded by</span>
                              {event.recordedBy}
                            </small>
                            {event.documentReference ? (
                              <span className="document-ref">
                                <FileText size={13} aria-hidden="true" />
                                {event.documentReference}
                              </span>
                            ) : null}
                            {event.notes ? <p>{event.notes}</p> : null}
                          </li>
                        ))}
                    </ol>
                  </section>
                ) : null}
              </>
            ) : null}

            {activeTab === "monuments" ? (
              <>
                <section className="detail-section">
                  <div className="section-title">
                    <Landmark size={17} aria-hidden="true" />
                    <h3>Markers</h3>
                  </div>
                  {headstones.length ? (
                    <div className="headstone-list">
                      {headstones.map((headstone) => (
                        <HeadstoneRecord
                          key={headstone.id}
                          headstone={headstone}
                          lookups={headstoneLookups}
                          canUpdate={canUpdateHeadstones}
                          canEditInspections={canEditInspections}
                          onSave={onSaveHeadstone}
                          grave={grave}
                          cemeteryName={summary.cemeteryName}
                          sectionName={summary.section}
                          canDeletePhotos={canDeletePhotos}
                          canReorderPhotos={canReorderPhotos}
                          onDeletePhoto={onDeletePhoto}
                          onMovePhoto={onMovePhoto}
                          canUploadPhotos={canUpdateHeadstones}
                          onUploadPhoto={onUploadPhoto}
                          onUpdateGraveFeature={onUpdateGraveFeature}
                          onDeleteGraveFeature={onDeleteGraveFeature}
                          canDeleteGraveFeatures={canDeleteGraveFeatures}
                          onSaveMaintenanceRecord={onSaveMaintenanceRecord}
                          onUpdateMaintenanceRecord={onUpdateMaintenanceRecord}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="muted">No markers are recorded for this grave site.</p>
                  )}
                  {canUpdateHeadstones ? (
                    <Suspense fallback={<p role="status">Loading marker form…</p>}>
                      <CreateHeadstoneForm
                        grave={grave}
                        headstones={headstones}
                        lookups={headstoneLookups}
                        sectionName={summary.section}
                        pickedMarkerPoint={pickedMarkerPoint}
                        isPickingMarkerPoint={isPickingMarkerPoint}
                        onSave={(headstone) => onCreateHeadstone(grave, headstone)}
                        onStartMarkerPointPick={onStartMarkerPointPick}
                        onCancelMarkerPointPick={onCancelMarkerPointPick}
                      />
                    </Suspense>
                  ) : null}
                </section>

                <section className="detail-section">
                  <div className="section-title">
                    <Flag size={17} aria-hidden="true" />
                    <h3>Grave Features</h3>
                  </div>
                  <GraveFeatureList
                    features={grave.features ?? []}
                    canUpdate={canUpdateHeadstones}
                    canDelete={canDeleteGraveFeatures}
                    grave={grave}
                    lookups={headstoneLookups}
                    onUpdate={onUpdateGraveFeature}
                    onDelete={onDeleteGraveFeature}
                  />
                  {canUpdateHeadstones ? (
                    <GraveFeatureForm
                      grave={grave}
                      headstones={headstones}
                      lookups={headstoneLookups}
                      onSave={onSaveGraveFeature}
                    />
                  ) : null}
                </section>
              </>
            ) : null}

            {activeTab === "records" ? (
              <>
                <section className="detail-section">
                  <div className="section-title">
                    <History size={17} aria-hidden="true" />
                    <h3>Maintenance</h3>
                  </div>
                  <MaintenanceRecordList
                    onUploadPhoto={onUploadPhoto}
                    records={grave.maintenanceRecords ?? []}
                    canUpdate={canUpdateGravesites}
                    grave={grave}
                    lookups={headstoneLookups}
                    onUpdate={onUpdateMaintenanceRecord}
                  />
                  {canUpdateGravesites ? (
                    <MaintenanceRecordForm
                      grave={grave}
                      lookups={headstoneLookups}
                      onSave={onSaveMaintenanceRecord}
                    />
                  ) : null}
                </section>
              </>
            ) : null}

            {activeTab === "sources" ? (
              <section className="detail-section">
                <div className="section-title">
                  <FileText size={17} aria-hidden="true" />
                  <h3>North Hills Genealogical (NHG) Evidence</h3>
                </div>
                {northHillsEvidence.length ? (
                  <NorthHillsEvidenceList evidence={northHillsEvidence} />
                ) : (
                  <p>No NHG evidence is linked to this gravesite.</p>
                )}
              </section>
            ) : null}

            {activeTab === "location" ? (
              <>
                <section className="detail-section">
                  <div className="section-title">
                    <MapPinned size={17} aria-hidden="true" />
                    <h3>Gravesite record</h3>
                  </div>
                  <GraveSpaceRecord
                    grave={grave}
                    lots={cemeteryLots}
                    inferredLot={inferredLot}
                    canUpdate={canUpdateGravesites}
                    canManageLot={canManageLotAssignment}
                    onSave={onSaveGraveSpace}
                    onUpdateLot={onUpdateGraveLot}
                  />
                </section>
                <section className="detail-section">
                  <div className="section-title">
                    <MapPinned size={17} aria-hidden="true" />
                    <h3>Geometry</h3>
                  </div>
                  <GraveGeometryMetadata grave={grave} />
                </section>
              </>
            ) : null}
          </div>
        </>
      )}
    </aside>
  );
}
