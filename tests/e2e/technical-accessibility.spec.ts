import { expect, test } from "@playwright/test";
import axe from "axe-core";

const routes = ["/api-viewer", "/status", "/data-notices"];
const wcag = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

for (const route of routes) {
  test(`technical accessibility: ${route}`, async ({ page }) => {
    test.setTimeout(90_000);
    for (const theme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      await expect(page.locator(".sa-product-shell")).toHaveAttribute(
        "data-theme",
        theme,
      );
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: "Skip to content" }),
      ).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
      if (route === "/api-viewer") {
        await expect(page.getByText(/^HTTP \d+$/)).toBeVisible();
      }
      if (route === "/status") {
        await expect(
          page.getByRole("heading", { name: /Service (healthy|degraded)/ }),
        ).toBeVisible();
        await page.getByText("View formatted JSON", { exact: true }).click();
      }
      await page.addScriptTag({ content: axe.source });
      for (const width of [390, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        const violations = await page.evaluate(async (tags) => {
          const engine = (window as unknown as { axe: typeof axe }).axe;
          const result = await engine.run(document.querySelector("main")!, {
            runOnly: { type: "tag", values: tags },
          });
          return result.violations.map(({ id, nodes }) => ({
            id,
            targets: nodes.map((node) => node.target),
          }));
        }, wcag);
        expect(violations, `${route} ${theme} ${width}px`).toEqual([]);
      }
    }
  });
}
