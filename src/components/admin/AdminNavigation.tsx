import {
  Activity,
  BookOpenText,
  FileSearch,
  FileText,
  History,
  Landmark,
  ListChecks,
  ShieldAlert,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import type { AdminTab } from "./adminWorkflowConfig";
import type { AdminWorkflows } from "./useAdminWorkflows";

type Section = {
  id: AdminTab;
  label: string;
  icon: LucideIcon;
  permission?: keyof AdminWorkflows["access"];
  title?: string;
  accessibleLabel?: string;
};
const sections: Section[] = [
  { id: "recovery", label: "Recovery", icon: History, permission: "canUseCemeteryAdminTools" },
  { id: "onboarding", label: "Onboarding", icon: Landmark, permission: "canUseCemeteryAdminTools" },
  { id: "members", label: "Members", icon: UserCog, permission: "canUseCemeteryAdminTools" },
  {
    id: "users",
    label: "Users",
    icon: UserCog,
    permission: "canManageUsers",
    title: "Manage application users and role assignments.",
  },
  {
    id: "records",
    label: "Records",
    icon: Landmark,
    title: "Edit cemetery, section, and lot text records.",
  },
  {
    id: "quality",
    label: "Quality",
    icon: ShieldAlert,
    title: "Review data cleanup counts for readings, map links, burials, photos, and maintenance.",
  },
  {
    id: "bulk",
    label: "Bulk",
    icon: ListChecks,
    permission: "canUseCemeteryAdminTools",
    title: "Apply carefully scoped updates to selected markers, gravesites, and NHG readings.",
  },
  { id: "policies", label: "Policies", icon: ListChecks, permission: "canUseCemeteryAdminTools" },
  {
    id: "lookups",
    label: "Lookups",
    icon: ListChecks,
    permission: "canUseSystemAdminTabs",
    title:
      "Maintain shared lookup values for grave features, statuses, markers, materials, and ownership event types.",
  },
  {
    id: "deeds",
    label: "Deeds",
    icon: FileSearch,
    permission: "canUseSystemAdminTabs",
    title: "Review staged deed registry imports before promotion.",
  },
  {
    id: "readings",
    label: "Readings",
    icon: FileText,
    permission: "canUseSystemAdminTabs",
    title: "Review staged North Hills Genealogists OCR readings against existing burials.",
  },
  {
    id: "sourcePeople",
    label: "Source People",
    icon: BookOpenText,
    permission: "canUseCemeteryAdminTools",
    title:
      "Enter and review source-only people from church records, family history, and other source notes.",
  },
  {
    id: "maintenanceWindows",
    label: "Mainte\u00adnance windows",
    accessibleLabel: "Maintenance windows",
    icon: Activity,
    permission: "canUseSystemAdminTabs",
  },
  {
    id: "audit",
    label: "Audit",
    icon: History,
    permission: "canUseSystemAdminTabs",
    title: "Review create, update, delete, and restore audit events.",
  },
  {
    id: "system",
    label: "System",
    icon: Activity,
    permission: "canUseSystemAdminTabs",
    title: "Review API errors, scheduled job runs, health checks, and integration failures.",
  },
];

export function AdminNavigation({
  activeTab,
  access,
  onNavigate,
}: {
  activeTab: AdminTab;
  access: AdminWorkflows["access"];
  onNavigate: (tab: AdminTab) => void;
}) {
  return (
    <nav className="admin-nav" aria-label="Admin sections">
      {sections
        .filter((section) => !section.permission || access[section.permission])
        .map(({ id, label, icon: Icon, title, accessibleLabel }) => (
          <button
            key={id}
            type="button"
            aria-label={accessibleLabel}
            aria-current={activeTab === id ? "page" : undefined}
            className={activeTab === id ? "is-active" : undefined}
            onClick={() => onNavigate(id)}
            title={title}
          >
            <Icon size={16} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
    </nav>
  );
}
