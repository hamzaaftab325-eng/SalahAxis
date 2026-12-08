import { expect, test } from "@playwright/test";

test("dedicated converter uses native methods, reverses dates and fits the viewport", async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.goto("/hijri-converter");
  const result = page.getByTestId("hc-result");
  const method = page.getByRole("combobox", {
    name: "Calendar method",
    exact: true,
  });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await method.selectOption("MATHEMATICAL");
  await page.getByLabel("Gregorian date", { exact: true }).fill("2024-03-11");
  await page.getByRole("button", { name: "Convert date", exact: true }).click();
  await expect(result).toContainText("1 Ramadan 1445 AH");
  await expect(result).toContainText("Not locally confirmed.");
  await page.getByRole("button", { name: "Reverse conversion" }).click();
  await expect(page.getByLabel("Hijri year (AH)")).toHaveValue("1445");
  await expect(page.getByLabel("Hijri month")).toHaveValue("9");
  await expect(page.getByLabel("Hijri day")).toHaveValue("1");
  await page.getByRole("button", { name: "Convert date", exact: true }).click();
  await expect(result).toContainText("11 March 2024");
  await method.selectOption("UAQ");
  await expect(result).not.toContainText("11 March 2024");
  await page.getByLabel("Hijri year (AH)").fill("1000");
  await page.getByRole("button", { name: "Convert date", exact: true }).click();
  await expect(
    page.getByText(/Date unavailable for this method/),
  ).toBeVisible();
  await page.getByRole("button", { name: "Gregorian → Hijri" }).click();
  await page.getByLabel("Gregorian date", { exact: true }).fill("2024-03-11");
  const response = await page.request.get(
    "/v1/gToH/2024-03-11?calendarMethod=UAQ",
  );
  expect(response.ok()).toBe(true);
  const value = await response.json();
  await page.getByRole("button", { name: "Convert date", exact: true }).click();
  await expect(result).toContainText(String(value.date.year) + " AH");
  await expect(result).toContainText("Umm al-Qura");
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await expect(page.locator(".hc-shell")).toHaveAttribute(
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
      await expect(result).toBeVisible();
      for (const selector of [
        ".hc-hero-art img",
        ".hc-editorial img",
        ".hc-variation img",
      ]) {
        const image = page.locator(selector);
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((element: HTMLImageElement) => element.decode());
      }
      await page.screenshot({
        path: testInfo.outputPath(
          "hijri-converter-" + colorScheme + "-" + width + ".png",
        ),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
  await page.getByRole("button", { name: "Today’s date" }).click();
  await expect(result).toContainText("Umm al-Qura");
});

test("converter reports failed responses without stale dates", async ({
  page,
}) => {
  await page.goto("/hijri-converter");
  await page.route("**/v1/gToH/**", (route) =>
    route.fulfill({ status: 503, body: "{}" }),
  );
  await page.getByRole("button", { name: "Today’s date" }).click();
  await expect(
    page.getByText(/Date unavailable for this method/),
  ).toBeVisible();
  await expect(page.getByTestId("hc-result")).toContainText(
    "Your date appears here",
  );
});
