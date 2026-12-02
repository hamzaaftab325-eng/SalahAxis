import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("root displays the approved homepage structure and preserves the design system", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: /The rhythm of your day/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Today’s Prayer Times" }),
  ).toBeVisible();
  await expect(page.locator(".lp-prayer-tile")).toHaveCount(6);
  await expect(
    page.getByRole("heading", { name: "Independent by design." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Design System", exact: true }),
  ).toHaveAttribute("href", "/design-system");
  await page.goto("/design-system");
  await expect(
    page.getByRole("heading", { name: "Designed with intention." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Why your masjid’s date may differ by a day",
    }),
  ).toBeVisible();
  await expect(
    page
      .locator(".calendar-notice")
      .getByText("follow the masjid you pray at", { exact: false }),
  ).toBeVisible();
});

test("health reports service status", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({
    service: "SalahAxis",
    apiContract: "1.0.0-candidate.1",
    authorityConfirmed: false,
  });
});

test("geographic release is readable in the production build", async ({
  request,
}) => {
  test.skip(
    !existsSync("generated/geography/boundaries/manifest.json") ||
      !existsSync("generated/calendar/uaq.json"),
  );
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  expect(await response.json()).toMatchObject({
    status: "ok",
    phase: 7,
    qiblaEngine: "0.6.0",
    islamicContent: {
      qiblaProbe: "passed",
      namesEngine: "verified",
      namesDataset: "review-pending",
      adhanAudio: "technically-verified",
      authorityReview: "pending",
      publicContent: "not-available",
      evidenceScope: "recorded-research-not-live-assets",
    },
    calendarEngine: "0.5.0",
    calendar: {
      data: "verified",
      methods: {
        MATHEMATICAL: "verified",
        UAQ: "verified",
        HJCoSA: "deferred",
        DIYANET: "deferred",
      },
      ramadanProbe: "passed",
      authorityReview: "pending",
    },
    calculationServices: "native-candidate",
    geographyEngine: "0.4.0",
    geography: {
      data: "verified",
      boundaryVersion: "2026f",
      citySnapshot: "2026-12-01",
      ruleReference: "2026f",
      timezoneRules: "2026f",
      cuba2026fProbe: "passed",
    },
  });
});

test("data notices reflect the limited production release", async ({
  page,
}) => {
  await page.goto("/data-notices");
  await expect(
    page.getByText("Public coordinate and supported city calculations", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("external address geocoding remains gated", {
      exact: false,
    }),
  ).toBeVisible();
});
