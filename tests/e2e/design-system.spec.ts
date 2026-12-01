import { expect, test } from "@playwright/test";

test("design system exposes real controls and accessible responsive previews", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/design-system");
  const shell = page.locator(".sa-shell");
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
  await expect(audio.getByRole("button", { name: "Play Adhan" })).toBeDisabled();
  await audio.getByRole("button", { name: "Mute preview" }).click();
  await expect(audio.getByRole("slider")).toBeDisabled();
  await expect(audio.getByText("Preview volume: 0%")).toBeVisible();
});
