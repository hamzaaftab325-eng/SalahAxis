import { expect, test } from "@playwright/test";

test("status dashboard renders the actual API response and raw JSON link", async ({
  page,
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.headers()["content-type"]).toContain("application/json");
  const health = await response.json();
  await page.goto("/status");
  await expect(
    page.getByRole("heading", { name: "API status", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: health.status === "ok" ? "Service healthy" : "Service degraded",
    }),
  ).toBeVisible();
  await expect(
    page.getByText(health.geographyEngine, { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Calendar data & methods" }),
  ).toBeVisible();
  await expect(
    page.getByText(health.calendarEngine, { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Qibla & Islamic content" }),
  ).toBeVisible();
  await expect(
    page.getByText(health.qiblaEngine, { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Names dataset", { exact: true })).toBeVisible();
  await expect(page.getByText("review-pending", { exact: true })).toBeVisible();
  await expect(
    page.getByText("technically-verified", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("HJCoSA", { exact: true })).toBeVisible();
  await expect(page.getByText("Diyanet", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /Raw JSON/ })).toHaveAttribute(
    "href",
    "/api/health",
  );
  await expect(
    page.getByText(
      health.calculationServices === "native-candidate"
        ? "Native API candidate"
        : health.calculationServices,
      { exact: true },
    ),
  ).toBeVisible();
  await page.getByText("View formatted JSON", { exact: true }).click();
  await expect(page.locator(".status-json pre")).toContainText(
    health.geography.ruleSha256,
  );
  await expect(page.locator(".status-json pre")).toContainText(
    JSON.stringify({ calculationServices: health.calculationServices }, null, 2)
      .split("\n")[1]!
      .trim(),
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(
    page.getByRole("heading", {
      name: health.status === "ok" ? "Service healthy" : "Service degraded",
    }),
  ).toBeVisible();
});

test("failed status request does not display a healthy or cached result", async ({
  page,
}) => {
  await page.route("**/api/health", (route) => route.abort());
  await page.goto("/status");
  await expect(
    page.getByRole("heading", { name: "Health unavailable" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Service healthy" }),
  ).toHaveCount(0);
  await page.unroute("**/api/health");
  await page.getByRole("button", { name: "Refresh status" }).click();
  await expect(
    page.getByRole("heading", { name: /Service (healthy|degraded)/ }),
  ).toBeVisible();
});
