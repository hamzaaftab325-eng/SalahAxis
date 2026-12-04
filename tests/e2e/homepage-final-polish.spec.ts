import { expect, test, type Locator } from "@playwright/test";

async function ringClearance(ring: Locator) {
  return ring.evaluate((node) => {
    const track = node.querySelector<SVGCircleElement>(".sa-ring-track")!;
    const matrix = track.getScreenCTM()!;
    const center = new DOMPoint(
      track.cx.baseVal.value,
      track.cy.baseVal.value,
    ).matrixTransform(matrix);
    const innerRadius =
      (track.r.baseVal.value -
        parseFloat(getComputedStyle(track).strokeWidth) / 2) *
      Math.hypot(matrix.a, matrix.b);
    const content = node.querySelector(".sa-countdown-content")!;
    let clearance = Infinity;
    for (const child of content.children) {
      const range = document.createRange();
      range.selectNodeContents(child);
      const rects =
        child instanceof SVGElement
          ? [child.getBoundingClientRect()]
          : Array.from(range.getClientRects());
      for (const rect of rects) {
        for (const x of [rect.left, rect.right]) {
          for (const y of [rect.top, rect.bottom]) {
            clearance = Math.min(
              clearance,
              innerRadius - Math.hypot(x - center.x, y - center.y),
            );
          }
        }
      }
    }
    return clearance;
  });
}

test("homepage countdown and intentional footer fit in both themes", async ({
  page,
}, info) => {
  test.setTimeout(90_000);
  // Use the native Maghrib result, not a fabricated schedule.
  const response = await page.request.get(
    "/v1/timingsByCity/2026-12-04?method=3&school=0&calendarMethod=UAQ&city=Islamabad&country=PK",
  );
  expect(response.ok()).toBeTruthy();
  const daily = (await response.json()) as {
    timings: { Maghrib: { epochMs: number } };
  };
  const epoch = daily.timings.Maghrib.epochMs;
  expect(Number.isFinite(epoch)).toBeTruthy();
  const instant = new Date(epoch - 300_000);
  await page.clock.setFixedTime(instant);
  await page.route("**/v1/nextPrayerByCity?**", async (route) => {
    const url = new URL(route.request().url());
    url.searchParams.set("at", instant.toISOString());
    await route.fulfill({
      response: await route.fetch({ url: url.toString() }),
    });
  });

  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");
    const ring = page.locator(".lp-prayer .sa-countdown");
    const footer = page.locator(".sa-site-footer");
    const pin = footer.getByRole("button", {
      name: "Re-pin decorative paper edge",
    });
    await expect(ring).toHaveAttribute("data-state", "ready");
    await expect(ring.locator("strong")).toHaveText("Maghrib");
    await expect(ring.locator("small")).toHaveText("Time remaining");
    await page.evaluate(() => document.fonts.ready);

    for (const width of [1440, 1151, 1150, 901, 768, 641, 640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => ringClearance(ring), {
          message: `ring clearance at ${width}px`,
        })
        .toBeGreaterThan(2);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      await expect(footer.locator(".sa-footer-paper")).toBeVisible();
      await expect(footer.locator(".sa-footer-sheet")).toBeAttached();
      await expect(footer.locator(".sa-footer-wordmark")).toHaveText(
        "SalahAxis",
      );
      await expect(footer.locator(".sa-site-legal")).toContainText(
        "All rights reserved.",
      );
      await expect(footer.locator(".sa-site-legal")).toContainText(
        "Calculated guidance is not a substitute",
      );
      const bounds = await footer.evaluate((node) => {
        const wordmark = node.querySelector(".sa-footer-wordmark")!;
        const legal = node.querySelector(".sa-site-legal")!;
        const paper = node.querySelector(".sa-footer-paper")!;
        return {
          wordmarkFits:
            wordmark.getBoundingClientRect().left >= 0 &&
            wordmark.getBoundingClientRect().right <= innerWidth + 1,
          legalFits:
            legal.scrollWidth <= legal.clientWidth + 1 &&
            parseFloat(getComputedStyle(legal).fontSize) >= 12,
          paperFits: paper.scrollWidth <= paper.clientWidth + 1,
        };
      });
      expect(bounds).toEqual({
        wordmarkFits: true,
        legalFits: true,
        paperFits: true,
      });
      await expect(pin).toHaveCSS("animation-name", "none");
      if (width !== 1151) {
        await ring.screenshot({
          path: info.outputPath(`countdown-after-${theme}-${width}.png`),
          animations: "disabled",
        });
        await footer.screenshot({
          path: info.outputPath(`footer-${theme}-${width}.png`),
          animations: "disabled",
        });
      }
    }
    await pin.focus();
    await expect(pin).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    await expect(pin.locator("svg")).toHaveCSS("animation-name", "none");
    await page.keyboard.press("Enter");
    await expect(pin).toHaveAttribute("aria-pressed", "false");
  }
});

test("pending countdown caption remains inside the ring", async ({ page }) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/v1/nextPrayerByCity?**", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/");
    const ring = page.locator(".lp-prayer .sa-countdown");
    await expect(ring).toHaveAttribute("data-state", "loading");
    await expect(ring.locator("small")).toHaveText("Time remaining");
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1440, 1151, 1150, 901, 768, 641, 640, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect
        .poll(() => ringClearance(ring), {
          message: `ring clearance at ${width}px`,
        })
        .toBeGreaterThan(2);
    }
  } finally {
    release();
  }
});

test("unavailable countdown remains inside the ring", async ({ page }) => {
  await page.route("**/v1/nextPrayerByCity?**", (route) =>
    route.abort("failed"),
  );
  await page.goto("/");
  const ring = page.locator(".lp-prayer .sa-countdown");
  await expect(ring).toHaveAttribute("data-state", "unavailable");
  await expect(page.locator(".lp-prayer-tile strong").first()).toHaveText(
    /\d{2}:\d{2}/,
  );
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1440, 1151, 1150, 901, 768, 641, 640, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await expect
      .poll(() => ringClearance(ring), {
        message: `ring clearance at ${width}px`,
      })
      .toBeGreaterThan(2);
  }
});
