import { test, expect } from "@playwright/test";

/**
 * MVP Implementation Plan (enso_ledger_mvp_implementation_c4a9e9ee.plan.md)
 * Run with PLAYWRIGHT_AUTH_STATE=e2e/.auth/user.json (see e2e/README.md).
 */
const hasAuth = !!process.env.PLAYWRIGHT_AUTH_STATE;

test.describe("MVP Phase 2.1 – Dashboard", () => {
  test("dashboard shows when authenticated", async ({ page }) => {
    test.skip(!hasAuth, "Set PLAYWRIGHT_AUTH_STATE to run authenticated tests");
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: /Dashboard/i })).toBeVisible();
    await expect(page.getByText(/Your Groups|You Owe|Owed to You/i)).toBeVisible();
  });
});

test.describe("MVP Phase 2.2 – Groups (create → group detail)", () => {
  test("create new group navigates to group detail page", async ({ page }) => {
    test.skip(!hasAuth, "Set PLAYWRIGHT_AUTH_STATE to run authenticated tests");
    await page.goto("/groups");
    await expect(page).toHaveURL(/\/groups/);
    await page.getByRole("button", { name: /Create New Group|Create group/i }).first().click();
    await expect(page.getByRole("dialog").getByRole("heading", { name: /Create New Group/i })).toBeVisible();
    await page.getByPlaceholder(/e.g., Roommates/i).fill("E2E Test Group " + Date.now());
    await page.getByRole("button", { name: /^Create Group$/i }).click();
    await expect(page).toHaveURL(/\/groups\/[a-zA-Z0-9_-]+$/);
    await expect(page.getByText(/E2E Test Group/)).toBeVisible();
  });
});

test.describe("MVP Phase 2.2 – Group detail", () => {
  test("group detail has Add Expense and balance section", async ({ page }) => {
    test.skip(!hasAuth, "Set PLAYWRIGHT_AUTH_STATE to run authenticated tests");
    await page.goto("/groups");
    const createBtn = page.getByRole("button", { name: /Create New Group|Create group/i }).first();
    await createBtn.click();
    await page.getByPlaceholder(/e.g., Roommates/i).fill("Detail Test Group");
    await page.getByRole("button", { name: /^Create Group$/i }).click();
    await expect(page).toHaveURL(/\/groups\/.+/);
    await expect(
      page.getByRole("link", { name: /Add Expense/i }).or(page.getByRole("button", { name: /Add Expense/i }))
    ).toBeVisible();
    await expect(page.getByText(/Expenses|Your Balance|Settled/i)).toBeVisible();
  });
});

test.describe("MVP Phase 2.3 – Expenses", () => {
  test("add expense page has group selector and form", async ({ page }) => {
    test.skip(!hasAuth, "Set PLAYWRIGHT_AUTH_STATE to run authenticated tests");
    await page.goto("/expenses/new");
    await expect(page.getByRole("heading", { name: /Add Expense/i })).toBeVisible();
    await expect(page.getByText(/Group|Description|Amount|Create Expense|Create a group/i)).toBeVisible();
  });
});
