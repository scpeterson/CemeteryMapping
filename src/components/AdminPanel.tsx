import { X } from "lucide-react";
import { Notice } from "./ui/Feedback";
import { Modal } from "./ui/Modal";
import type { AdminPanelProps } from "./admin/adminWorkflowConfig";
import { AdminNavigation } from "./admin/AdminNavigation";
import { AdminWorkflowContent } from "./admin/AdminWorkflowContent";
import { useAdminWorkflows } from "./admin/useAdminWorkflows";

export function AdminPanel({ currentUser, onClose, onLookupsChanged }: AdminPanelProps) {
  const model = useAdminWorkflows({ currentUser, onLookupsChanged });
  return (
    <Modal protectDrafts className="admin-panel" label="Admin management" onClose={onClose}>
      <div className="admin-panel-header">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>Administration</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close admin panel"
          title="Close the admin panel."
        >
          <X size={18} />
        </button>
      </div>
      {model.cemetery.isLoading ? <Notice>Loading admin records...</Notice> : null}
      {model.error ? <Notice tone="error">{model.error}</Notice> : null}
      {model.message ? <Notice>{model.message}</Notice> : null}
      <div className="admin-workspace">
        <AdminNavigation
          activeTab={model.activeTab}
          access={model.access}
          onNavigate={model.navigate}
        />
        <div className="admin-content">
          <AdminWorkflowContent model={model} />
        </div>
      </div>
    </Modal>
  );
}
