import { lazy, Suspense } from "react";
import type { AdminWorkflows } from "./useAdminWorkflows";
const MaintenanceWindowsAdminTab = lazy(() =>
  import("./MaintenanceWindowsAdminTab").then((module) => ({
    default: module.MaintenanceWindowsAdminTab,
  })),
);
const PoliciesAdminTab = lazy(() =>
  import("./PoliciesAdminTab").then((module) => ({ default: module.PoliciesAdminTab })),
);
const AuditAdminTab = lazy(() =>
  import("./events/AuditAdminTab").then((module) => ({ default: module.AuditAdminTab })),
);
const SystemEventsAdminTab = lazy(() =>
  import("./events/SystemEventsAdminTab").then((module) => ({
    default: module.SystemEventsAdminTab,
  })),
);
const DataQualityAdminTab = lazy(() =>
  import("../DataQualityAdminTab").then((module) => ({ default: module.DataQualityAdminTab })),
);
const UsersAdminTab = lazy(() =>
  import("./UsersAdminTab").then((module) => ({ default: module.UsersAdminTab })),
);
const CemeteryMembersAdminTab = lazy(() =>
  import("./CemeteryMembersAdminTab").then((module) => ({
    default: module.CemeteryMembersAdminTab,
  })),
);
const RecordRecoveryAdminTab = lazy(() =>
  import("./RecordRecoveryAdminTab").then((module) => ({ default: module.RecordRecoveryAdminTab })),
);
const OnboardingAdminTab = lazy(() =>
  import("./OnboardingAdminTab").then((module) => ({ default: module.OnboardingAdminTab })),
);
import { RecordsWorkflow } from "./workflows/RecordsWorkflow";
import { LookupWorkflow } from "./workflows/LookupWorkflow";
import { DeedsWorkflow } from "./workflows/DeedsWorkflow";
import { SourcePeopleWorkflow } from "./workflows/SourcePeopleWorkflow";
import { ReadingsWorkflow } from "./workflows/ReadingsWorkflow";
import { BulkWorkflow } from "./workflows/BulkWorkflow";

function renderWorkflow(model: AdminWorkflows) {
  const { activeTab, access, currentUser, cemetery, auditSeedFilters, setError, setMessage } =
    model;
  // Keep the original content guards distinct from sidebar visibility: Quality
  // and other review links can open workflows not listed in a role's sidebar.
  switch (activeTab) {
    case "maintenanceWindows":
      if (access.canUseSystemAdminTabs) return <MaintenanceWindowsAdminTab />;
      break;
    case "users":
      if (access.canManageUsers)
        return <UsersAdminTab cemeteryRecords={cemetery.cemeteryRecords} />;
      break;
    case "policies":
      if (access.canUseCemeteryAdminTools)
        return (
          <PoliciesAdminTab
            systemAdmin={access.canUseSystemAdminTabs}
            hasAccount={Boolean(currentUser.id)}
          />
        );
      break;
    case "recovery":
      if (access.canUseCemeteryAdminTools)
        return (
          <RecordRecoveryAdminTab
            currentUser={currentUser}
            cemeteryRecords={cemetery.cemeteryRecords}
          />
        );
      break;
    case "onboarding":
      if (access.canUseCemeteryAdminTools)
        return (
          <OnboardingAdminTab
            currentUser={currentUser}
            cemeteryRecords={cemetery.cemeteryRecords}
          />
        );
      break;
    case "members":
      if (access.canUseCemeteryAdminTools)
        return (
          <CemeteryMembersAdminTab
            currentUser={currentUser}
            cemeteryRecords={cemetery.cemeteryRecords}
          />
        );
      break;
    case "records":
      return <RecordsWorkflow model={model} />;
    case "quality":
      return (
        <DataQualityAdminTab
          onError={setError}
          onOpenReviewTarget={model.openDataQualityReviewTarget}
        />
      );
    case "bulk":
      if (access.canUseCemeteryAdminTools) return <BulkWorkflow model={model} />;
      break;
    case "lookups":
      return <LookupWorkflow model={model} />;
    case "deeds":
      return <DeedsWorkflow model={model} />;
    case "sourcePeople":
      return <SourcePeopleWorkflow model={model} />;
    case "readings":
      return <ReadingsWorkflow model={model} />;
    case "system":
      return <SystemEventsAdminTab onError={setError} onMessage={setMessage} />;
  }
  return <AuditAdminTab seedFilters={auditSeedFilters} onError={setError} onMessage={setMessage} />;
}

export function AdminWorkflowContent({ model }: { model: AdminWorkflows }) {
  return (
    <Suspense fallback={<p className="admin-message">Loading admin workflow…</p>}>
      {renderWorkflow(model)}
    </Suspense>
  );
}
