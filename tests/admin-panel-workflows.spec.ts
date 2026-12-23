import { expect, test, type Page } from "@playwright/test";
import { defaultAuditRetentionPolicy } from "../src/components/AdminEventDefaults";
import { cemeteryId, fixture } from "./fixtures/cemetery";

async function stubAdminEndpoints(page: Page) {
  await page.route("**/api/admin/**", (route) => {
    const path = new URL(route.request().url()).pathname;
    const json = path.endsWith("/cemetery-records")
      ? { cemeteries: [], sections: [], lots: [] }
      : path.includes("data-quality-dashboard")
        ? { cemeteries: [], metrics: [], totalOpenItems: 0 }
        : path.includes("north-hills-ocr-review")
          ? { batches: [], summary: [], entries: [] }
          : path.endsWith("/access-request-stats")
            ? { pending: 0, lastHour: 0, limits: { pending: 200, hourly: 100 } }
            : path.endsWith("/cloudflare-access-sync")
              ? { enabled: false }
              : [];
    return route.fulfill({ json });
  });
}

async function openAdmin(page: Page, role = "admin", canManageUsers = role === "admin") {
  await fixture(page);
  await stubAdminEndpoints(page);
  await page.route("**/api/me", (route) =>
    route.fulfill({
      json: {
        role,
        assignedCemeteryIds: [cemeteryId],
        cemeteryAccess: [{ cemeteryId, role, canEdit: true }],
        permissions: { canManageUsers, canOpenAdminPanel: true, canViewOwnership: true },
      },
    }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: /^Open administration:/ }).click();
  return page.getByRole("dialog", { name: "Admin management" });
}

for (const [role, canManageUsers, names, initial] of [
  [
    "admin",
    true,
    [
      "Recovery",
      "Onboarding",
      "Members",
      "Users",
      "Records",
      "Quality",
      "Bulk",
      "Policies",
      "Lookups",
      "Deeds",
      "Readings",
      "Source People",
      "Maintenance windows",
      "Audit",
      "System",
    ],
    "Users",
  ],
  [
    "cemetery-admin",
    false,
    [
      "Recovery",
      "Onboarding",
      "Members",
      "Records",
      "Quality",
      "Bulk",
      "Policies",
      "Source People",
    ],
    "Records",
  ],
  ["power-user", false, ["Records", "Quality"], "Records"],
  [
    "cemetery-admin",
    true,
    [
      "Recovery",
      "Onboarding",
      "Members",
      "Users",
      "Records",
      "Quality",
      "Bulk",
      "Policies",
      "Source People",
    ],
    "Users",
  ],
] as const) {
  test(`Admin navigation retains role visibility and initial selection (${role}, users=${canManageUsers})`, async ({
    page,
  }) => {
    const admin = await openAdmin(page, role, canManageUsers);
    const nav = admin.getByRole("navigation", { name: "Admin sections" });
    await expect(nav.getByRole("button")).toHaveCount(names.length);
    for (const name of names)
      await expect(nav.getByRole("button", { name, exact: true })).toBeVisible();
    await expect(nav.getByRole("button", { name: initial, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
}

test("opening Audit from Lookups preserves the table and record filters", async ({ page }) => {
  const admin = await openAdmin(page);
  const table = "grave_feature_types";
  await page.route("**/api/admin/audit-retention-policy", (route) =>
    route.fulfill({ json: defaultAuditRetentionPolicy }),
  );
  const id = "00000000-0000-4000-8000-000000000001";
  await page.route("**/api/admin/lookups", (route) =>
    route.fulfill({
      json: {
        tables: [{ table, label: "Grave feature types", hasSourceFields: false }],
        lookups: {
          [table]: [
            {
              id,
              code: "vase",
              label: "Vase",
              description: "",
              isActive: true,
              usageCount: 0,
              sortOrder: 1,
            },
          ],
        },
      },
    }),
  );
  await admin.getByRole("button", { name: "Lookups", exact: true }).click();
  await admin.getByRole("combobox", { name: "Lookup table", exact: true }).selectOption(table);
  const requested = page.waitForRequest("**/api/admin/audit-events**");
  await admin.getByRole("button", { name: "View audit log for Vase" }).click();
  await expect(admin.getByRole("heading", { name: "Audit Log" })).toBeVisible();
  await expect(admin.getByRole("button", { name: "Audit", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const params = new URL((await requested).url()).searchParams;
  expect(params.get("targetTable")).toBe(table);
  expect(params.get("targetRecordId")).toBe(id);
});

test("Records state and selection survive a round trip through another workflow", async ({
  page,
}) => {
  await fixture(page);
  await stubAdminEndpoints(page);
  let requests = 0;
  await page.route("**/api/admin/cemetery-records", (route) => {
    requests++;
    return route.fulfill({
      json: {
        cemeteries: [
          {
            id: cemeteryId,
            name: "Test cemetery",
            fullAddress: "",
            municipality: "",
            agency: "",
            agencyUrl: "",
            operationalHours: "",
            contactName: "",
            contactPhone: "",
            contactEmail: "",
            imageUrl: "",
            notes: "",
            createdAt: "",
            updatedAt: "",
          },
        ],
        sections: [],
        lots: [],
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: /^Open administration:/ }).click();
  const admin = page.getByRole("dialog", { name: "Admin management" });
  const nav = admin.getByRole("navigation", { name: "Admin sections" });
  await nav.getByRole("button", { name: "Records", exact: true }).click();
  await admin.getByRole("combobox", { name: "Cemetery", exact: true }).selectOption(cemeteryId);
  await admin.getByRole("textbox", { name: "Name", exact: true }).fill("Unsaved cemetery name");
  const initialRequests = requests;
  await nav.getByRole("button", { name: "Quality", exact: true }).click();
  await expect(admin.getByRole("heading", { name: "Data quality", exact: false })).toBeVisible();
  await nav.getByRole("button", { name: "Records", exact: true }).click();
  await expect(admin.getByRole("combobox", { name: "Cemetery", exact: true })).toHaveValue(
    cemeteryId,
  );
  await expect(admin.getByRole("textbox", { name: "Name", exact: true })).toHaveValue(
    "Unsaved cemetery name",
  );
  expect(requests).toBe(initialRequests);
});

test("Quality can open the readings queue for a cemetery administrator without a sidebar Readings button", async ({
  page,
}) => {
  const admin = await openAdmin(page, "cemetery-admin");
  await page.route("**/api/admin/data-quality-dashboard**", (route) =>
    route.fulfill({
      json: {
        scope: "assigned",
        cemeteries: [],
        generatedAt: "2026-12-15",
        totalOpenItems: 1,
        metrics: [
          {
            id: "nhg_unlinked",
            label: "Unlinked readings",
            description: "Needs review",
            count: 1,
            severity: "medium",
            category: "Readings",
          },
        ],
      },
    }),
  );
  const nav = admin.getByRole("navigation", { name: "Admin sections" });
  await expect(nav.getByRole("button", { name: "Readings", exact: true })).toHaveCount(0);
  await nav.getByRole("button", { name: "Quality", exact: true }).click();
  await admin.getByRole("button", { name: "Review readings", exact: true }).click();
  await expect(admin.locator(".reading-review-filter-form")).toBeVisible();
});
