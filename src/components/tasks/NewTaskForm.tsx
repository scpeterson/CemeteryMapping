import { useEffect, useState } from "react";
import { fetchHeadstoneLookups } from "../../api/cemeteryApi";
import { createTask, localTaskDate } from "../../api/maintenanceTaskApi";
import { useDraftState } from "../../hooks/useDraftState";
import { useRecordOptions } from "../../hooks/useRecordOptions";
import type { HeadstoneLookups, LookupOption, SaveMaintenanceRecordInput } from "../../types";
import { RecordOptionSearch } from "../detail/RecordOptionSearch";
import { Notice } from "../ui/Feedback";
import { TaskAssigneeSelect } from "./TaskAssigneeSelect";

type TaskTargetType = SaveMaintenanceRecordInput["targetType"];

function createTaskDraft(targetType: TaskTargetType) {
  return {
    operationId: crypto.randomUUID(),
    observedAt: localTaskDate(),
    targetType,
    targetId: "",
    targetCode: "",
    issueTypeId: "",
    actionTypeId: "",
    priorityTypeId: "",
    assignedToId: "",
    dueDate: "",
    remindOn: "",
    notes: "",
    reason: "",
  };
}

function TaskTargetSelect({
  cemeteryId,
  type,
  value,
  busy,
  change,
}: {
  cemeteryId: string;
  type: TaskTargetType;
  value: string;
  busy: boolean;
  change: (target?: LookupOption) => void;
}) {
  const targets = useRecordOptions(
    type === "gravesite" ? "task-gravesites" : "field-markers",
    [],
    true,
    undefined,
    undefined,
    cemeteryId,
  );
  return (
    <>
      <RecordOptionSearch records={targets} label="Find task target" />
      <label>
        Task target
        <select
          required
          disabled={busy || targets.loading}
          value={value}
          onChange={(e) => {
            const selected = targets.options.find((t) => t.id === e.target.value);
            change(selected);
            targets.remember(e.target.value);
          }}
        >
          <option value="">Choose target</option>
          {targets.options.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>
    </>
  );
}
export function NewTaskForm({
  cemeteryId,
  onSaved,
  onCancel,
  onBusyChange,
}: {
  onBusyChange: (busy: boolean) => void;
  cemeteryId: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useDraftState(() => createTaskDraft("gravesite"));
  const [lookups, setLookups] = useState<HeadstoneLookups>(),
    [lookupAttempt, setLookupAttempt] = useState(0),
    [choicesLoading, setChoicesLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setChoicesLoading(true);
    setError("");
    void fetchHeadstoneLookups()
      .then((rows) => {
        if (active) {
          setLookups(rows);
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setChoicesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [lookupAttempt]);
  return (
    <section className="field-card admin-section">
      <h2>New maintenance task</h2>
      <form
        className="admin-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!form.targetId || !form.targetCode || busy) return;
          setBusy(true);
          onBusyChange(true);
          setError("");
          void createTask(cemeteryId, {
            ...form,
            graveSpaceId: form.targetType === "gravesite" ? form.targetCode : "",
            headstoneId: form.targetType === "headstone" ? form.targetId : "",
            status: "open",
            observedAt: form.observedAt,
            completedAt: "",
            performedBy: "",
            sourceType: "work_order",
          })
            .then(() => {
              setForm(form);
              onSaved();
            })
            .catch((e) => setError(e instanceof Error ? e.message : "Unable to create task."))
            .finally(() => {
              setBusy(false);
              onBusyChange(false);
            });
        }}
      >
        <label>
          Task target type
          <select
            disabled={busy}
            value={form.targetType}
            onChange={(e) => {
              const targetType = e.currentTarget.value;
              if (targetType !== "gravesite" && targetType !== "headstone") return;
              setForm((f) => ({ ...f, targetType, targetId: "", targetCode: "" }));
            }}
          >
            <option value="gravesite">Gravesite</option>
            <option value="headstone">Marker</option>
          </select>
        </label>
        <TaskTargetSelect
          key={form.targetType}
          cemeteryId={cemeteryId}
          type={form.targetType}
          value={form.targetId}
          busy={busy}
          change={(target) =>
            setForm((f) => ({ ...f, targetId: target?.id ?? "", targetCode: target?.code ?? "" }))
          }
        />

        <label>
          Maintenance issue
          <select
            disabled={busy || choicesLoading}
            value={form.issueTypeId}
            onChange={(e) => setForm((f) => ({ ...f, issueTypeId: e.target.value }))}
          >
            <option value="">No issue</option>
            {form.issueTypeId &&
              !lookups?.maintenanceIssueTypes.some((t) => t.id === form.issueTypeId) && (
                <option value={form.issueTypeId}>
                  Previous issue unavailable — choose another
                </option>
              )}
            {lookups?.maintenanceIssueTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Maintenance action
          <select
            disabled={busy || choicesLoading}
            value={form.actionTypeId}
            onChange={(e) => setForm((f) => ({ ...f, actionTypeId: e.target.value }))}
          >
            <option value="">No action</option>
            {form.actionTypeId &&
              !lookups?.maintenanceActionTypes.some((t) => t.id === form.actionTypeId) && (
                <option value={form.actionTypeId}>
                  Previous action unavailable — choose another
                </option>
              )}
            {lookups?.maintenanceActionTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Task priority
          <select
            required
            disabled={busy || choicesLoading}
            value={form.priorityTypeId}
            onChange={(e) => setForm((f) => ({ ...f, priorityTypeId: e.target.value }))}
          >
            <option value="">Choose priority</option>
            {form.priorityTypeId &&
              !lookups?.maintenancePriorities.some((t) => t.id === form.priorityTypeId) && (
                <option value={form.priorityTypeId}>
                  Previous priority unavailable — choose another
                </option>
              )}
            {lookups?.maintenancePriorities.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <TaskAssigneeSelect
          cemeteryId={cemeteryId}
          value={form.assignedToId}
          disabled={busy}
          change={(id) => setForm((f) => ({ ...f, assignedToId: id }))}
        />
        <label>
          Due date
          <input
            type="date"
            disabled={busy}
            value={form.dueDate}
            onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
          />
        </label>
        <label>
          Reminder date
          <input
            type="date"
            disabled={busy}
            value={form.remindOn}
            max={form.dueDate || undefined}
            onChange={(e) => setForm((f) => ({ ...f, remindOn: e.target.value }))}
          />
        </label>
        <label className="field-wide">
          Task notes
          <textarea
            maxLength={4000}
            disabled={busy}
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
        </label>
        <label className="field-wide">
          Task creation reason
          <textarea
            required
            maxLength={500}
            disabled={busy}
            value={form.reason}
            onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
          />
        </label>
        {error && <Notice tone="error">{error}</Notice>}
        <div className="admin-form-actions">
          <button
            type="button"
            className="secondary-button"
            disabled={busy || choicesLoading}
            onClick={() => setLookupAttempt((n) => n + 1)}
          >
            Reload maintenance choices
          </button>
          <button
            type="submit"
            disabled={
              busy ||
              choicesLoading ||
              !form.targetId ||
              !lookups?.maintenancePriorities.some((t) => t.id === form.priorityTypeId) ||
              Boolean(
                form.issueTypeId &&
                !lookups?.maintenanceIssueTypes.some((t) => t.id === form.issueTypeId),
              ) ||
              Boolean(
                form.actionTypeId &&
                !lookups?.maintenanceActionTypes.some((t) => t.id === form.actionTypeId),
              ) ||
              (!form.issueTypeId && !form.actionTypeId) ||
              !form.reason.trim()
            }
          >
            Create task
          </button>
          <button type="button" className="secondary-button" disabled={busy} onClick={onCancel}>
            Cancel new task
          </button>
        </div>
      </form>
    </section>
  );
}
