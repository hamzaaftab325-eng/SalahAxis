import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3000" },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], baseURL: "http://127.0.0.1:3001" },
    },
  ],
  // Separate local server instances keep each browser project's request budget
  // independent without changing or bypassing the production admission policy.
  webServer: [3000, 3001].map((port) => ({
    command: `pnpm start --hostname 127.0.0.1 --port ${port}`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 60_000,
  })),
});
