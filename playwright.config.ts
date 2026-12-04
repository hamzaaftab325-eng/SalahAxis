import { defineConfig, devices } from "@playwright/test";

const premium = /prayer-times-premium\.spec\.ts$/;

export default defineConfig({
  testDir: "./tests/e2e",
  projects: [
    {
      name: "chromium",
      testIgnore: premium,
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3000" },
    },
    {
      name: "mobile",
      testIgnore: premium,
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
  ],
  // Isolate the premium journeys from the existing weighted request budgets.
  // All four local instances retain the same production admission policy.
  webServer: [3000, 3001, 3002, 3003].map((port) => ({
    command: `pnpm start --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
  })),
});
