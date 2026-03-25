import { test, expect } from "@playwright/test";

/**
 * MVP Plan Phase 1.3 – Authentication: sign-in page, protected routes.
 */
test.describe("Auth and protected routes", () => {
  test("root shows landing or redirects to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/(sign-in)?$/);
    await expect(page.getByRole("heading", { name: /Enso Ledger/i })).toBeVisible();
  });

  test("dashboard redirects to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("groups redirects to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/groups");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("group detail redirects to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/groups/some-id");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("add expense redirects to sign-in when not authenticated", async ({ page }) => {
    await page.goto("/expenses/new");
    await expect(page).toHaveURL(/\/sign-in/);
  });

  test("sign-in page shows Enso Ledger and email form", async ({ page }) => {
    await page.goto("/sign-in");
    await expect(page.getByRole("heading", { name: /Enso Ledger/i })).toBeVisible();
    await expect(page.getByText(/Sign in with your email/i)).toBeVisible();
    const emailInput = page.getByRole("textbox", { name: /email/i });
    await expect(emailInput).toBeVisible();
    await expect(page.getByRole("button", { name: /Send magic link|Sign in|Continue|Submit/i })).toBeVisible();
  });
});
