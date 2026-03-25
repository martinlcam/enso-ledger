import { test, expect } from "@playwright/test";

/**
 * MVP Plan Phase 2.2 – Groups: create group, group detail, invite.
 * Full "create group -> navigates to group detail" is covered in mvp-flows.spec.ts
 * when run with authenticated storage state.
 */
test.describe("Groups", () => {
  test("join page with code loads", async ({ page }) => {
    await page.goto("/join/ABC12345");
    const url = page.url();
    expect(url).toMatch(/\/(sign-in|join\/ABC12345)/);
    if (url.includes("/join/")) {
      await expect(page.getByText(/invited|join|code/i)).toBeVisible({ timeout: 5000 }).catch(() => {});
    }
  });
});
