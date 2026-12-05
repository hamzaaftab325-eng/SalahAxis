import { expect, test } from "@playwright/test";

const widths = [320, 390, 768, 1440, 1920];
const prayerNames = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

test("shared shell follows system and retains explicit theme across routes", async ({
  page,
}, testInfo) => {
  // This matrix covers 20 route/theme/viewport combinations and 16 screenshots.
  // Keep assertions and action behavior unchanged; budget the entire matrix.
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      /hydration|did not match|Minified React error/i.test(message.text())
    )
      errors.push(message.text());
  });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".sa-product-shell")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  await expect(page.locator("html")).toHaveAttribute("data-site-theme", "dark");
  await page.getByRole("button", { name: "Light mode", exact: true }).click();
  const sharedGeometry = new Map<string, unknown>();
  await page.getByRole("button", { name: "Motion on" }).click();
  for (const route of ["/", "/prayer-times"]) {
    await page.goto(route);
    await expect(page.locator(".sa-product-shell")).toHaveAttribute(
      "data-theme",
      "light",
    );
    await expect(page.locator(".sa-site-header")).toHaveCount(1);
    await expect(page.locator(".sa-site-footer")).toHaveCount(1);
    await expect(
      page.getByRole("button", { name: "Motion off" }),
    ).toBeVisible();
    await expect(page.locator(".sa-product-shell")).toHaveAttribute(
      "data-motion",
      "off",
    );
    for (const theme of ["light", "dark"] as const) {
      if (theme === "dark")
        await page
          .getByRole("button", { name: "Dark mode", exact: true })
          .click();
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        await expect(page.locator(".sa-site-header")).toBeVisible();
        await expect(page.locator("main .sa-container").first()).toBeVisible();
        await expect(page.locator("main .lp-wrap, main .pt-wrap")).toHaveCount(
          0,
        );
        const geometry = await page.evaluate(() => {
          const style = (selector: string) =>
            getComputedStyle(document.querySelector(selector)!);
          const panel = style(".sa-schedule-panel");
          const header = style(".sa-site-header");
          const footer = style(".sa-site-footer");
          const heading = style(".sa-schedule-panel h2");
          const section = style(".sa-page-section");
          const faqSection = style(".sa-faq-section");
          const faqIntro = document.querySelector(".sa-faq-intro")!;
          const faqList = document.querySelector(".sa-site-faq")!;
          const introBounds = faqIntro.getBoundingClientRect();
          const listBounds = faqList.getBoundingClientRect();
          const faqBounds = document
            .querySelector(".sa-faq-section")!
            .getBoundingClientRect();
          const faq = style(".sa-site-faq summary");
          return {
            panelWidth: panel.width,
            panelPadding: [
              panel.paddingRight,
              panel.paddingBottom,
              panel.paddingLeft,
            ],
            panelPaddingTop: panel.paddingTop,
            panelRadius: panel.borderRadius,
            headerColor: header.backgroundColor,
            headerWidth: style(".sa-site-nav-row").width,
            containerWidth: style("main .sa-container").width,
            footerColor: footer.backgroundColor,
            footerWidth: style(".sa-site-footer .sa-site-wrap").width,
            headingSize: heading.fontSize,
            headingFamily: heading.fontFamily,
            sectionPadding: section.paddingBlock,
            faqColumns: faqSection.gridTemplateColumns,
            faqGap: faqSection.gap,
            faqPadding: faqSection.paddingBlock,
            faqWidth: faqSection.width,
            faqIntroWidth: introBounds.width,
            faqListWidth: listBounds.width,
            faqIntroX: introBounds.x - faqBounds.x,
            faqListX: listBounds.x - faqBounds.x,
            faqHeadingSize: style(".sa-faq-intro h2").fontSize,
            closingPadding: style(".lp-closing, .pt-closing").paddingBlock,
            faqSize: faq.fontSize,
            faqHeight: faq.minHeight,
            navLabels: Array.from(
              document.querySelectorAll(
                ".sa-site-header nav > a, .sa-site-header nav > details > summary",
              ),
              (node) => node.textContent,
            ),
          };
        });
        const sectionRhythm = await page.evaluate(() =>
          Array.from(document.querySelectorAll(".sa-page-section"), (node) => {
            const css = getComputedStyle(node);
            return css.paddingTop + ":" + css.paddingBottom;
          }),
        );
        expect(new Set(sectionRhythm).size).toBe(1);
        const key = theme + ":" + width;
        const {
          sectionPadding,
          faqPadding,
          closingPadding,
          panelPaddingTop,
          ...shared
        } = geometry;
        // The homepage overlaps the hero and reserves extra top inset.
        // All other schedule padding and shared shell geometry stay equal.
        const schedulePadding = Math.min(40, Math.max(16, width * 0.03));
        for (const value of shared.panelPadding)
          expect(parseFloat(value)).toBeCloseTo(schedulePadding, 1);
        expect(parseFloat(panelPaddingTop)).toBeCloseTo(
          route === "/" ? Math.max(schedulePadding, 24) : schedulePadding,
          1,
        );
        // Prayer Times has a tighter editorial rhythm; the homepage is frozen.
        const padding =
          route === "/"
            ? Math.min(48, Math.max(24, width * 0.03))
            : Math.min(28, Math.max(16, width * 0.02));
        for (const value of [sectionPadding, faqPadding, closingPadding])
          expect(parseFloat(value)).toBeCloseTo(padding, 1);
        if (route === "/") sharedGeometry.set(key, shared);
        else expect(shared).toEqual(sharedGeometry.get(key));
        if (width === 390 || width === 1440) {
          await page.locator("#faq").screenshot({
            path: testInfo.outputPath(
              `faq-${route === "/" ? "home" : "prayer"}-${theme}-${width}.png`,
            ),
            animations: "disabled",
          });
          await page.screenshot({
            path: testInfo.outputPath(
              `foundation-${route === "/" ? "home" : "prayer"}-${theme}-${width}.png`,
            ),
            animations: "disabled",
            fullPage: true,
          });
        }
      }
    }
    await page.getByRole("button", { name: "Light mode", exact: true }).click();
  }
  await page.getByRole("button", { name: "Motion off" }).click();
  await expect(page.locator(".sa-product-shell")).toHaveAttribute(
    "data-motion",
    "on",
  );
  await page.getByRole("button", { name: "Use system appearance" }).click();
  await expect(page.locator(".sa-product-shell")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  expect(
    await page.evaluate(() =>
      Object.keys(localStorage).filter((key) =>
        /location|coordinates/i.test(key),
      ),
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

test("mobile timetable shows the same six native timings as the desktop row", async ({
  page,
}, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/prayer-times");
  const timetable = page.locator("#timetable");
  await expect(
    timetable.getByText(/Choose a valid date range|Invalid date range/i),
  ).toHaveCount(0);
  await expect(timetable.locator(".pt-table-scroll tbody tr")).toHaveCount(7, {
    timeout: 20000,
  });
  await expect(timetable.locator(".pt-table-scroll")).toBeHidden();
  const list = timetable.getByRole("list", { name: "Prayer timetable by day" });
  await expect(list).toBeVisible();
  await expect(list.locator(".pt-day-card")).toHaveCount(7);
  const first = list.locator(".pt-day-card").first();
  await expect(first.getByRole("button")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await expect(first).toContainText("Calculated Hijri");
  await expect(first).toContainText("Sunrise (solar event)");
  const desktopValues = (
    await timetable.locator("tbody tr").first().locator("td").allTextContents()
  ).slice(1);
  for (const [index, name] of prayerNames.entries()) {
    await expect(first.locator(`[data-prayer="${name}"] dd`)).toHaveText(
      desktopValues[index]!,
    );
    await expect(first.locator(`[data-prayer="${name}"] dd`)).toBeVisible();
  }
  await first.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: testInfo.outputPath("mobile-timetable-390.png"),
    animations: "disabled",
  });
  const second = list.locator(".pt-day-card").nth(1).getByRole("button");
  await second.focus();
  await page.keyboard.press("Enter");
  await expect(second).toHaveAttribute("aria-expanded", "true");
  await expect(first.getByRole("button")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(list.locator(".pt-day-toggle[aria-expanded=true]")).toHaveCount(
    1,
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(list).toBeHidden();
  await expect(timetable.locator(".pt-table-scroll")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ media: "print" });
  await expect(list).toBeHidden();
  await expect(timetable.locator(".pt-table-scroll")).toBeVisible();
});

test("design system exposes working production foundation specimens", async ({
  page,
}) => {
  await page.goto("/design-system");
  const catalog = page.locator("#site-foundation");
  await catalog.getByText("Open production site foundation specimen").click();
  const header = catalog.locator(".sa-site-header");
  await expect(header).toHaveAttribute("data-tone", "surface");
  await catalog.getByRole("button", { name: "Switch header variant" }).click();
  await expect(header).toHaveAttribute("data-tone", "navy");
  await catalog.getByLabel("Date", { exact: true }).fill("2026-12-04");
  await expect(catalog.getByLabel("Date", { exact: true })).toHaveValue(
    "2026-12-04",
  );
  await catalog.getByLabel("Feedback preview").selectOption("error");
  await expect(catalog.getByRole("status")).toContainText(
    "Calculation unavailable",
  );
  await catalog.getByRole("button", { name: "Retry calculation" }).click();
  await expect(catalog.getByRole("status")).toContainText("Schedule ready");
});

test("shared mega navigation and paper footer retain working controls", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  for (const route of ["/", "/prayer-times"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    const header = page.locator(".sa-site-header");
    const nav = header.getByRole("navigation", { name: "Main navigation" });
    await nav.getByText("For developers", { exact: true }).click();
    await expect(nav.getByRole("link", { name: "API Explorer" })).toBeVisible();
    await expect(nav.locator(".sa-mega-feature:visible")).toHaveCount(1);
    await page.screenshot({
      path: testInfo.outputPath(
        `header-${route === "/" ? "home" : "prayer"}.png`,
      ),
      animations: "disabled",
    });
    await page.keyboard.press("Escape");
    await expect(nav.getByRole("link", { name: "API Explorer" })).toBeHidden();
    await nav.getByText("For developers", { exact: true }).click();
    await header.getByRole("button", { name: "Search SalahAxis" }).click();
    await expect(nav.getByRole("link", { name: "API Explorer" })).toBeHidden();
    await expect(
      header.getByRole("region", { name: "Search SalahAxis" }),
    ).toBeVisible();
    await header.getByRole("button", { name: "Close search" }).click();
    await expect(
      header.getByRole("button", { name: "Search SalahAxis" }),
    ).toBeFocused();
    const footer = page.locator(".sa-site-footer");
    const pin = footer.getByRole("button", {
      name: "Re-pin decorative paper edge",
    });
    await expect(pin).toHaveAttribute("aria-pressed", "false");
    await pin.focus();
    await page.keyboard.press("Enter");
    await expect(pin).toHaveAttribute("aria-pressed", "true");
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(
        footer.getByRole("link", { name: "Data and Licensing Notices" }),
      ).toBeVisible();
      await expect(
        footer.getByRole("button", { name: "Use system appearance" }),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      await expect(footer.locator(".sa-footer-flaps")).toHaveCount(0);
      await expect(footer.locator(".sa-footer-tagline")).toHaveCount(0);
      const artwork = await footer
        .locator(".sa-footer-paper")
        .evaluate((node) => ({
          height: node.getBoundingClientRect().height,
          backgrounds: getComputedStyle(node, "::before").backgroundImage,
          points: getComputedStyle(node).getPropertyValue("--sa-sheet-edge"),
        }));
      expect(artwork.height).toBeGreaterThanOrEqual(width === 1440 ? 370 : 270);
      expect(artwork.backgrounds).toContain("/brand/footer-mosque.webp");
      expect(artwork.backgrounds).toContain("/brand/footer-mountains.webp");
      expect(artwork.points.split(",")).toHaveLength(103);
      expect(artwork.points).toContain("50% 5.76%");
      expect(
        await footer.evaluate((node) => {
          const paper = node.querySelector(".sa-footer-paper");
          return (
            !!paper &&
            Math.abs(
              node.getBoundingClientRect().bottom -
                paper.getBoundingClientRect().bottom,
            ) < 1
          );
        }),
      ).toBeTruthy();
      if (width !== 320)
        await footer.screenshot({
          path: testInfo.outputPath(
            `footer-${route === "/" ? "home" : "prayer"}-${width}.png`,
          ),
          animations: "disabled",
        });
    }
    await footer.getByRole("button", { name: "Back to top" }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await header.getByRole("button", { name: "Open navigation" }).click();
    await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
    await nav.getByText("For developers", { exact: true }).click();
    await expect(nav.getByRole("link", { name: "API Explorer" })).toBeVisible();
    await expect(nav.locator(".sa-mega-feature:visible")).toHaveCount(0);
    await header.getByRole("button", { name: "Search SalahAxis" }).click();
    await expect(nav).toBeHidden();
    await expect(
      header.getByRole("region", { name: "Search SalahAxis" }),
    ).toBeVisible();
    await header.getByRole("button", { name: "Close search" }).click();
  }
});

test("footer full sheet tears on entry and replays without authored styles", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const footer = page.locator(".sa-site-footer");
  const paper = footer.locator(".sa-footer-paper");
  const sheet = paper.locator(".sa-footer-sheet");
  const pin = footer.getByRole("button", {
    name: "Re-pin decorative paper edge",
  });
  await expect(footer).toHaveAttribute("data-tear-ready", "true");
  for (const file of ["footer-mosque.webp", "footer-mountains.webp"]) {
    const response = await page.request.get(`/brand/${file}`);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()["content-type"]).toContain("image/webp");
  }
  const intact = await sheet.evaluate(
    (node) => getComputedStyle(node, "::after").clipPath,
  );
  await paper.scrollIntoViewIfNeeded();
  await expect(footer).toHaveAttribute("data-paper-arrived", "true");
  await expect(pin).toHaveCSS("animation-name", "sa-pin-drop");
  const seek = (time: number) =>
    sheet.evaluate((node, time) => {
      const animations = node
        .getAnimations({ subtree: true })
        .filter(
          (animation) =>
            animation instanceof CSSAnimation &&
            animation.animationName === "sa-sheet-tear",
        );
      for (const animation of animations) {
        animation.pause();
        animation.currentTime = time;
      }
      return getComputedStyle(node, "::after").clipPath;
    }, time);
  await expect.poll(() => seek(0)).toBe(intact);
  await paper.screenshot({
    path: testInfo.outputPath("footer-intact.png"),
  });
  const partial = await seek(1370);
  expect(partial).not.toBe(intact);
  await paper.screenshot({
    path: testInfo.outputPath("footer-tearing.png"),
  });
  const revealed = await seek(2300);
  expect(revealed).not.toBe(intact);
  expect(revealed).not.toBe(partial);
  await paper.screenshot({
    path: testInfo.outputPath("footer-revealed.png"),
    animations: "disabled",
  });
  await pin.focus();
  await page.keyboard.press("Enter");
  await expect(pin).toHaveAttribute("aria-pressed", "true");
  await expect(pin.locator("svg")).toHaveCSS("animation-name", "sa-pin-replay");
  await expect(pin.locator("svg[style]")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(pin).toHaveAttribute("aria-pressed", "false");
  await footer.getByRole("button", { name: "Motion on" }).click();
  await expect(pin.locator("svg")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await footer.getByRole("button", { name: "Motion off" }).click();
  await expect(pin.locator("svg")).toHaveCSS("animation-name", "none");
});

test("Horizon menu previews follow pointer and keyboard on both routes", async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/", "/prayer-times"]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    const header = page.locator(".sa-site-header");
    const nav = header.getByRole("navigation", { name: "Main navigation" });
    const tools = nav.getByText("Tools", { exact: true });
    await tools.click();
    const preview = nav.locator(".sa-mega-feature:visible");
    await expect(preview).toHaveAttribute("data-preview-title", "Prayer Times");
    await expect(preview.locator("img")).toHaveAttribute(
      "src",
      /hero-architecture/,
    );
    const qibla = nav.getByRole("link", { name: /Qibla Finder/ });
    await qibla.hover();
    await expect(preview).toHaveAttribute("data-preview-title", "Qibla Finder");
    await expect(
      preview.getByRole("link", { name: "Explore" }),
    ).toHaveAttribute("href", "/qibla-finder");
    await nav.getByRole("link", { name: /Solar Journey/ }).focus();
    await expect(preview).toHaveAttribute(
      "data-preview-title",
      "Solar Journey",
    );
    await page.screenshot({
      path: testInfo.outputPath(
        `horizon-${route === "/" ? "home" : "prayer"}.png`,
      ),
      animations: "disabled",
    });
    await page.keyboard.press("Escape");
    await expect(tools).toBeFocused();
    await expect(preview).toHaveCount(0);
    await nav
      .locator("summary")
      .filter({ hasText: /^About & help$/ })
      .click();
    await nav.getByRole("link", { name: /About SalahAxis/ }).focus();
    await expect(preview).toHaveAttribute(
      "data-preview-title",
      "About SalahAxis",
    );
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 390, height: 844 });
    await header.getByRole("button", { name: "Open navigation" }).click();
    await tools.click();
    await expect(qibla).toBeVisible();
    await expect(preview).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      )
      .toBeTruthy();
    await header.screenshot({
      path: testInfo.outputPath(
        `horizon-mobile-${route === "/" ? "home" : "prayer"}.png`,
      ),
      animations: "disabled",
    });
  }
});

test("layout variants and type roles remain responsive and scale with root text", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/design-system");
  const catalog = page.locator("#site-foundation");
  await catalog.getByText("Open production site foundation specimen").click();
  const specimen = catalog.getByTestId("layout-foundation");
  await expect(specimen).toBeVisible();
  const sizes = await specimen.evaluate((root) => {
    const style = (selector: string) =>
      getComputedStyle(root.querySelector(selector)!);
    return {
      compact: parseFloat(style('[data-density="compact"]').paddingTop),
      standard: parseFloat(style('[data-density="standard"]').paddingTop),
      spacious: parseFloat(style('[data-density="spacious"]').paddingTop),
      reading: parseFloat(style(".sa-container-narrow").width),
      body: style(".sa-type-body").fontSize,
      secondary: style(".sa-type-secondary").fontSize,
      label: style(".sa-type-label").fontSize,
    };
  });
  expect(sizes.compact).toBeLessThan(sizes.standard);
  expect(sizes.standard).toBeLessThan(sizes.spacious);
  expect(sizes.reading).toBeLessThanOrEqual(760);
  expect([sizes.body, sizes.secondary, sizes.label]).toEqual([
    "16px",
    "14px",
    "12px",
  ]);
  const grid = specimen.getByTestId("layout-grid");
  const split = specimen.getByTestId("layout-split");
  const columns = (node: Element) =>
    getComputedStyle(node).gridTemplateColumns.split(" ").length;
  expect(await grid.evaluate(columns)).toBe(3);
  expect(await split.evaluate(columns)).toBe(2);
  await page.setViewportSize({ width: 390, height: 900 });
  expect(await grid.evaluate(columns)).toBe(1);
  expect(await split.evaluate(columns)).toBe(1);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect(specimen.locator(".sa-type-body")).toHaveCSS(
    "font-size",
    "32px",
  );
  await expect(specimen.locator(".sa-type-secondary")).toHaveCSS(
    "font-size",
    "28px",
  );
  await expect(specimen.locator(".sa-type-label")).toHaveCSS(
    "font-size",
    "24px",
  );
});

test("technical routes share the site foundation in both themes", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme });
    for (const route of ["/api-viewer", "/status", "/data-notices"]) {
      await page.goto(route);
      await expect(page.locator(".sa-technical")).toHaveAttribute(
        "data-theme",
        theme,
      );
      await expect(page.locator(".sa-site-header")).toHaveCount(1);
      await expect(page.locator(".sa-site-footer")).toHaveCount(1);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("main .sa-container")).toBeVisible();
      for (const width of [320, 390, 768, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBeTruthy();
        if (width === 390 || width === 1440) {
          await page.screenshot({
            path: testInfo.outputPath(
              `technical-${route.slice(1)}-${theme}-${width}.png`,
            ),
            animations: "disabled",
            fullPage: true,
          });
        }
      }
    }
  }
});
