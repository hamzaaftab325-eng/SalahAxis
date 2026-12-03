import { expect, test } from "@playwright/test";
import axe from "axe-core";

const routes = [
  "/",
  "/prayer-times",
  "/design-system",
  "/api-viewer",
  "/status",
  "/data-notices",
];
const widths = [320, 390, 768, 1440, 1920];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

for (const route of routes) {
  test(`final foundation audit: ${route}`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const studio = route === "/design-system";
    const name = route === "/" ? "home" : route.slice(1);
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      const shell = page.locator(studio ? ".sa-studio" : ".sa-product-shell");
      if (studio && theme === "dark") {
        await page
          .getByRole("button", { name: "Dark mode", exact: true })
          .click();
      }
      await expect(shell).toHaveAttribute("data-theme", theme);
      const heading = page.getByRole("heading", { level: 1 });
      await expect(heading).toHaveCount(1);
      const skip = page.getByRole("link", { name: "Skip to content" });
      await skip.focus();
      await page.keyboard.press("Enter");
      await expect(heading).toBeFocused();
      if (route === "/api-viewer") {
        await expect(page.getByText(/^HTTP \d+$/)).toBeVisible();
      }
      if (route === "/status") {
        await expect(
          page.getByRole("heading", { name: /Service (healthy|degraded)/ }),
        ).toBeVisible();
      }
      await page.addScriptTag({ content: axe.source });
      await page.evaluate(() => document.fonts.ready);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await expect
          .poll(() =>
            page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          )
          .toBeTruthy();
        await expect(heading).toBeVisible();
        if (width === 390 || width === 1440) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            path: testInfo.outputPath(`${name}-${theme}-${width}.png`),
            animations: "disabled",
          });
          const violations = await page.evaluate(async (values) => {
            const engine = (window as unknown as { axe: typeof axe }).axe;
            const result = await engine.run(document, {
              runOnly: { type: "tag", values },
            });
            return result.violations.map(({ id, nodes }) => ({
              id,
              targets: nodes.map((node) => node.target),
            }));
          }, tags);
          expect.soft(violations, `${name} ${theme} ${width}`).toEqual([]);
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test("foundation reference exposes all typography and spacing tokens", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  const reference = page.locator("#foundation-reference");
  await expect(reference.locator(".sa-reference-type")).toHaveCount(14);
  await expect(page.locator(".sa-spacing-sample")).toHaveCount(11);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const columns of [2, 3, 4]) {
      const grid = reference.getByTestId(`reference-grid-${columns}`);
      expect(
        await grid.evaluate(
          (node) =>
            getComputedStyle(node).gridTemplateColumns.split(" ").length,
        ),
      ).toBe(width === 390 ? 1 : columns);
    }
    await reference.screenshot({
      path: testInfo.outputPath(`foundation-reference-${width}.png`),
      animations: "disabled",
    });
  }
});
