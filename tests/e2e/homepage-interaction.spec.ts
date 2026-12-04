import { expect, test, type Locator, type Page } from "@playwright/test";
import axe from "axe-core";

async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible();
  for (let step = 0; step < 100; step++) {
    if (
      await target.evaluate((element) => element === document.activeElement)
    ) {
      await expect(target).toHaveCSS("outline-style", "solid");
      return;
    }
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test("keyboard navigation reaches local prayer settings and tools with motion off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() =>
    localStorage.setItem("salahaxis-motion-v1", "off"),
  );
  await page.goto("/");
  await expect(page.locator(".lp-shell")).toHaveAttribute("data-motion", "off");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await tabTo(page, skip);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  const heroLink = page
    .locator(".lp-hero")
    .getByRole("link", { name: "View Prayer Times" });
  await tabTo(page, heroLink);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#prayer-times$/);
  await expect(
    page.getByRole("heading", { name: "Today’s Prayer Times" }),
  ).toBeInViewport();
  const picker = page.getByRole("button", { name: /Change location:/ });
  await tabTo(page, picker);
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("region", { name: "Choose your location" }),
  ).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(picker).toBeFocused();
  const settings = page.getByRole("button", { name: /Calculation settings/ });
  await tabTo(page, settings);
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByLabel("Calculation method"));
  await page.keyboard.press("Escape");
  await expect(settings).toBeFocused();
  await expect(settings).toHaveAttribute("aria-expanded", "false");
  await expect(
    page
      .locator(".lp-prayer .sa-countdown")
      .locator('[aria-live], [role="status"]'),
  ).toHaveCount(0);
  const faq = page.locator("#faq summary").nth(1);
  await tabTo(page, faq);
  await page.keyboard.press("Enter");
  await expect(page.locator("#faq details").nth(1)).toHaveAttribute("open", "");
  const pin = page.getByRole("button", {
    name: "Re-pin decorative paper edge",
  });
  await tabTo(page, pin);
  await page.keyboard.press("Enter");
  await expect(pin).toHaveAttribute("aria-pressed", "true");

  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await tabTo(page, menu);
  await page.keyboard.press("Enter");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await tabTo(page, nav.getByRole("link", { name: "Home", exact: true }));
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  const search = page.getByRole("button", { name: "Search SalahAxis" });
  await tabTo(page, search);
  await page.keyboard.press("Enter");
  const searchField = page.getByLabel("Search tools and resources");
  await tabTo(page, searchField);
  await page.keyboard.type("Qibla");
  await expect(
    page
      .getByRole("region", { name: "Search SalahAxis" })
      .getByRole("link", { name: "Qibla Finder" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(search).toBeFocused();
});

test("expanded tools expose native Qibla, Hijri and daylight results without stretching adjacent cards", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("#converter")).toContainText(/\d+ AH/);
  await expect(page.locator("#converter")).toContainText("Calculated");
  const qibla = page.locator("#qibla");
  const height = (await qibla.boundingBox())!.height;
  const solar = page.locator("#solar");
  await solar.getByText("Explore Today’s Solar Journey").click();
  await expect(qibla).toHaveJSProperty("offsetHeight", Math.round(height));
  await expect(
    solar.getByText("Daylight duration", { exact: true }),
  ).toBeVisible();
  await expect(solar.getByText("Sunrise", { exact: true })).toBeVisible();
  await expect(solar.getByText("Sunset", { exact: true })).toBeVisible();
  await expect(solar.getByText("Solar noon", { exact: true })).toHaveCount(0);
  await qibla.getByText("Find Qibla Direction").click();
  await expect(qibla.locator(".sa-bearing")).toContainText(/\d+\.\d+°/);
  await expect(qibla.getByText(/turn clockwise from true north/)).toBeVisible();
  await expect(
    qibla.getByRole("link", { name: "View Qibla JSON" }),
  ).toBeVisible();
  await page.addScriptTag({ content: axe.source });

  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
      ).toBe(0);
      if (width !== 390 && width !== 1440) continue;
      const violations = await page.evaluate(async () => {
        const engine = (window as unknown as { axe: typeof axe }).axe;
        const results = await engine.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        });
        return results.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target),
        }));
      });
      expect(violations, `${theme} ${width}px`).toEqual([]);
    }
  }
});
