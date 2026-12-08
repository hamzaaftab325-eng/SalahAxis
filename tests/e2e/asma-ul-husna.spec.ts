import { expect, test } from "@playwright/test";

test("names page preserves the release gate and responsive reading layout", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.goto("/99-names-of-allah");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "99 Names of",
  );
  await expect(page.getByTestId("an-review")).toContainText(
    "Content review in progress",
  );
  await expect(page.getByLabel("Search names", { exact: true })).toBeDisabled();
  await expect(page.getByLabel("Sort names", { exact: true })).toBeDisabled();
  await expect(
    page.getByRole("link", {
      name: "Read the 99 Names of Allah at Islamic Relief →",
    }),
  ).toHaveAttribute(
    "href",
    "https://islamic-relief.org/99-names-of-allah-al-asma-ul-husna/",
  );
  await expect(page.locator(".an-name-card")).toHaveCount(0);
  await expect(page.locator(".an-complete")).toHaveCount(0);
  const api = await page.request.get("/v1/asmaAlHusna");
  expect(api.status()).toBe(503);
  expect(await api.json()).toMatchObject({ status: "unavailable" });
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await expect(page.locator(".an-shell")).toHaveAttribute(
      "data-theme",
      colorScheme,
    );
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      await expect(page.getByTestId("an-review")).toBeVisible();
      for (const selector of [".an-hero-art img", ".an-about-art img"]) {
        await page.locator(selector).scrollIntoViewIfNeeded();
        await page
          .locator(selector)
          .evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.screenshot({
        path: testInfo.outputPath(
          "names-" + colorScheme + "-" + width + ".png",
        ),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page
    .getByText("What does Asma ul Husna mean?", { exact: true })
    .click();
  await expect(
    page.getByText(/Asma ul Husna refers to the beautiful names/),
  ).toBeVisible();
});
