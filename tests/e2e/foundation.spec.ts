import { expect, test } from "@playwright/test";

test("foundation displays calendar guidance without fake timings", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Faith. Time. Precision." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Why your masjid’s date may differ by a day",
    }),
  ).toBeVisible();
  await expect(
    page.getByText("follow the masjid you pray at", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /View API health/ }),
  ).toHaveAttribute("href", "/api/health");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("health reports service status", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({
    service: "SalahAxis",
    calculationServices: "not-available",
  });
});
