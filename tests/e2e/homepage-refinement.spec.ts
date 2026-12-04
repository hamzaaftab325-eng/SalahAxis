import { expect, test } from "@playwright/test";

test("homepage tiles align and remain legible at required widths", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const tiles = page.locator(".lp-prayer-tile");
  await expect(tiles).toHaveCount(6);
  await expect(tiles.first().locator("strong")).toHaveText(
    /\d{2}:\d{2} (AM|PM)/,
  );
  await expect(page.locator(".lp-prayer .sa-countdown")).toHaveCount(1);
  await expect(page.locator(".lp-prayer-status")).toHaveCount(6);
  await expect(
    page.locator(".lp-prayer-status").filter({ hasText: /\d{2}:\d{2}:\d{2}/ }),
  ).toHaveCount(0);
  for (const width of [1440, 1151, 1150, 901, 900, 768, 641, 640, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    if (width <= 640) {
      const settings = page.getByRole("button", {
        name: /Calculation settings/,
      });
      await expect(settings).toHaveAttribute("aria-expanded", "false");
      await expect(page.getByLabel("Calculation method")).toBeHidden();
      if (width === 390) {
        const distance = await tiles
          .first()
          .evaluate(
            (node) =>
              node.getBoundingClientRect().top -
              document
                .querySelector("#lp-prayer-title")!
                .getBoundingClientRect().top,
          );
        expect(distance).toBeLessThanOrEqual(450);
      }
      await settings.click();
    }
    await expect(page.getByLabel("Calculation method")).toBeVisible();
    await expect(page.getByLabel("Asr convention")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Detect my location" }),
    ).toBeVisible();
    const geometry = await tiles.evaluateAll((nodes) =>
      nodes.map((node) => ({
        fits: node.scrollWidth <= node.clientWidth,
        timeY: node.querySelector("strong")!.getBoundingClientRect().top,
        top: node.getBoundingClientRect().top,
      })),
    );
    expect(geometry.every((entry) => entry.fits)).toBeTruthy();
    const offsets = geometry.map((entry) => entry.timeY - entry.top);
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThan(2);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width <= 640) {
      await page.getByRole("button", { name: /Calculation settings/ }).click();
    }
    if (![1440, 768, 390].includes(width)) continue;
    await page.screenshot({
      path: info.outputPath("homepage-refinement-" + width + ".png"),
      fullPage: true,
      animations: "disabled",
    });
  }
});

test("loading and failure have distinct states and retry retrieves native data", async ({
  page,
}) => {
  let fail = true;
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/v1/timingsByCity/**", async (route) => {
    if (!fail) return route.continue();
    await gate;
    await route.abort("failed");
  });
  await page.goto("/");
  const tiles = page.locator(".lp-prayer-tile");
  await expect(
    page.getByText("Calculating local prayer times…", { exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('.lp-prayer-tile[data-state="loading"]'),
  ).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Retry" })).toHaveCount(0);
  release();
  await expect(page.locator('.lp-prayer-tile[data-state="error"]')).toHaveCount(
    6,
  );
  const retry = page.getByRole("button", { name: "Retry" });
  await expect(retry).toBeVisible();
  fail = false;
  await retry.click();
  await expect(tiles.first().locator("strong")).toHaveText(
    /\d{2}:\d{2} (AM|PM)/,
  );
  await expect(retry).toHaveCount(0);
});

test("native next prayer after Isha identifies next-day Fajr", async ({
  page,
}) => {
  const instant = "2026-12-04T18:00:00.000Z";
  await page.clock.setFixedTime(new Date(instant));
  await page.route("**/v1/nextPrayerByCity?**", async (route) => {
    const url = new URL(route.request().url());
    url.searchParams.set("at", instant);
    const response = await route.fetch({ url: url.toString() });
    await route.fulfill({ response });
  });
  await page.goto("/");
  const fajr = page.locator(".lp-prayer-tile").filter({
    has: page.getByRole("heading", { name: "Fajr", exact: true }),
  });
  await expect(fajr).toHaveAttribute("data-state", "next-day");
  await expect(fajr.locator(".lp-prayer-status")).toHaveText(
    /Next day: \d{2}:\d{2} AM/,
  );
  await expect(page.locator(".sa-countdown-content strong")).toHaveText("Fajr");
  await expect(page.locator(".sa-countdown-content span")).toHaveText(
    "Next · Tomorrow",
  );
  await expect(fajr.locator("strong")).toHaveText(/\d{2}:\d{2} AM/);
  await expect(page.locator('.lp-prayer-tile[data-state="next"]')).toHaveCount(
    0,
  );
});
