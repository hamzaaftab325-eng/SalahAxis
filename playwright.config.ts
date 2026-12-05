import { defineConfig, devices } from "@playwright/test";

const premium = /prayer-times-premium\.spec\.ts$/;
const calendar = /islamic-calendar\.spec\.ts$/;

export default defineConfig({
  testDir: "./tests/e2e",
  projects: [
    {
      name: "chromium",
      testIgnore: [premium, calendar],
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3000" },
    },
    {
      name: "mobile",
      testIgnore: [premium, calendar],
      use: { ...devices["Pixel 7"], baseURL: "http://127.0.0.1:3001" },
    },
    {
      name: "chromium-premium",
      testMatch: premium,
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3002" },
    },
    {
      name: "mobile-premium",
      testMatch: premium,
      use: { ...devices["Pixel 7"], baseURL: "http://127.0.0.1:3003" },
    },
    {
      name: "chromium-calendar",
      testMatch: calendar,
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3004" },
    },
    {
      name: "mobile-calendar",
      testMatch: calendar,
      use: { ...devices["Pixel 7"], baseURL: "http://127.0.0.1:3005" },
    },
  ],
  // Isolate premium and calendar journeys from shared weighted request budgets.
  // Every local instance retains the same production admission policy.
  webServer: [3000, 3001, 3002, 3003, 3004, 3005].map((port) => ({
    command: `pnpm start --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
  })),
});
