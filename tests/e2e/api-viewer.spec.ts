import { expect, test } from "@playwright/test";

test("API viewer preserves native JSON and rejects external or credential-bearing requests", async ({
  page,
}) => {
  await page.goto("/api-viewer?request=%2Fv1%2Fmethods");
  await expect(page.getByText("HTTP 200", { exact: true })).toBeVisible();
  await expect(page.getByLabel("API response")).toContainText("Karachi");
  await page.getByRole("button", { name: "Compact JSON" }).click();
  await expect(
    page.getByRole("button", { name: "Pretty print" }),
  ).toBeVisible();
  await page.getByLabel("GET endpoint").fill("https://example.com");
  await expect(
    page.getByRole("button", { name: "Send request" }),
  ).toBeDisabled();
  await page.getByLabel("GET endpoint").fill("/v1/methods?apiKey=example");
  await expect(
    page.getByRole("button", { name: "Send request" }),
  ).toBeDisabled();
});
