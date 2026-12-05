import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  names,
  type ApiRow,
  type ApiNext,
  pad,
  wallMinutes,
  displayTime,
  captureSchedule,
  assertSchedule,
} from "./prayer-test-helpers";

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
  await expect(page.locator("#preferences")).toHaveJSProperty("open", false);
  await expect(page.locator(".pt-solar-prayers li")).toHaveCount(5);
  await expect(page.locator(".pt-solar-track svg")).toBeVisible();
  await expect(page.locator(".pt-method-disclosure")).toHaveJSProperty(
    "open",
    false,
  );
  await expect(page.locator(".pt-tools-grid .pt-tool")).toHaveCount(4);
  const extra = page.locator("#additional");
  await expect(extra).toHaveJSProperty("open", false);
  await extra.getByText("Additional time markers", { exact: true }).click();
  await expect(extra).toHaveJSProperty("open", true);
  await expect(extra.locator("article")).toHaveCount(4);
  await expect(extra.getByRole("heading", { name: "Imsak" })).toBeVisible();
  await expect(
    extra.getByRole("heading", { name: "Islamic midnight" }),
  ).toBeVisible();
  await extra.getByText("Additional time markers", { exact: true }).click();
  await expect(
    page.locator(".pt-prayer-row").filter({ hasText: "Sunrise" }),
  ).toContainText("Solar event");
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
  await page.locator("#preferences > summary").click();
  await page
    .getByRole("group", { name: "Time format" })
    .getByRole("button", { name: "24-hour", exact: true })
    .click();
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
  await page.getByText("Saved preferences and reset", { exact: true }).click();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await expect(
    page.getByText("Preferences saved on this device", { exact: false }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset to defaults" }).click();
  await page.getByRole("button", { name: "Load saved preferences" }).click();
  await expect(
    page
      .getByRole("group", { name: "Time format" })
      .getByRole("button", { name: "24-hour", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: /Change city:/ }).click();
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker.getByLabel("Country or territory")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Country or territory").selectOption("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Search city").fill("London");
  const city = picker.getByRole("radio", { name: /^London\b/ }).first();
  await expect(city).toBeEnabled();
  await city.check();
  await expect(city).toBeChecked();
  await picker.getByRole("button", { name: "Apply location" }).click();
  await expect(
    page.getByRole("button", { name: "Change city: London, United Kingdom" }),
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
  await menu.getByText("Tools", { exact: true }).click();
  await menu.getByRole("link", { name: /Prayer Times Plan daily/ }).click();
  await expect(page).toHaveURL(/\/prayer-times$/);
});

test("timetable distinguishes unresolved date, failed calculation, retry and invalid range", async ({
  page,
}) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  let fail = true;
  await page.route(/\/v1\/nextPrayer(?:ByCity)?\?/, async (route) => {
    if (!fail) {
      await route.continue();
      return;
    }
    await held;
    await route.fulfill({ status: 503, json: {} });
  });
  const table = page.locator(".pt-timetable");
  const warning = table.getByText("Choose a valid date range", {
    exact: false,
  });
  try {
    await page.goto("/prayer-times");
    await expect(
      table.getByText("Resolving location and local date…"),
    ).toBeVisible();
    await expect(warning).toHaveCount(0);
    await expect(
      table.getByRole("button", { name: "Download CSV" }),
    ).toBeDisabled();
    await expect(table.locator(".pt-table-scroll")).toHaveAttribute(
      "aria-busy",
      "true",
    );
  } finally {
    release();
  }
  await expect(
    table.getByRole("button", { name: "Retry local calculation" }),
  ).toBeVisible();
  await expect(warning).toHaveCount(0);
  fail = false;
  await table.getByRole("button", { name: "Retry local calculation" }).click();
  await expect(table.locator("tbody tr")).toHaveCount(7, { timeout: 20000 });

  let failRange = true;
  await page.route(/\/v1\/calendar(?:ByCity)?\/from\//, async (route) => {
    if (failRange) await route.fulfill({ status: 503, json: {} });
    else await route.continue();
  });
  await table.getByRole("button", { name: "Today", exact: true }).click();
  await expect(
    table.getByRole("button", { name: "Retry timetable" }),
  ).toBeVisible();
  await expect(warning).toHaveCount(0);
  await expect(table.locator("tbody tr")).toHaveCount(0);
  failRange = false;
  await table.getByRole("button", { name: "Retry timetable" }).click();
  await expect(table.locator("tbody tr")).toHaveCount(1);

  await table.getByRole("button", { name: "Custom range" }).click();
  await table.getByLabel("Start date").fill("2026-12-03");
  await table.getByLabel("End date").fill("2026-12-02");
  await expect(warning).toBeVisible();
  await expect(
    table.getByRole("button", { name: "Download CSV" }),
  ).toBeDisabled();
  await expect(table.locator("tbody tr")).toHaveCount(0);
  await table.getByLabel("End date").fill("2026-12-04");
  await expect(table.locator("tbody tr")).toHaveCount(2, { timeout: 20000 });
  await expect(warning).toHaveCount(0);
  await table.getByLabel("Start date").fill("");
  await expect(warning).toBeVisible();
});

async function pauseNextPrayer(page: Page) {
  let release!: () => void;
  const hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  const pattern = /\/v1\/nextPrayer(?:ByCity)?\?/;
  await page.route(
    pattern,
    async (route) => {
      await hold;
      await route.continue();
    },
    { times: 1 },
  );
  return release;
}
async function assertCleared(page: Page) {
  await expect(page.locator(".pt-prayer-row time")).toHaveText(
    names.map(() => "—"),
  );
  await expect(page.locator(".pt-countdown time")).toHaveText("—:—:—");
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Download CSV" }),
  ).toBeDisabled();
}

test("native daily, weekly, Asr, location, Ramadan and CSV remain consistent", async ({
  page,
}) => {
  const initial = captureSchedule(page);
  await page.goto("/prayer-times");
  const standard = await assertSchedule(page, initial, "Asia/Karachi");
  await page.locator("#preferences > summary").click();
  await page
    .getByRole("group", { name: "Asr calculation" })
    .getByRole("button", { name: "Hanafi" })
    .click();
  const resumeMethod = await pauseNextPrayer(page);
  const hanafi = captureSchedule(page);
  try {
    await page.getByRole("button", { name: "Apply settings" }).click();
    await assertCleared(page);
  } finally {
    resumeMethod();
  }
  const adjusted = await assertSchedule(page, hanafi, "Asia/Karachi");
  expect(wallMinutes(adjusted.daily.timings.Asr)).toBeGreaterThan(
    wallMinutes(standard.daily.timings.Asr),
  );
  const change = page.getByRole("button", { name: /Change city:/ });
  await change.focus();
  await page.keyboard.press("Enter");
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
  await expect(change).toBeFocused();
  await change.click();
  await expect(picker.getByLabel("Country or territory")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Country or territory").selectOption("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Search city").fill("London");
  const city = picker.getByRole("radio", { name: /^London\b/ }).first();
  await expect(city).toBeEnabled();
  await city.check();
  await expect(city).toBeChecked();
  const resumeCity = await pauseNextPrayer(page);
  const london = captureSchedule(page);
  try {
    await picker.getByRole("button", { name: "Apply location" }).click();
    await assertCleared(page);
  } finally {
    resumeCity();
  }
  const switched = await assertSchedule(page, london, "Europe/London");
  const downloadEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  const download = await downloadEvent;
  const path = await download.path();
  if (!path) throw Error("CSV download unavailable");
  const csv = await readFile(path, "utf8");
  expect(csv).toContain('"London, United Kingdom","Europe/London"');
  expect(csv).toContain('"Calculation method","3","Asr convention","1"');
  expect(csv).toContain(
    '"Gregorian date","Calculated Hijri date","Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha","Status"',
  );
  expect(csv).toContain(
    switched.expected.map((value) => `"${value}"`).join(","),
  );
  expect(csv.trim().split(/\r?\n/)).toHaveLength(12);

  const monthly = page.waitForResponse(
    (r) =>
      /\/v1\/calendar(?:ByCity)?\/\d{4}\/\d{1,2}$/.test(
        new URL(r.url()).pathname,
      ) && r.ok(),
  );
  await page.getByRole("button", { name: "Monthly", exact: true }).click();
  const month: { rows: ApiRow[] } = await (await monthly).json();
  expect(month.rows.length).toBeGreaterThanOrEqual(28);
  expect(month.rows.length).toBeLessThanOrEqual(31);
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(
    month.rows.length,
  );
  const ramadan = page.waitForResponse(
    (r) =>
      /\/v1\/hijriCalendar(?:ByCity)?\/\d{4}\/9$/.test(
        new URL(r.url()).pathname,
      ),
  );
  await page.getByRole("button", { name: "Hijri", exact: true }).click();
  await page.getByLabel("Hijri month").selectOption("9");
  const ramadanResponse = await ramadan;
  expect(ramadanResponse.status(), "Ramadan timetable response").toBe(200);
  const calculated: { rows: ApiRow[] } = await ramadanResponse.json();
  expect(calculated.rows.length).toBeGreaterThanOrEqual(29);
  expect(calculated.rows.length).toBeLessThanOrEqual(30);
  await expect(page.locator(".pt-table-scroll tbody tr")).toHaveCount(
    calculated.rows.length,
  );
  await expect(page.locator(".pt-table-scroll tbody tr").first()).toContainText(
    "Ramadan",
  );
  if (await page.locator(".pt-table-scroll").isVisible()) {
    await expect(
      page.getByRole("columnheader", { name: "Calculated Hijri date" }),
    ).toBeVisible();
  } else {
    await expect(page.locator(".pt-day-card").first()).toContainText(
      "Calculated Hijri",
    );
  }
});

test("the mobile countdown reserves room for the local clock while loading", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 412, height: 839 });
  const resume = await pauseNextPrayer(page);
  const clock = page.locator(".pt-countdown-top span").last();
  const schedule = page.locator(".pt-schedule");
  let loadingTop: number | undefined;
  try {
    await page.goto("/prayer-times");
    await expect(clock).toHaveText("— · local time");
    await expect(page.locator(".pt-countdown")).toHaveAttribute(
      "aria-busy",
      "true",
    );
    await expect(
      page.locator('.pt-prayer-row[data-state="loading"]'),
    ).toHaveCount(6);
    await expect(
      page.locator(".pt-row-status").filter({ hasText: "Unavailable" }),
    ).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    loadingTop = (await schedule.boundingBox())?.y;
  } finally {
    resume();
  }
  await expect(clock).toHaveText(/\d{2}:\d{2}:\d{2}/);
  await expect(page.locator(".pt-countdown")).toHaveAttribute(
    "aria-busy",
    "false",
  );
  await expect(page.locator(".pt-prayer-row time").first()).toHaveText(
    /\d{2}:\d{2}/,
  );
  expect(loadingTop).toBeDefined();
  expect((await schedule.boundingBox())!.y).toBeCloseTo(loadingTop!, 0);
});

test("desktop planner geometry stays stable when native timings arrive", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  const resume = await pauseNextPrayer(page);
  const selectors = [
    ".pt-countdown time",
    ".pt-schedule",
    ".pt-applied-settings",
    ".pt-today .sa-site-feedback",
    ".pt-today .pt-notice",
  ];
  const measure = () =>
    page.evaluate((targets) => {
      return targets.map((selector) => {
        const rect = document.querySelector(selector)!.getBoundingClientRect();
        return { selector, top: rect.top, height: rect.height };
      });
    }, selectors);
  let before: Awaited<ReturnType<typeof measure>>;
  try {
    await page.goto("/prayer-times");
    await expect(page.locator(".pt-today .sa-site-feedback")).toHaveAttribute(
      "data-tone",
      "loading",
    );
    await page.evaluate(() => document.fonts.ready);
    before = await measure();
  } finally {
    resume();
  }
  await expect(page.locator(".pt-today .sa-site-feedback")).toHaveAttribute(
    "data-tone",
    "success",
  );
  await expect(page.locator(".pt-countdown time")).toHaveText(
    /\d{2}:\d{2}:\d{2}/,
  );
  const after = await measure();
  await testInfo.attach("desktop-loading-geometry", {
    body: JSON.stringify({ before, after }, null, 2),
    contentType: "application/json",
  });
  for (const [index, item] of before.entries()) {
    expect(
      Math.abs(item.top - after[index]!.top),
      item.selector + " moved during calculation",
    ).toBeLessThanOrEqual(4);
  }
});

test("first viewport and honest calendar destinations", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 720 });
  const resume = await pauseNextPrayer(page);
  const table = page.locator(".pt-timetable");
  const warning = table.getByText(
    /Choose a valid date range|Invalid date range/i,
  );
  try {
    await page.goto("/prayer-times");
    await expect(
      table.getByText("Resolving location and local date…"),
    ).toBeVisible();
    await expect(warning).toHaveCount(0);
  } finally {
    resume();
  }
  await expect(table.locator("tbody tr")).toHaveCount(7, { timeout: 20000 });
  await expect(warning).toHaveCount(0);
  for (const [width, height] of [
    [320, 720],
    [390, 844],
    [768, 900],
    [1440, 900],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator(".pt-countdown time")).toHaveText(
      /\d{2}:\d{2}:\d{2}/,
      { timeout: 20000 },
    );
    await expect(
      page.getByRole("link", { name: "See today’s prayer times", exact: true }),
    ).toBeInViewport();
    const city = page.getByRole("button", { name: /Change city:/ });
    await expect(city).toBeInViewport();
    if (width <= 480) {
      const bounds = await city.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.height).toBeGreaterThanOrEqual(44);
      expect(bounds!.height).toBeLessThanOrEqual(96);
    }
    const geometry = await page.evaluate(() =>
      Object.fromEntries(
        [
          ".sa-site-header",
          ".pt-hero",
          ".pt-heading",
          ".pt-location-row",
          ".pt-countdown",
          ".pt-countdown time",
          ".pt-schedule",
        ].map((selector) => {
          const bounds = document
            .querySelector(selector)!
            .getBoundingClientRect();
          return [
            selector,
            { top: bounds.top, bottom: bounds.bottom, height: bounds.height },
          ];
        }),
      ),
    );
    await testInfo.attach(`first-screen-geometry-${width}`, {
      body: JSON.stringify(geometry, null, 2),
      contentType: "application/json",
    });
    await expect(
      page.locator(".pt-countdown time"),
      `Countdown must be visible without scrolling at ${width} × ${height}: ${JSON.stringify(geometry)}`,
    ).toBeInViewport();
    await expect(page.locator(".pt-countdown-dial")).toBeVisible();
    if (width <= 390) {
      expect(geometry[".pt-hero"]!.height).toBeGreaterThanOrEqual(
        Math.max(292, width * 0.86) - 1,
      );
      await expect(
        page.getByRole("button", { name: "Detect my location" }),
      ).toBeInViewport();
    }
    if (width === 390) {
      const firstRow = await page
        .locator(".pt-prayer-row")
        .first()
        .boundingBox();
      expect(firstRow).not.toBeNull();
      expect(firstRow!.y).toBeLessThan(818);
    }
    const fits = await page.locator(".pt-countdown-dial").evaluate((node) => {
      const circle = node.querySelector<SVGCircleElement>(".pt-dial-track")!;
      const matrix = circle.getScreenCTM()!;
      const center = new DOMPoint(100, 100).matrixTransform(matrix);
      const radius = (91 - 4) * Math.hypot(matrix.a, matrix.b);
      const content = node.querySelector(".pt-dial-content")!;
      return Array.from(content.children).every((child) => {
        const range = document.createRange();
        range.selectNodeContents(child);
        return Array.from(range.getClientRects()).every((rect) =>
          [rect.left, rect.right].every((x) =>
            [rect.top, rect.bottom].every(
              (y) => Math.hypot(x - center.x, y - center.y) < radius,
            ),
          ),
        );
      });
    });
    expect(fits).toBeTruthy();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width === 390 || width === 1440) {
      await page.screenshot({
        path: testInfo.outputPath(`prayer-first-screen-${width}.png`),
        animations: "disabled",
      });
    }
    if (width <= 1050) {
      const menu = page.getByRole("button", { name: "Open navigation" });
      await menu.focus();
      await page.keyboard.press("Enter");
      const nav = page.getByRole("navigation", { name: "Main navigation" });
      await expect(nav).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(nav.getByRole("link", { name: "Home" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(nav).toBeHidden();
      await expect(menu).toBeFocused();
    }
    await expect(
      page.getByRole("link", { name: /Hijri conversion \(API preview\)/ }),
    ).toHaveAttribute("href", /\/api-viewer\?request=%2Fv1%2FgToH%2F/);
    await expect(
      page.locator(
        'a[href="/#calendar"], a[href="/#converter"], a[href*="converter-preview"]',
      ),
    ).toHaveCount(0);
    if (width === 390 || width === 1440) {
      const hero = page.getByRole("link", {
        name: "See today’s prayer times",
        exact: true,
      });
      const full = page.getByRole("link", { name: "View full timetable" });
      await expect(hero).toHaveAttribute("href", "#today");
      await expect(full).toHaveAttribute("href", "#timetable");
      for (const { link, hash, heading } of [
        {
          link: hero,
          hash: /#today$/,
          heading: page.getByRole("heading", {
            name: "Today’s prayer times",
          }),
        },
        {
          link: full,
          hash: /#timetable$/,
          heading: page.getByRole("heading", {
            name: "Prayer timetable",
            exact: true,
          }),
        },
      ]) {
        await link.focus();
        await page.keyboard.press("Shift+Tab");
        await page.keyboard.press("Tab");
        await expect(link).toBeFocused();
        await expect(link).toHaveCSS("outline-style", "solid");
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(hash);
        await expect(heading).toBeInViewport({ ratio: 1 });
        await expect
          .poll(async () => {
            const bounds = await heading.boundingBox();
            const header = await page.locator(".sa-site-header").boundingBox();
            return (
              !!bounds &&
              !!header &&
              bounds.y >= Math.max(0, header.y + header.height)
            );
          })
          .toBeTruthy();
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
      }
      await page.evaluate(() => window.scrollTo(0, 0));
    }
  }
  await page.goto("/");
  await expect(page.locator("#calendar")).toHaveAttribute(
    "href",
    /\/prayer-times\?.*view=hijri-monthly.*#timetable$/,
  );
  await expect(page.locator("#converter a")).toHaveAttribute(
    "href",
    /\/api-viewer\?request=%2Fv1%2FgToH%2F/,
  );
  await expect(
    page.locator(
      'a[href="#calendar"], a[href="#converter"], a[href*="converter-preview"]',
    ),
  ).toHaveCount(0);
});

test("after Isha preserves today's Fajr and identifies tomorrow's native event", async ({
  page,
}) => {
  const instant = "2026-12-04T18:00:00.000Z";
  await page.clock.setFixedTime(new Date(instant));
  await page.route(/\/v1\/nextPrayer(?:ByCity)?\?/, async (route) => {
    const url = new URL(route.request().url());
    url.searchParams.set("at", instant);
    const response = await route.fetch({ url: url.toString() });
    await route.fulfill({ response });
  });
  const requests = captureSchedule(page);
  await page.goto("/prayer-times");
  const [nextResponse, dailyResponse] = await requests;
  expect(nextResponse.ok()).toBeTruthy();
  expect(dailyResponse.ok()).toBeTruthy();
  const next: ApiNext & { date: ApiRow["date"] } = await nextResponse.json();
  const daily: ApiRow = await dailyResponse.json();
  expect(next.prayer).toBe("Fajr");
  expect(next.date).not.toEqual(daily.date);
  const fajr = page.locator('.pt-prayer-row[data-prayer="Fajr"]');
  await expect(fajr.locator("time")).toHaveText(
    displayTime(daily.timings.Fajr, "12"),
  );
  await expect(fajr.locator(".pt-row-status")).toHaveText("Time passed");
  await expect(fajr).toHaveAttribute("data-next", "false");
  await expect(page.locator('.pt-prayer-row[data-next="true"]')).toHaveCount(0);
  await expect(page.locator(".pt-next-name")).toHaveText("Fajr");
  await expect(page.locator(".pt-next-event")).toHaveText(
    displayTime(next.event, "12") + " · Next day",
  );
  await expect(page.locator(".pt-next-date")).toHaveAttribute(
    "data-date",
    `${next.date.year}-${pad(next.date.month)}-${pad(next.date.day)}`,
  );
  await expect(
    page.locator('.pt-prayer-row[data-prayer="Sunrise"] .pt-row-status'),
  ).toHaveText("Solar event");
});
