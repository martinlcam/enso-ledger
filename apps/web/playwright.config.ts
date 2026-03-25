import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      ...(process.env.PLAYWRIGHT_AUTH_STATE && { testIgnore: [/mvp-flows\.spec\.ts/] }),
    },
    ...(process.env.PLAYWRIGHT_AUTH_STATE
      ? [
          {
            name: "authenticated",
            use: {
              ...devices["Desktop Chrome"],
              storageState: process.env.PLAYWRIGHT_AUTH_STATE,
            },
            testMatch: [/mvp-flows\.spec\.ts/],
          },
        ]
      : []),
  ],
  webServer: {
    command: "bun run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
