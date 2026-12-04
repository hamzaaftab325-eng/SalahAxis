import { expect, test } from "@playwright/test";

test("reference-led homepage renders native data and all responsive sections", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page).toHaveTitle(/Prayer Times, Qibla Finder/);
  await expect(
    page.locator(".lp-prayer-tile").first().locator("strong"),
  ).toHaveText(/\d{2}:\d{2} (AM|PM)/, { timeout: 20000 });
  await expect(
    page.locator(".lp-prayer .sa-countdown-content time"),
  ).toHaveText(/\d{2}:\d{2}:\d{2}/);
  await expect(page.locator(".lp-prayer-tile")).toHaveCount(6);
  await expect(
    page.getByRole("link", { name: "Open Prayer Times planner" }),
  ).toHaveAttribute(
    "href",
    /^\/prayer-times\?method=3&school=0&city=Islamabad&country=PK#timetable$/,
  );
  await expect(
    page.locator(".lp-prayer-tile").filter({
      has: page.getByRole("heading", { name: "Sunrise", exact: true }),
    }),
  ).toContainText("Solar event");
  await expect(page.locator(".lp-hero .sa-countdown")).toHaveCount(0);
  await expect(page.locator(".lp-footer-art")).toHaveCount(0);
  await expect(page.locator("#faq details")).toHaveCount(5);
  await expect(
    page.getByRole("link", { name: "View monthly timetable JSON" }),
  ).toHaveAttribute("href", /calendarByCity/);
  const settings = page.getByRole("button", { name: /Calculation settings/ });
  if (await settings.isVisible()) await settings.click();
  await page.getByLabel("Calculation method").selectOption("1");
  await expect(
    page.getByRole("link", { name: "View monthly timetable JSON" }),
  ).toHaveAttribute("href", /method%3D1/);
  await expect(page.getByLabel("API request").locator("code")).toHaveText(
    "GET /v1/methods",
  );
  await expect(
    page.getByRole("link", { name: "Open API Explorer", exact: true }),
  ).toHaveAttribute("href", "/api-viewer?request=%2Fv1%2Fmethods");
  await expect(
    page.locator(".lp-prayer-tile").first().locator("strong"),
  ).toHaveText(/\d{2}:\d{2} (AM|PM)/);
  await expect(page.locator(".lp-hero-image img")).toHaveJSProperty(
    "complete",
    true,
  );
  expect(
    await page.locator(".lp-hero-image img").evaluate((image) => {
      return (image as HTMLImageElement).naturalWidth;
    }),
  ).toBeGreaterThan(0);
  await expect(page.locator("#faq details").first()).toHaveAttribute(
    "open",
    "",
  );
  await page
    .locator("#faq")
    .getByText("Why are prayer times different on different websites?")
    .click();
  await expect(
    page.getByText("Differences can result from coordinates", { exact: false }),
  ).toBeVisible();
  await expect(page.locator("#faq details[open]")).toHaveCount(1);
  await expect(page.locator("#faq details").first()).not.toHaveAttribute(
    "open",
    "",
  );
  await expect(page.locator("#about .lp-pillar")).toHaveCount(3);
  await expect(page.locator("#tools .lp-feature")).toHaveCount(2);
  await page
    .locator("#faq")
    .getByText("How does SalahAxis calculate prayer times?")
    .click();
  await expect(page.locator("#faq details").first()).toHaveAttribute(
    "open",
    "",
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  await navigation.getByText("For developers", { exact: true }).click();
  await expect(
    navigation.getByRole("link", { name: "API Explorer" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    navigation.getByRole("link", { name: "API Explorer" }),
  ).toBeHidden();
  for (const width of [1920, 1440, 1024, 768, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    if (width === 1440 || width === 390)
      await page.screenshot({
        path: testInfo.outputPath("landing-light-" + width + ".png"),
        fullPage: true,
        animations: "disabled",
      });
  }
  await page.getByRole("button", { name: "Dark mode", exact: true }).click();
  await expect(page.locator(".lp-shell")).toHaveAttribute("data-theme", "dark");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    await page.screenshot({
      path: testInfo.outputPath("landing-dark-" + width + ".png"),
      fullPage: true,
      animations: "disabled",
    });
  }
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await page.getByRole("button", { name: "Search SalahAxis" }).click();
  await expect(
    page.getByRole("region", { name: "Search SalahAxis" }),
  ).toBeVisible();
  await page.getByLabel("Search tools and resources").fill("Qibla");
  await expect(
    page
      .getByRole("region", { name: "Search SalahAxis" })
      .getByRole("link", { name: "Qibla Finder" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("region", { name: "Search SalahAxis" }),
  ).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Search SalahAxis" }),
  ).toBeFocused();
  await page.getByLabel(/Change location:/).click();
  await expect(
    page.getByRole("region", { name: "Choose your location" }),
  ).toBeVisible();
  await expect(page.getByLabel("Country or territory")).toBeVisible();
  await expect(page.getByLabel(/Change location:/)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("region", { name: "Choose your location" }),
  ).toBeHidden();
  await expect(page.getByLabel(/Change location:/)).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(page.getByLabel(/Change location:/)).toBeFocused();
});

test("homepage has no automatically detectable WCAG A or AA violations in either theme", async ({
  page,
}) => {
  for (const theme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".lp-shell")).toHaveAttribute(
      "data-theme",
      theme,
    );
    await expect(page.locator(".lp-shell")).toHaveCSS(
      "color",
      theme === "dark" ? "rgb(247, 246, 240)" : "rgb(20, 36, 33)",
    );
    const panel = page.locator(".lp-prayer");
    await expect(panel).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(panel).toHaveCSS("background-image", /0\.68/);
    const heroOverlap = await panel.evaluate(
      (section) =>
        document.querySelector(".lp-hero")!.getBoundingClientRect().bottom -
        section.getBoundingClientRect().top,
    );
    expect(heroOverlap).toBeGreaterThanOrEqual(24);
    expect(heroOverlap).toBeLessThanOrEqual(56);
    await expect(
      page.locator(".lp-prayer-tile").first().locator("strong"),
    ).toHaveText(/\d{2}:\d{2} (AM|PM)/, { timeout: 20000 });
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const violations = await page.evaluate(async () => {
      const axe = (
        window as unknown as {
          axe: {
            run: (
              root: Document,
              options: { runOnly: { type: string; values: string[] } },
            ) => Promise<{
              violations: {
                id: string;
                nodes: { target: string[]; failureSummary?: string }[];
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
      ).violations.map((item) => ({
        id: item.id,
        targets: item.nodes.map((node) => ({
          target: node.target,
          reason: node.failureSummary,
        })),
      }));
    });
    expect(violations, "WCAG scan: " + theme).toEqual([]);
  }
});

test("country directory searches actual cities and recalculates the selected coordinates", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const directory = await page.request.get("/location-index/countries.json");
  expect(directory.ok()).toBeTruthy();
  const manifest = (await directory.json()) as {
    cityCount: number;
    countries: { code: string }[];
  };
  expect(manifest.cityCount).toBeGreaterThan(100000);
  expect(manifest.countries.length).toBeGreaterThan(150);
  expect(manifest.countries.map((country) => country.code)).toEqual(
    expect.arrayContaining(["PK", "GB", "SA", "US"]),
  );
  await page.getByLabel(/Change location:/).click();
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker.getByLabel("Country or territory")).toBeEnabled({
    timeout: 20000,
  });
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  await picker.getByLabel("Country or territory").selectOption("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Search city").fill("London");
  const citySelect = picker.getByLabel("City", { exact: true });
  await expect(citySelect).toBeEnabled();
  await expect(citySelect).toHaveAccessibleName("City");
  await expect(picker.getByLabel("Country or territory")).toHaveAccessibleName(
    "Country or territory",
  );
  await expect(picker.getByLabel("Search city")).toHaveAccessibleName(
    "Search city",
  );
  const london = citySelect.getByRole("option", { name: /^London\b/ }).first();
  const londonValue = await london.getAttribute("value");
  if (!londonValue) throw Error("London is missing from the city dropdown");
  await citySelect.selectOption(londonValue);
  await expect(picker.getByRole("radio")).toHaveCount(0);
  await expect(citySelect).toHaveValue(londonValue);
  await expect(
    picker.getByRole("button", { name: "Apply location" }),
  ).toBeEnabled();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await picker.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBeTruthy();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
    const bounds = await picker.boundingBox();
    expect(bounds?.height).toBeLessThan(width === 1440 ? 220 : 480);
    await picker.screenshot({
      path: testInfo.outputPath("location-picker-" + width + ".png"),
      animations: "disabled",
    });
  }
  await picker.getByRole("button", { name: "Apply location" }).click();
  await expect(picker).toBeHidden();
  await expect(
    page.getByLabel("Change location: London, United Kingdom"),
  ).toBeFocused();
  await expect(
    page.getByRole("link", { name: "View monthly timetable JSON" }),
  ).toHaveAttribute("href", /latitude%3D/, { timeout: 20000 });
  await expect(
    page.locator(".lp-prayer-tile").first().locator("strong"),
  ).toHaveText(/\d{2}:\d{2} (AM|PM)/);
  await page.getByLabel(/Change location:/).click();
  await expect(picker.getByLabel("Country or territory")).toHaveValue("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled();
  await picker.getByLabel("Search city").fill("zzzz-no-such-location-zzzz");
  await expect(
    picker.getByText("No matching cities.", { exact: false }),
  ).toBeVisible();
  await expect(
    picker.getByRole("button", { name: "Apply location" }),
  ).toBeDisabled();
  await expect(citySelect).toBeDisabled();
  await expect(picker.getByLabel("Search city")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(picker).toBeHidden();
  await expect(
    page.getByLabel("Change location: London, United Kingdom"),
  ).toBeFocused();
  await page.getByLabel(/Change location:/).click();
  await expect(picker).toBeVisible();
  await picker.getByRole("button", { name: "Close location picker" }).click();
  await expect(picker).toBeHidden();
  await expect(
    page.getByLabel("Change location: London, United Kingdom"),
  ).toBeFocused();
});
