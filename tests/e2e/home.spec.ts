import { expect, test } from "@playwright/test";

test("homepage renders the selected responsive layout and actual native prayer times", async ({
  page,
}, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Faith\. Time\.\s*Precision\./ }),
  ).toBeVisible();
  await expect(page.locator(".home-hero-art img")).toHaveJSProperty(
    "complete",
    true,
  );
  await expect(page.locator(".home-hero-art img")).toHaveJSProperty(
    "naturalWidth",
    1648,
  );
  await expect(page.locator(".home-essential .home-tool")).toHaveCount(6);
  await expect(
    page.getByRole("heading", { name: "Understanding Islamic time" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "How SalahAxis works" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Frequently asked questions" }),
  ).toBeVisible();
  await expect(page).toHaveTitle(/Prayer Times, Qibla Finder/);
  await expect(page.locator(".home-time").first().locator("strong")).toHaveText(
    /\d{2}:\d{2} (AM|PM)/,
    { timeout: 20000 },
  );
  await expect(page.locator(".home-dial-content time")).toHaveText(
    /\d{2}:\d{2}:\d{2}/,
  );
  await expect(page.locator(".home-bearing-value")).toHaveText(
    /\d{1,3}\.\d°/,
  );
  await expect(page.locator(".home-daylight-value")).toHaveText(
    /\d+h \d{2}m/,
  );
  await expect(page.locator(".home-api-excerpt code")).toContainText(
    '"timings"',
  );
  await expect(
    page.getByRole("link", { name: "View formatted calculation" }),
  ).toBeVisible();
  await page.getByLabel("Calculation", { exact: true }).selectOption("1");
  await expect(
    page.getByRole("link", { name: "View formatted calculation" }),
  ).toHaveAttribute("href", /method%3D1/);
  await page.screenshot({
    path: testInfo.outputPath("homepage-light.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("homepage-mobile-light.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Dark mode" }).click();
  await expect(page.locator(".home-shell")).toHaveAttribute(
    "data-theme",
    "dark",
  );
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBeTruthy();
  }
  await page.screenshot({
    path: testInfo.outputPath("homepage-mobile-dark.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
});

test("API viewer preserves native JSON and rejects external or credential-bearing requests", async ({
  page,
}) => {
  await page.goto("/api-viewer?request=%2Fv1%2Fmethods");
  await expect(page.getByText("HTTP 200", { exact: true })).toBeVisible();
  await expect(page.getByLabel("API response")).toContainText("Karachi");
  await page.getByRole("button", { name: "Compact JSON" }).click();
  await expect(
    page.getByRole("button", { name: "Pretty print" }),
  ).toBeVisible();
  await page.getByLabel("GET endpoint").fill("https://example.com");
  await expect(
    page.getByRole("button", { name: "Send request" }),
  ).toBeDisabled();
  await page.getByLabel("GET endpoint").fill("/v1/methods?apiKey=example");
  await expect(
    page.getByRole("button", { name: "Send request" }),
  ).toBeDisabled();
});

test("premium homepage search, location picker and mobile navigation remain usable", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("/");
  await page.getByRole("button", { name: "Search SalahAxis" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Search tools and resources").fill("Qibla");
  await expect(
    page.getByRole("dialog").getByRole("link", { name: "Qibla Finder" }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Search SalahAxis" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Search SalahAxis" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Search SalahAxis" }),
  ).toBeFocused();
  await page.getByLabel("Change location").click();
  await expect(page.getByLabel("Country code")).toBeVisible();
  await page.getByLabel("Change location").click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Open navigation" }).click();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close navigation" }).click();
  await page.getByRole("link", { name: "Explore Tools" }).click();
  await expect(page).toHaveURL(/#tools$/);
});
