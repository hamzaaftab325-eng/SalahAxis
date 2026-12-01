import { existsSync } from "node:fs";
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

test("geographic release is readable in the production build", async ({
  request,
}) => {
  test.skip(!existsSync("generated/geography/boundaries/manifest.json"));
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({
    status: "ok",
    phase: 4,
    geographyEngine: "0.4.0",
    geography: {
      data: "verified",
      boundaryVersion: "2026f",
      citySnapshot: "2026-12-01",
      ruleReference: "2026f",
      timezoneRules: "2026f",
      cuba2026fProbe: "passed",
    },
    calculationServices: "not-available",
  });
});
