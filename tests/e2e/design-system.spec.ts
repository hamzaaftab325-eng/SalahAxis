import { expect, test } from "@playwright/test";

test("design system exposes real controls and accessible responsive previews", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  const shell = page.locator(".sa-studio");
  await expect(
    page.getByRole("heading", { name: "Designed with intention." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(shell).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Light mode" }).click();
  await expect(shell).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Arabic RTL" }).click();
  await expect(
    page.getByRole("heading", { name: "إعدادات الصلاة" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "English LTR" }).click();
  await page.getByLabel("City", { exact: true }).selectOption("Lahore");
  await expect(
    page.getByRole("link", { name: "Open calculated JSON" }),
  ).toHaveAttribute("href", /city=Lahore/);
  await page.getByLabel("Preview state").selectOption("error");
  await expect(page.getByRole("status")).toContainText("unavailable");
  await page.getByLabel("Preview state").selectOption("loading");
  await expect(page.getByRole("status")).toContainText("Loading");
  await page.getByRole("button", { name: "Disable motion" }).click();
  await expect(page.getByRole("button", { name: "Play orbit" })).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.setViewportSize({ width: 768, height: 1024 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await page.setViewportSize({ width: 320, height: 800 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});

test("original SVG brand assets are served", async ({ request }) => {
  for (const variant of ["light", "dark", "mono"]) {
    for (const type of ["mark", "logo"]) {
      const response = await request.get(
        "/brand/" + type + "-" + variant + ".svg",
      );
      expect(response.ok()).toBeTruthy();
      expect(await response.text()).toContain("<svg");
    }
  }
});

test("header uses the approved light and dark brand variants", async ({
  page,
}) => {
  await page.goto("/design-system");
  const logo = page
    .getByRole("link", { name: "SalahAxis home" })
    .locator("img");
  await expect(logo).toHaveAttribute("src", "/brand/logo-compact-light.svg");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(logo).toHaveAttribute("src", "/brand/logo-compact-dark.svg");
  for (const name of [
    "mark-dark-3d.svg",
    "app-icon.svg",
    "app-icon-3d.svg",
    "logo-light-3d.svg",
    "logo-dark-3d.svg",
  ]) {
    const response = await page.request.get("/brand/" + name);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).toContain("<svg");
  }
});

test("Islamic content cards open honest interactive design previews", async ({
  page,
}) => {
  await page.goto("/design-system");
  await page.getByRole("link", { name: "Open Asma al-Husna" }).click();
  await expect(page).toHaveURL(/#names-preview$/);
  const names = page.locator("#names-preview");
  await expect(names.getByText("Entry 1 of 99")).toBeVisible();
  await names.getByRole("button", { name: "Next entry" }).click();
  await expect(names.getByText("Entry 2 of 99")).toBeVisible();
  await names.getByRole("button", { name: "Hide meaning field" }).click();
  await expect(
    names.getByText("Transliteration and English meaning"),
  ).toHaveCount(0);
  await page.getByRole("link", { name: "Open Adhan" }).click();
  await expect(page).toHaveURL(/#adhan-preview$/);
  const audio = page.locator("#adhan-preview");
  await expect(
    audio.getByRole("button", { name: "Play Adhan" }),
  ).toBeDisabled();
  await audio.getByRole("button", { name: "Mute preview" }).click();
  await expect(audio.getByRole("slider")).toBeDisabled();
  await expect(audio.getByText("Preview volume: 0%")).toBeVisible();
});

test("screen gallery controls and keyboard dialog are usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-title")).toBeFocused();
  const choose = page.getByRole("button", { name: "Choose location" });
  await choose.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Search cities").fill("Kar");
  await page.getByRole("button", { name: "Karachi, Pakistan" }).click();
  await expect(choose).toBeFocused();
  await expect(
    page.getByText("Selected location: Karachi, Pakistan"),
  ).toBeVisible();
  await choose.click();
  await page.keyboard.press("Escape");
  await expect(choose).toBeFocused();
  await page.getByRole("switch", { name: "Hijri to Gregorian" }).click();
  await expect(
    page.getByRole("link", { name: "Open conversion JSON" }),
  ).toHaveAttribute("href", /hToG/);
  await page.getByLabel("Hijri date (YYYY-MM-DD)").fill("invalid");
  await expect(
    page.getByRole("link", { name: "Open conversion JSON" }),
  ).toHaveCount(0);
  await page.getByLabel("Hijri date (YYYY-MM-DD)").fill("1448-09-01");
  await expect(
    page.getByRole("link", { name: "Open conversion JSON" }),
  ).toHaveAttribute("href", /hToG/);
  await page.getByRole("switch", { name: "Formatted JSON" }).click();
  await expect(page.getByLabel("Example request JSON")).toContainText(
    "Request specimen",
  );
  await page
    .getByRole("switch", { name: "Show seconds in time display" })
    .click();
  await expect(page.getByText("Time format specimen: HH:MM:SS")).toBeVisible();
});

test("actual motion playback and cleanup respect preferences", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/design-system");
  await expect(page.locator(".sa-studio")).toHaveAttribute(
    "data-motion-ready",
    "true",
  );
  await page.getByRole("button", { name: "Play orbit" }).click();
  await expect(page.locator(".sa-lottie svg")).toHaveCount(1);
  await page.getByRole("button", { name: "Pause orbit" }).click();
  await expect(page.locator(".sa-lottie svg")).toHaveCount(0);
  await page.getByRole("button", { name: "Play orbit" }).click();
  await expect(page.locator(".sa-lottie svg")).toHaveCount(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".sa-lottie svg")).toHaveCount(0);
  await expect(page.locator(".sa-studio")).not.toHaveAttribute(
    "data-motion-ready",
    "true",
  );
});

test("automated accessibility scan in both themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const theme of ["light", "dark"]) {
    await page.goto("/design-system");
    if (theme === "dark")
      await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator(".sa-studio")).toHaveAttribute(
      "data-theme",
      theme,
    );
    await expect(page.locator(".sa-studio")).toHaveCSS(
      "background-color",
      theme === "dark" ? "rgb(16, 30, 36)" : "rgb(247, 246, 240)",
    );
    await expect(page.locator(".sa-studio")).toHaveCSS(
      "transition-property",
      "none",
    );
    await expect(page.locator(".sa-trust-pattern strong").first()).toHaveCSS(
      "color",
      theme === "dark" ? "rgb(247, 246, 240)" : "rgb(16, 45, 41)",
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      });
    });
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const violations = await page.evaluate(async () => {
      const axe = (
        window as unknown as {
          axe: {
            run: (
              root: Document,
              options: unknown,
            ) => Promise<{
              violations: {
                id: string;
                nodes: { target: unknown; failureSummary?: string }[];
              }[];
            }>;
          };
        }
      ).axe;
      return (
        await axe.run(document, {
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
          },
        })
      ).violations.map((v) => ({
        id: v.id,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          failure: n.failureSummary,
        })),
      }));
    });
    expect(violations, theme).toEqual([]);
  }
});

test("shared primitives expose honest validation and interactive states", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  const catalog = page.locator("#primitives");
  await expect(catalog).toBeVisible();
  await catalog.getByRole("button", { name: "Apply specimen" }).click();
  const field = catalog.getByLabel("Specimen label");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(
    catalog.getByText("Enter a label before applying."),
  ).toBeVisible();
  await field.fill("Daily practice");
  await catalog.getByRole("button", { name: "Apply specimen" }).click();
  await expect(field).toHaveAttribute("aria-invalid", "false");
  await expect(catalog.getByText("Applied: Daily practice")).toBeVisible();
  await catalog.getByRole("checkbox", { name: "Select specimen" }).check();
  await expect(catalog.getByText("Selected", { exact: true })).toBeVisible();
  await catalog
    .getByRole("switch", { name: "Enable specimen preference" })
    .click();
  await expect(catalog.getByText("Enabled", { exact: true })).toBeVisible();
  await catalog.getByText("Component usage notes").click();
  await expect(catalog.getByText(/Use a checkbox for selection/)).toBeVisible();
  await expect(
    catalog.getByRole("button", { name: "Unavailable action" }),
  ).toBeDisabled();
  await catalog.getByRole("button", { name: "Reset specimen" }).click();
  await expect(field).toHaveValue("");
  await expect(catalog.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByRole("button", { name: "Play orbit" })).toBeDisabled();
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width === 1440 || width === 390) {
      await catalog.screenshot({
        path: testInfo.outputPath("primitives-light-" + width + ".png"),
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await catalog.screenshot({
    path: testInfo.outputPath("primitives-dark-1440.png"),
    animations: "disabled",
  });
});

test("advanced components and product specimens preserve keyboard and responsive contracts", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  await expect(page.locator("#icons .sa-icon-specimen")).toHaveCount(24);
  const advanced = page.locator("#advanced");
  const opener = advanced.getByRole("button", { name: "Open specimen dialog" });
  await opener.click();
  const dialog = page.getByRole("dialog", { name: "Confirm specimen" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await dialog.getByRole("button", { name: "Confirm specimen" }).click();
  await expect(advanced.getByText("Confirmed locally")).toBeVisible();
  const summary = advanced.getByRole("tab", { name: "Summary" });
  await summary.focus();
  await page.keyboard.press("ArrowRight");
  await expect(advanced.getByRole("tab", { name: "Details" })).toBeFocused();
  await expect(advanced.getByRole("tab", { name: "Details" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(advanced.getByRole("tabpanel")).toContainText(
    "Keyboard navigation",
  );
  await advanced.getByText("Spacing guidance").click();
  await expect(
    advanced.getByText("Use the shared spacing scale."),
  ).toBeVisible();
  const products = page.locator("#product-specimens");
  await expect(products.locator(".sa-countdown")).toHaveAttribute(
    "data-state",
    "unavailable",
  );
  await expect(products.locator(".sa-prayer-table tbody tr")).toHaveCount(5);
  await expect(products.locator(".sa-bearing strong")).toHaveText(
    /\d{1,3}\.\d°/,
  );
  await expect(page.locator("#section-specimens .sa-feature-tile")).toHaveCount(
    3,
  );
  await page.getByRole("button", { name: "Toggle sample surface" }).click();
  await expect(page.locator(".sa-motion-specimen")).toHaveAttribute(
    "data-inverted",
    "true",
  );
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width === 1440 || width === 390) {
      await products.screenshot({
        path: testInfo.outputPath("products-light-" + width + ".png"),
        animations: "disabled",
      });
      await page.locator("#section-specimens").screenshot({
        path: testInfo.outputPath("sections-light-" + width + ".png"),
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator("#advanced").screenshot({
    path: testInfo.outputPath("advanced-dark-1440.png"),
    animations: "disabled",
  });
  await products.screenshot({
    path: testInfo.outputPath("products-dark-1440.png"),
    animations: "disabled",
  });
});

test("remaining control and section families work independently", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  const controls = page.locator("#control-library");
  await controls.getByRole("radio", { name: "Compact" }).check();
  await expect(controls.getByText("Selected density: compact")).toBeVisible();
  await controls.getByRole("slider").focus();
  await page.keyboard.press("End");
  await expect(controls.getByLabel("Intensity: 100%")).toHaveValue("100");
  await controls.getByLabel("Local notes").fill("A local note");
  await controls.getByRole("button", { name: "Start specimen" }).click();
  await expect(
    controls.getByRole("button", { name: "Processing specimen" }),
  ).toBeDisabled();
  await expect(controls.getByText("Loading local specimen")).toBeVisible();
  await controls.getByRole("button", { name: "Finish specimen" }).click();
  await expect(
    controls.getByRole("button", { name: "Start specimen" }),
  ).toBeEnabled();
  const tooltip = controls.getByRole("button", { name: "About this control" });
  await tooltip.focus();
  await expect(controls.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(controls.getByRole("tooltip")).toBeHidden();
  await expect(page.locator("#solar-specimen .sa-solar-value")).toHaveText("—");
  await expect(page.locator(".sa-calendar-table caption")).toHaveText(
    "December 2026",
  );
  const patterns = page.locator("#pattern-library");
  const navigation = patterns.getByRole("navigation", {
    name: "Navigation specimen",
  });
  const productLink = navigation.getByRole("link", {
    name: "Product components",
  });
  await expect(productLink).toBeHidden();
  await navigation.getByText("Navigation links", { exact: true }).click();
  await expect(productLink).toBeVisible();
  await expect(productLink).toHaveAttribute("href", "#product-specimens");
  await expect(
    patterns.locator("#footer-pattern").getByRole("link", {
      name: "Product components",
    }),
  ).toHaveAttribute("href", "#product-specimens");
  await patterns.getByText("What is calculated guidance?").click();
  await expect(
    patterns.getByText("It is not an authority-confirmed religious date."),
  ).toBeVisible();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width !== 320) {
      await controls.screenshot({
        path: testInfo.outputPath("controls-" + width + ".png"),
        animations: "disabled",
      });
      await patterns.screenshot({
        path: testInfo.outputPath("patterns-" + width + ".png"),
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await patterns.screenshot({
    path: testInfo.outputPath("patterns-dark.png"),
    animations: "disabled",
  });
});
