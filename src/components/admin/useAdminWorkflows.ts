import { useState } from "react";
import type { AuditEventFilters } from "../../types";
import type { DataQualityReviewTarget } from "../DataQualityAdminTab";
import type { AdminPanelProps, AdminTab } from "./adminWorkflowConfig";
import { useBulkAdministration } from "./useBulkAdministration";
import { useCemeteryAdministration } from "./useCemeteryAdministration";
import { useDeedAdministration } from "./useDeedAdministration";
import { useLookupAdministration } from "./useLookupAdministration";
import { useNorthHillsAdministration } from "./useNorthHillsAdministration";
import { useSourcePeopleAdministration } from "./useSourcePeopleAdministration";

function scrollAdminItemIntoView(elementId: string) {
  window.requestAnimationFrame(() => {
    document.getElementById(elementId)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

export function useAdminWorkflows({
  currentUser,
  onLookupsChanged,
}: Omit<AdminPanelProps, "onClose">) {
  const access = {
    canManageUsers: currentUser.permissions.canManageUsers,
    canUseSystemAdminTabs: currentUser.role === "admin",
    canUseCemeteryAdminTools: currentUser.role === "admin" || currentUser.role === "cemetery-admin",
  };
  const [activeTab, setActiveTab] = useState<AdminTab>(access.canManageUsers ? "users" : "records");
  const [auditSeedFilters, setAuditSeedFilters] = useState<AuditEventFilters>();
  const [message, setMessage] = useState<string>();
  const [error, setError] = useState<string>();

  // Keep every workflow hook mounted for the lifetime of the modal. Moving
  // these into conditional tab components would reset selections and drafts.
  const cemetery = useCemeteryAdministration({
    currentUser,
    setError,
    canManageUsers: access.canManageUsers,
    setMessage,
  });
  const deeds = useDeedAdministration({ activeTab, setError, setMessage, setActiveTab });
  const readings = useNorthHillsAdministration({
    activeTab,
    setError,
    setActiveTab,
    setMessage,
    scrollAdminItemIntoView,
  });
  const sourcePeople = useSourcePeopleAdministration({
    activeTab,
    setError,
    setActiveTab,
    setMessage,
    scrollAdminItemIntoView,
  });
  const lookups = useLookupAdministration({
    setError,
    setActiveTab,
    setMessage,
    setAuditSeedFilters,
    onLookupsChanged,
  });
  const bulk = useBulkAdministration({
    setError,
    setActiveTab,
    setMessage,
    selectedNorthHillsEntryIds: readings.selectedNorthHillsEntryIds,
    setSelectedNorthHillsEntryIds: readings.setSelectedNorthHillsEntryIds,
    loadNorthHillsOcrReview: readings.loadNorthHillsOcrReview,
    northHillsReviewFilters: readings.northHillsReviewFilters,
  });

  function navigate(tab: AdminTab) {
    switch (tab) {
      case "bulk":
        bulk.openBulkToolsTab();
        break;
      case "lookups":
        lookups.openLookupsTab();
        break;
      case "deeds":
        deeds.openDeedReviewTab();
        break;
      case "readings":
        readings.openNorthHillsReviewTab();
        break;
      case "sourcePeople":
        sourcePeople.openSourcePeopleTab();
        break;
      default:
        setActiveTab(tab);
    }
  }

  function openDataQualityReviewTarget(target: DataQualityReviewTarget) {
    setError(undefined);
    if (target === "northHills") {
      readings.openNorthHillsReviewQueue();
      return;
    }
    if (target === "sourcePeople") {
      sourcePeople.openSourcePeopleReviewQueue();
      return;
    }
    bulk.openBulkToolsTab();
    setMessage(
      target === "bulkMarkers"
        ? "Use Bulk marker tools for marker type, material, and condition cleanup."
        : "Use Bulk tools and the Readings panel for marker-to-gravesite link cleanup.",
    );
  }

  return {
    currentUser,
    access,
    activeTab,
    navigate,
    auditSeedFilters,
    message,
    error,
    setMessage,
    setError,
    cemetery,
    deeds,
    readings,
    sourcePeople,
    lookups,
    bulk,
    openDataQualityReviewTarget,
  };
}

export type AdminWorkflows = ReturnType<typeof useAdminWorkflows>;
