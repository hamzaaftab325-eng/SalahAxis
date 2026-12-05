import { expect, test } from "@playwright/test";

test("calendar: native dates, navigation, selection, conversion and layout", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.goto("/islamic-calendar");
  const grid = page.getByRole("table", { name: "Hijri month dates" });
  await expect(grid).toBeVisible({ timeout: 30_000 });
  await expect(grid.locator('[aria-current="date"]')).toHaveCount(1);
  await expect(grid.locator('[aria-pressed="true"]')).toHaveCount(1);
  const workspace = page.getByRole("region", { name: "Calendar workspace" });
  const details = page.getByRole("complementary", {
    name: "Selected day and events",
  });
  const filters = page.getByRole("button", { name: /Month & method/ });
  if (await filters.isVisible()) await filters.click();
  await page.getByLabel("Calendar method").selectOption("MATHEMATICAL");
  await expect(grid).toBeVisible();
  await page.getByLabel("Hijri month", { exact: true }).selectOption("9");
  await page.getByLabel("Hijri year").fill("1445");
  await workspace.getByRole("button", { name: "Go", exact: true }).click();
  await expect(
    workspace.getByRole("heading", { name: "Ramadan 1445 AH", exact: true }),
  ).toBeVisible();
  await expect(grid.getByRole("button")).toHaveCount(30);
  const first = grid.getByRole("button", { name: /^1 Ramadan 1445 AH,/ });
  await expect(first).toHaveAccessibleName(/11 March 2024, Ramadan begins/);
  await first.click();
  await expect(details).toContainText("Ramadan begins — calculated");
  await first.press("ArrowRight");
  await expect(
    grid.getByRole("button", { name: /^2 Ramadan 1445 AH,/ }),
  ).toBeFocused();
  await expect(details).toContainText("2 Ramadan 1445 AH");
  await expect(details).toContainText("No listed events for this day.");

  // Capture an actual native month, not an illustrative screenshot.
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await expect(page.locator(".ic-shell")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(grid).toBeVisible();
      await expect(
        workspace.getByRole("button", { name: "Today" }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const cell = await first.boundingBox();
      expect(cell?.height).toBeGreaterThanOrEqual(44);
      expect(cell?.width).toBeGreaterThanOrEqual(24);
      if (width <= 540) {
        await expect(page.locator(".ic-lunar-art")).toBeHidden();
        const gridBox = await grid.boundingBox();
        const detailsBox = await details.boundingBox();
        expect(detailsBox!.y).toBeGreaterThan(gridBox!.y + gridBox!.height);
      }
      await page.screenshot({
        path: testInfo.outputPath(
          "calendar-" + colorScheme + "-" + width + ".png",
        ),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page.getByLabel("Hijri month", { exact: true }).selectOption("12");
  await workspace.getByRole("button", { name: "Go", exact: true }).click();
  await expect(
    grid.getByRole("button", { name: /^10 Dhu al-Hijjah 1445 AH,/ }),
  ).toHaveAccessibleName(/Eid al-Adha/);
  await workspace.getByRole("button", { name: "Next month" }).click();
  await expect(
    grid.getByRole("button", { name: /^1 Muharram 1446 AH,/ }),
  ).toBeVisible();
  await workspace.getByRole("button", { name: "Previous month" }).click();
  await expect(
    grid.getByRole("button", { name: /^1 Dhu al-Hijjah 1445 AH,/ }),
  ).toBeVisible();
  await workspace.getByRole("button", { name: "Today" }).click();
  await expect(grid.locator('[aria-current="date"]')).toHaveCount(1);

  const converter = page.getByRole("form", { name: "Date converter" });
  await converter.getByLabel("Date", { exact: true }).fill("2024-03-11");
  await converter.getByRole("button", { name: "Convert date" }).click();
  await expect(page.locator(".ic-conversion-result")).toContainText(
    "1 Ramadan 1445 AH",
  );
  await converter.getByLabel("Convert from").selectOption("hToG");
  await converter.getByLabel("Date", { exact: true }).fill("1445-09-01");
  await converter.getByRole("button", { name: "Convert date" }).click();
  await expect(page.locator(".ic-conversion-result")).toContainText(
    "11 March 2024",
  );
  await expect(page.locator(".calendar-notice")).toContainText(
    "follow the masjid",
  );
});

test("calendar: explicit loading, empty and unavailable responses", async ({
  page,
}) => {
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/v1/hToGCalendar/**", async (route) => {
    await gate;
    await route.fulfill({
      json: { status: "calculated", authorityConfirmed: false, rows: [] },
    });
  });
  await page.goto("/islamic-calendar");
  await expect(page.getByText("Loading calculated dates…")).toBeVisible();
  await expect(page.getByRole("button", { name: "Today" })).toBeVisible();
  release();
  await expect(
    page.getByText("No dates returned for this month."),
  ).toBeVisible();
  await page.unroute("**/v1/hToGCalendar/**");
  await page.route("**/v1/hToGCalendar/**", (route) =>
    route.fulfill({
      status: 503,
      json: { status: "unavailable" },
    }),
  );
  await page.getByRole("button", { name: "Today" }).click();
  await expect(
    page.getByText("Calendar unavailable. Try another month or method."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Retry calculation" }),
  ).toBeVisible();
  await expect(
    page.getByRole("table", { name: "Hijri month dates" }),
  ).toHaveCount(0);
});

test("calendar: last-week Today is visible on initial mobile viewport", async ({
  page,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  const response = await request.get(
    "/v1/hToGCalendar/6/1446?calendarMethod=UAQ",
  );
  expect(response.ok()).toBe(true);
  const data = await response.json();
  const last = data.rows.at(-1).gregorian;
  const date = [last.year, last.month, last.day]
    .map((value: number) => String(value).padStart(2, "0"))
    .join("-");
  await page.clock.setFixedTime(new Date(date + "T12:00:00Z"));
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 320, height: 720 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto("/islamic-calendar");
      const grid = page.getByRole("table", { name: "Hijri month dates" });
      const today = grid.locator('[aria-current="date"]');
      await expect(today).toHaveAttribute("aria-pressed", "true");
      const filters = page.getByRole("button", { name: /Month & method/ });
      await expect(filters).toHaveAttribute("aria-expanded", "false");
      await expect(filters).toContainText("Umm al-Qura");
      await expect(page.getByLabel("Calendar method")).toBeHidden();
      expect(await page.evaluate(() => scrollY)).toBe(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      const bounds = await today.boundingBox();
      if (viewport.width === 390) {
        expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height);
      } else {
        const fullRows = grid.locator("tbody tr").filter({
          has: page.getByRole("button"),
        });
        const second = await fullRows.nth(1).boundingBox();
        expect(second!.y + second!.height).toBeLessThanOrEqual(viewport.height);
      }
      for (const name of ["Previous month", "Today", "Next month"]) {
        const control = page.getByRole("button", { name, exact: true });
        await expect(control).toBeInViewport();
      }
      await page.screenshot({
        path: testInfo.outputPath(
          "initial-" + colorScheme + "-" + viewport.width + ".png",
        ),
        animations: "disabled",
      });
      await filters.click();
      await expect(page.getByLabel("Calendar method")).toBeVisible();
      await expect(
        page.getByLabel("Hijri month", { exact: true }),
      ).toBeVisible();
      await expect(page.getByLabel("Hijri year")).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({
        path: testInfo.outputPath(
          "filters-" + colorScheme + "-" + viewport.width + ".png",
        ),
        animations: "disabled",
      });
      await filters.click();
      await expect(page.locator(".ic-events-empty")).toBeHidden();
    }
  }
});
