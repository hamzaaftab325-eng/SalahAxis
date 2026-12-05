import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import {
  names,
  displayTime,
  captureSchedule,
  assertSchedule,
  type ApiRow,
} from "./prayer-test-helpers";

test("Lahore Hanafi 24-hour Hijri monthly export uses native timings", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const initial = captureSchedule(page);
  await page.goto("/prayer-times");
  await assertSchedule(page, initial, "Asia/Karachi");
  await expect(
    page.getByRole("button", { name: /Change city: Islamabad/ }),
  ).toBeVisible();

  await page.locator("#preferences > summary").click();
  await page
    .getByRole("group", { name: "Asr calculation" })
    .getByRole("button", { name: "Hanafi" })
    .click();
  await page
    .getByRole("group", { name: "Time format" })
    .getByRole("button", { name: "24-hour", exact: true })
    .click();
  const adjusted = captureSchedule(page);
  await page.getByRole("button", { name: "Apply settings" }).click();
  await assertSchedule(page, adjusted, "Asia/Karachi", "24");

  await page.getByRole("button", { name: /Change city:/ }).click();
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker.getByLabel("Country or territory")).toHaveValue("PK");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await expect(
    picker.getByRole("combobox", { name: "City", exact: true }),
  ).toHaveCount(0);
  await expect(
    picker.getByRole("button", { name: "Apply location" }),
  ).toBeDisabled();
  await picker.getByLabel("Search city").fill("Lahore");
  const city = picker.getByRole("radio", { name: /^Lahore\b/ }).first();
  await expect(city).toBeEnabled();
  await city.check();
  await expect(city).toBeChecked();
  const lahore = captureSchedule(page);
  await picker.getByRole("button", { name: "Apply location" }).click();
  await expect(
    page.getByRole("button", { name: "Change city: Lahore, Pakistan" }),
  ).toBeVisible();
  await assertSchedule(page, lahore, "Asia/Karachi", "24");

  await page.getByRole("button", { name: "Hijri", exact: true }).click();
  const monthly = page.waitForResponse(
    (response) =>
      /\/v1\/hijriCalendar(?:ByCity)?\/\d{4}\/\d{1,2}$/.test(
        new URL(response.url()).pathname,
      ) && response.ok(),
  );
  await page.getByRole("button", { name: "Monthly", exact: true }).click();
  const month: { rows: ApiRow[] } = await (await monthly).json();
  expect(month.rows.length).toBeGreaterThanOrEqual(29);
  expect(month.rows.length).toBeLessThanOrEqual(30);
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(
    month.rows.length,
  );
  const downloaded = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const file = await (await downloaded).path();
  if (!file) throw Error("CSV download unavailable");
  const csv = await readFile(file, "utf8");
  expect(csv).toContain('"Lahore, Pakistan","Asia/Karachi"');
  expect(csv).toContain('"Asr convention","1"');
  expect(csv).toContain(
    '"Gregorian date","Calculated Hijri date","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha","Status"',
  );
  expect(csv).toContain(
    names
      .map((name) => `"${displayTime(month.rows[0]!.timings[name], "24")}"`)
      .join(","),
  );
  expect(csv.trim().split(/\r?\n/)).toHaveLength(month.rows.length + 5);
});

test("premium planner captures the complete page and arrived footer in both themes", async ({
  page,
}, info) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/prayer-times");
  await expect(page.locator(".pt-prayer-row time").first()).toHaveText(
    /\d{2}:\d{2}/,
    { timeout: 20000 },
  );
  for (const theme of ["light", "dark"] as const) {
    if (theme === "dark") {
      await page
        .getByRole("button", { name: "Dark mode", exact: true })
        .click();
    }
    await expect(page.locator(".pt-shell")).toHaveAttribute(
      "data-theme",
      theme,
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator(".pt-education-art img").scrollIntoViewIfNeeded();
      await page
        .locator(".pt-education-art img")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.locator(".sa-footer-paper").scrollIntoViewIfNeeded();
      await expect(page.locator(".sa-site-footer")).toHaveAttribute(
        "data-paper-arrived",
        "true",
      );
      await expect(page.locator(".sa-footer-wordmark")).toBeVisible();
      await page.locator(".sa-footer-paper").screenshot({
        path: info.outputPath(`premium-footer-${theme}-${width}.png`),
        animations: "disabled",
      });
      await page.evaluate(async () => {
        await document.fonts.ready;
        window.scrollTo(0, 0);
      });
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      await page.screenshot({
        path: info.outputPath(`premium-prayer-times-${theme}-${width}.png`),
        animations: "disabled",
        fullPage: true,
      });
    }
  }
});
