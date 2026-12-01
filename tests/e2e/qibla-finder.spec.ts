import { expect, test } from "@playwright/test";

test("Qibla finder supports manual coordinates and true heading", async ({ page }) => {
  await page.goto("/qibla");
  await expect(page.getByRole("heading", { name: "Find the Qibla" })).toBeVisible();
  await page.getByLabel("Latitude", { exact: true }).fill("33.6844");
  await page.getByLabel("Longitude", { exact: true }).fill("73.0479");
  await page.getByRole("button", { name: "Calculate Qibla" }).click();
  await expect(page.getByText("255.91° · WSW", { exact: true })).toBeVisible();
  await page.getByLabel("Optional true-north heading (degrees)").fill("270");
  await expect(page.getByText("Turn 14.09° left from your entered heading.")).toBeVisible();
  await page.getByLabel("Latitude", { exact: true }).fill("90");
  await page.getByRole("button", { name: "Calculate Qibla" }).click();
  await expect(page.getByText("A unique bearing is unavailable at this location.")).toBeVisible();
});
