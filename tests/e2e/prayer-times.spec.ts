import { expect, test } from "@playwright/test";

test("dedicated prayer page renders live timings and calendar controls", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/prayer-times");
  await expect(page).toHaveTitle(/Prayer Times Today/);
  await expect(
    page.getByRole("heading", { name: "Today’s prayer times" }),
  ).toBeVisible();
  await expect(
    page.locator(".pt-prayer-row").first().locator("time"),
  ).toHaveText(/\d{2}:\d{2} (AM|PM)/, { timeout: 20000 });
  await expect(page.locator(".pt-countdown time")).toHaveText(
    /\d{2}:\d{2}:\d{2}/,
  );
  await expect(page.locator(".pt-prayer-row")).toHaveCount(6);
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(7, {
    timeout: 20000,
  });
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(1);
  await page.getByRole("button", { name: "Monthly", exact: true }).click();
  await expect
    .poll(() => page.locator(".pt-table-scroll tbody tr").count())
    .toBeGreaterThanOrEqual(28);
  await page.getByRole("button", { name: "Hijri", exact: true }).click();
  await expect(page.getByLabel("Hijri year")).toBeVisible();
  await expect
    .poll(() => page.locator(".pt-table-scroll tbody tr").count())
    .toBeGreaterThanOrEqual(29);
  await page.getByRole("button", { name: "Gregorian", exact: true }).click();
  await page.getByRole("button", { name: "Weekly", exact: true }).click();
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(7);
  await page.getByLabel("Time format").selectOption("24");
  await page.getByRole("button", { name: "Apply settings" }).click();
  await expect(
    page.locator(".pt-prayer-row").first().locator("time"),
  ).toHaveText(/^\d{2}:\d{2}$/);
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(7);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toMatch(
    /^salahaxis-prayer-times-/,
  );
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(
    page.getByText("Preferences saved on this device", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await page.getByRole("button", { name: "Load saved preferences" }).click();
  await expect(page.getByLabel("Time format")).toHaveValue("24");
  await page.getByLabel(/Change location:/).click();
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker.getByLabel("Country or territory")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Country or territory").selectOption("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Search city").fill("London");
  const city = picker.getByLabel("City", { exact: true });
  await expect(city).toBeEnabled();
  const value = await city
    .getByRole("option", { name: /^London\b/ })
    .first()
    .getAttribute("value");
  if (!value) throw Error("London missing");
  await city.selectOption(value);
  await picker.getByRole("button", { name: "Apply location" }).click();
  await expect(
    page.getByLabel("Change location: London, United Kingdom"),
  ).toBeVisible();
  await expect(
    page.locator(".pt-prayer-row").first().locator("time"),
  ).toHaveText(/^\d{2}:\d{2}$/, { timeout: 20000 });
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width === 1440 || width === 390) {
      await page.locator(".pt-education-art img").scrollIntoViewIfNeeded();
      await page
        .locator(".pt-education-art img")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: testInfo.outputPath("prayer-times-light-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect(page.locator(".pt-shell")).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: testInfo.outputPath("prayer-times-dark-320.png"),
    fullPage: true,
    animations: "disabled",
  });
});

test("prayer page is discoverable without replacing the homepage dashboard", async ({
  page,
}) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Main navigation" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await menu.getByText("Prayer Times", { exact: true }).click();
  await menu.getByRole("link", { name: "Prayer Times planner" }).click();
  await expect(page).toHaveURL(/\/prayer-times$/);
});
