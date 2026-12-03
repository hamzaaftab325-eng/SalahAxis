import { expect, test } from "@playwright/test";

const routes = ["/api-viewer", "/status", "/data-notices"];

test("technical routes share the product shell and appearance preferences", async ({
  page,
}, testInfo) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  for (const route of routes) {
    await page.goto(route);
    const shell = page.locator(".sa-product-shell");
    await expect(shell).toHaveAttribute("data-theme", "dark");
    await expect(shell.locator("main")).toHaveCount(1);
    await expect(shell.locator(".sa-site-header")).toHaveCount(1);
    await expect(shell.locator(".sa-site-footer")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    for (const theme of ["dark", "light"] as const) {
      await page.setViewportSize({ width: 1440, height: 900 });
      if (theme === "light") {
        await page
          .getByRole("button", { name: "Light mode", exact: true })
          .click();
      }
      await expect(shell).toHaveAttribute("data-theme", theme);
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        if (width === 390 || width === 1440) {
          await page.screenshot({
            path: testInfo.outputPath(
              `${route.slice(1)}-${theme}-${width}.png`,
            ),
            animations: "disabled",
            fullPage: true,
          });
        }
      }
    }
    await page.getByRole("button", { name: "Use system appearance" }).click();
  }
});

test("API Explorer preserves public request validation and JSON controls", async ({
  page,
}) => {
  await page.route("**/v1/methods", (route) =>
    route.fulfill({ json: { code: 200, data: {} } }),
  );
  await page.goto("/api-viewer?request=%2Fv1%2Fmethods");
  const endpoint = page.getByLabel("GET endpoint");
  const send = page.getByRole("button", { name: "Send request" });
  await expect(page.getByText("HTTP 200")).toBeVisible();
  await expect(page.getByLabel("API response")).toContainText('"code": 200');
  await page.getByRole("button", { name: "Compact JSON" }).click();
  await expect(page.getByLabel("API response")).toContainText('"code":200');
  await endpoint.fill("/v1/methods?token=secret");
  await expect(send).toBeDisabled();
  await endpoint.fill("/v1/methods");
  await expect(send).toBeEnabled();
  await send.click();
  await expect(page.getByText("HTTP 200")).toBeVisible();
});

test("status rejects malformed health data and supports retry", async ({
  page,
}) => {
  await page.route("**/api/health", (route) =>
    route.fulfill({ json: { service: "SalahAxis", status: "ok" } }),
  );
  await page.goto("/status");
  await expect(
    page.getByRole("heading", { name: "Health unavailable" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(
    page.getByRole("heading", { name: "Health unavailable" }),
  ).toBeVisible();
});

test("data notices retain source attribution and dataset links", async ({
  page,
}) => {
  await page.goto("/data-notices");
  for (const heading of [
    "Timezone boundaries",
    "City data",
    "Civil time",
    "Calendar data",
    "Islamic content research",
    "Design system software",
  ]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
  await expect(
    page.getByRole("link", { name: "Download licensed geographic datasets" }),
  ).toHaveAttribute("href", /geography-data-2026f-20261201$/);
  await expect(page.getByRole("link", { name: "ODbL 1.0" })).toBeVisible();
});
