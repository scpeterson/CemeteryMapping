import { holdRead } from "./fixtures/pendingRead";
import { expect, test } from "@playwright/test";
import { fixture, cemeteryId, showApplicationActions } from "./fixtures/cemetery";
const actorId = "22222222-2222-4222-8222-222222222222",
  taskId = "33333333-3333-4333-8333-333333333333",
  choiceId = "44444444-4444-4444-8444-444444444444";
const task = {
  id: taskId,
  version: "1",
  cemeteryId,
  cemeteryName: "Test Cemetery",
  gravesiteId: "A-1",
  title: "Reset marker",
  priority: "Normal",
  status: "scheduled",
  observedAt: "2026-11-01",
  notes: "Visit draft",
  performedBy: "",
  assignedToId: actorId,
  assignedToName: "Volunteer",
  assigneeActive: true,
  dueDate: "2026-11-04",
  remindOn: "2026-11-03",
  overdue: true,
  reminderDue: true,
};
async function fixtures(page: import("@playwright/test").Page) {
  await page.route("**/api/me", (r) =>
    r.fulfill({
      json: {
        id: actorId,
        subject: "fixture|tasks",
        role: "power-user",
        assignedCemeteryIds: [cemeteryId],
        cemeteryMemberships: [{ cemeteryId, role: "power-user" }],
        permissions: {},
      },
    }),
  );
  await page.route("**/api/task-cemeteries?**", (r) =>
    r.fulfill({ json: [{ id: cemeteryId, name: "Test Cemetery" }] }),
  );
  await page.route("**/task-assignees?**", (r) =>
    r.fulfill({ json: [{ id: actorId, label: "Volunteer" }] }),
  );
}

test("personal reminder dismissal keeps overdue work and conflicts preserve task edits", async ({
  page,
}, testInfo) => {
  await fixtures(page);
  let dismissed = false,
    saved = false,
    attempts = 0;
  await page.route("**/api/maintenance-tasks?**", (r) => {
    const state = new URL(r.request().url()).searchParams.get("state");
    const visible = !saved || state === "completed";
    return r.fulfill({
      json: {
        rows: visible
          ? [
              {
                ...task,
                status: saved ? "completed" : "scheduled",
                performedBy: saved ? "Volunteer" : "",
                completedAt: saved ? "2026-11-05" : null,
                reminderDue: !dismissed && !saved,
              },
            ]
          : [],
        summary: {
          total: visible ? 1 : 0,
          overdue: saved ? 0 : 1,
          reminders: dismissed || saved ? 0 : 1,
        },
        today: "2026-11-05",
      },
    });
  });
  await page.route(`**/api/maintenance-tasks/${taskId}/dismiss-reminder`, (r) => {
    expect(r.request().postDataJSON().expectedVersion).toBe("1");
    dismissed = true;
    return r.fulfill({ json: task });
  });
  await page.route(`**/api/maintenance-tasks/${taskId}`, (r) => {
    if (r.request().method() === "GET")
      return r.fulfill({ json: { ...task, version: "2", notes: "Latest visit notes" } });
    attempts++;
    if (attempts === 1)
      return r.fulfill({ status: 409, json: { error: "Task changed. Reload the current task." } });
    expect(r.request().postDataJSON()).toMatchObject({
      expectedVersion: "2",
      status: "completed",
      performedBy: "Volunteer",
      reason: "Completed reviewed visit",
    });
    saved = true;
    return r.fulfill({ json: { ...task, version: "3", status: "completed" } });
  });
  await page.goto("/tasks/");
  await expect(page.getByRole("combobox", { name: "Task view" })).toHaveValue("mine");
  await page.getByRole("button", { name: "Dismiss my reminder" }).click();
  await expect(
    page.getByText(
      "Reminder dismissed. Overdue work remains visible until completed or rescheduled.",
    ),
  ).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: /^Overdue$/ })).toBeVisible();
  await page.getByRole("button", { name: "Edit task A-1" }).click();
  await page.getByRole("textbox", { name: "Task notes", exact: true }).fill("Keep my draft");
  await page.getByRole("textbox", { name: "Task change reason" }).fill("Visit correction");
  await page.getByRole("button", { name: "Save task", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Task notes", exact: true })).toHaveValue(
    "Keep my draft",
  );
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Reload latest values (discard edits)" }).click();
  await expect(page.getByRole("textbox", { name: "Task notes", exact: true })).toHaveValue(
    "Latest visit notes",
  );
  await page.getByRole("combobox", { name: "Task status" }).selectOption("completed");
  await page.getByRole("textbox", { name: "Performed by" }).fill("Volunteer");
  await page.getByRole("textbox", { name: "Task change reason" }).fill("Completed reviewed visit");
  await page.setViewportSize({ width: 320, height: 900 });
  expect(await page.locator("main").evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("tasks-phone.png"), fullPage: true });
  await page.getByRole("button", { name: "Save task", exact: true }).click();
  await expect(page.getByText("Maintenance task saved.")).toBeVisible();
  await page.getByRole("combobox", { name: "Task state" }).selectOption("completed");
  await expect(page.getByText("Completed 2026-11-05 by Volunteer")).toBeVisible();
});

test("task creation keeps a stable request ID after a lost response and sends the actual gravesite record ID", async ({
  page,
}) => {
  await fixtures(page);
  await page.route("**/api/maintenance-tasks?**", (r) =>
    r.fulfill({ json: { rows: [], summary: { total: 0, overdue: 0, reminders: 0 } } }),
  );
  await page.route("**/api/headstone-lookups?**", (r) =>
    r.fulfill({
      json: {
        maintenanceIssueTypes: [{ id: choiceId, label: "Leaning", code: "leaning" }],
        maintenancePriorities: [{ id: choiceId, label: "Normal", code: "normal" }],
      },
    }),
  );
  await page.route("**/api/task-gravesites?**", (r) =>
    r.fulfill({ json: [{ id: choiceId, code: "TLC-GPS-0001", label: "A-0001" }] }),
  );
  await page.route("**/api/field-markers?**", (r) =>
    r.fulfill({ json: [{ id: choiceId, code: "HS-1", label: "Marker 1" }] }),
  );
  let lost = true;
  const ids: string[] = [];
  await page.route("**/api/cemeteries/*/maintenance-tasks", (r) => {
    const body = r.request().postDataJSON();
    ids.push(body.operationId);
    expect(body).toMatchObject({
      targetType: "gravesite",
      graveSpaceId: "TLC-GPS-0001",
      headstoneId: "",
      assignedToId: actorId,
      dueDate: "2026-11-10",
      remindOn: "2026-11-08",
    });
    if (lost) {
      lost = false;
      return r.abort();
    }
    return r.fulfill({ status: 201, json: { id: taskId, replayed: true } });
  });
  await page.goto("/tasks/");
  await page.getByRole("combobox", { name: "Task cemetery", exact: true }).selectOption(cemeteryId);
  await page.getByRole("button", { name: "New maintenance task" }).click();
  const targetType = page.getByRole("combobox", { name: "Task target type" });
  const target = page.getByRole("combobox", { name: "Task target", exact: true });
  await expect(targetType).toHaveValue("gravesite");
  await targetType.selectOption("headstone");
  await target.selectOption({ label: "Marker 1" });
  await targetType.selectOption("gravesite");
  await expect(target.getByRole("option", { name: "A-0001" })).toBeAttached();
  await expect(target).toHaveValue("");
  await target.selectOption(choiceId);
  await page.getByRole("combobox", { name: "Maintenance issue" }).selectOption(choiceId);
  await page.getByRole("combobox", { name: "Task priority" }).selectOption(choiceId);
  await page.getByRole("combobox", { name: /^Assigned member/ }).selectOption(actorId);
  await page.getByLabel("Due date", { exact: true }).fill("2026-11-10");
  await page.getByLabel("Reminder date", { exact: true }).fill("2026-11-08");
  await page.getByRole("textbox", { name: "Task creation reason" }).fill("Reviewed field work");
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Task creation reason" })).toHaveValue(
    "Reviewed field work",
  );
  await expect(page.getByRole("button", { name: "Create task", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Create task", exact: true }).click();
  await expect(page.getByText("Maintenance task saved.")).toBeVisible();
  expect(ids).toHaveLength(2);
  expect(ids[0]).toBe(ids[1]);
});

test("task reminders recover on focus after a failed refresh", async ({ page }) => {
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await fixture(page);
  await fixtures(page);
  let attention: number | undefined = 2;
  await page.route("**/api/maintenance-tasks/summary?**", (route) =>
    attention === undefined
      ? route.fulfill({ status: 503, json: { error: "Temporarily unavailable" } })
      : route.fulfill({ json: { attention, overdue: 1, reminders: attention } }),
  );
  await page.goto("/");
  await showApplicationActions(page);
  const link = page.getByRole("link", { name: /^Open maintenance tasks/ });
  await expect(link).toBeVisible();
  await expect(link).toHaveAccessibleName(
    "Open maintenance tasks: 2 assigned tasks need attention",
  );
  attention = undefined;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(link).toHaveAccessibleName("Open maintenance tasks");
  attention = 3;
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(link).toHaveAccessibleName(
    "Open maintenance tasks: 3 assigned tasks need attention",
  );
  expect(errors).toEqual([]);
});

test("standalone task navigation preserves unsaved record edits when navigation is cancelled", async ({
  page,
}) => {
  await fixture(page);
  await fixtures(page);
  await page.route("**/api/maintenance-tasks?**", (r) =>
    r.fulfill({ json: { rows: [], summary: { total: 0, overdue: 0, reminders: 0 } } }),
  );
  await page.goto("/");
  await page.getByLabel("Search cemetery records").fill("A-TEST");
  await page.locator(".result-card").filter({ hasText: "A-TEST" }).first().click();
  await page.getByRole("tab", { name: "Location and geometry" }).click();
  await page.getByRole("button", { name: /Edit gravesite/ }).click();
  const name = page.locator(".grave-form").getByLabel("Name", { exact: true });
  await name.fill("Retain my cemetery draft");
  const original = page.url();
  page.once("dialog", (d) => d.dismiss());
  await page.getByRole("link", { name: /^Open maintenance tasks/ }).click();
  await expect(page).toHaveURL(original);
  await expect(name).toHaveValue("Retain my cemetery draft");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("link", { name: /^Open maintenance tasks/ }).click();
  await expect(page.getByRole("heading", { name: "Maintenance tasks", exact: true })).toBeVisible();
});

test("new task, cemetery and member searches abort obsolete reads", async ({ page }) => {
  await fixtures(page);
  await page.route("**/api/maintenance-notices", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/maintenance-tasks?**", (route) =>
    route.fulfill({
      json: {
        rows: [{ ...task, overdue: false, reminderDue: false }],
        summary: { total: 1, overdue: 0, reminders: 0 },
        today: "2026-11-05",
      },
    }),
  );
  await page.goto("/tasks/");
  const edit = page.getByRole("button", { name: "Edit task A-1" });
  await expect(edit).toBeVisible();
  for (const [label, path] of [
    ["Search tasks", "/maintenance-tasks"],
    ["Find task cemetery", "/task-cemeteries"],
    ["Find assigned member", "/task-assignees"],
  ]) {
    if (path === "/task-assignees") await edit.click();
    const input = page.getByLabel(label, { exact: true });
    const pending = await holdRead(page, path, "old");
    await input.fill("old");
    await pending.started();
    const replacement = page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname.endsWith(path) && url.searchParams.get("q") === "new";
    });
    await input.fill("new");
    await pending.aborted();
    expect((await replacement).ok()).toBe(true);
    await expect(page.getByRole("alert")).toHaveCount(0);
  }
  await expect(page.getByRole("combobox", { name: /^Assigned member/ })).toBeEnabled();
  const closing = await holdRead(page, "/task-assignees", "closing");
  await page.getByLabel("Find assigned member").fill("closing");
  await closing.started();
  await page.getByRole("button", { name: "Cancel task edit" }).click();
  await closing.aborted();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
