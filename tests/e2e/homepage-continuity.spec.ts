import { expect, test, type Page } from "@playwright/test";

const firstTime = ".lp-prayer-tile:first-child strong";

async function selectLahore(page: Page) {
  await page.getByRole("button", { name: /Change location:/ }).click();
  const search = page.getByRole("searchbox", { name: "Search city" });
  await expect(search).toBeEnabled();
  await search.fill("Lahore");
  const city = page.getByLabel("City", { exact: true });
  const option = city.getByRole("option", { name: "Lahore", exact: true });
  await expect(option).toHaveCount(1);
  await city.selectOption({ label: "Lahore" });
  await page.getByRole("button", { name: "Apply location" }).click();
}

async function exposeSettings(page: Page) {
  const disclosure = page.getByRole("button", { name: /Calculation settings/ });
  if (await disclosure.isVisible()) await disclosure.click();
}

for (const hijri of [false, true]) {
  test(`Lahore Karachi Hanafi survives the ${hijri ? "Hijri Monthly" : "Weekly"} planner handoff`, async ({
    page,
  }) => {
    await page.goto("/");
    await selectLahore(page);
    await exposeSettings(page);
    await page.getByLabel("Calculation method").selectOption("1");
    await page.getByLabel("Asr convention").selectOption("1");
    const expectedPath = hijri
      ? "/v1/hijriCalendarByCity/"
      : "/v1/calendarByCity/";
    const calendar = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname.startsWith(expectedPath) &&
        response.ok(),
    );
    await page
      .locator(hijri ? "#tools" : "#prayer-times")
      .getByRole("link", {
        name: hijri ? /Hijri prayer timetable/ : "Open Prayer Times planner",
      })
      .click();
    const response = await calendar;
    const params = new URL(response.url()).searchParams;
    expect(params.get("method")).toBe("1");
    expect(params.get("school")).toBe("1");
    expect(params.get("city")).toBe("Lahore");
    expect(params.get("country")).toBe("PK");
    expect(params.get("cityId")).toMatch(/^\d+$/);
    const native = await response.json();
    expect(native.metadata.city.name).toBe("Lahore");
    expect(native.metadata.location.coordinates.latitude).toBeCloseTo(31.55, 1);
    expect(native.metadata.location.coordinates.longitude).toBeCloseTo(
      74.34,
      1,
    );
    await expect(
      page.getByRole("button", { name: /Change city.*Lahore/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: hijri ? "Monthly" : "Weekly",
        exact: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", {
        name: hijri ? "Hijri" : "Gregorian",
        exact: true,
      }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: "Download CSV" }),
    ).toBeEnabled();
  });
}

for (const outcome of ["success", "failure"] as const) {
  test(`late GPS ${outcome} leaves the manually selected city in place`, async ({
    page,
  }) => {
    await page.addInitScript(() => {
      navigator.geolocation.getCurrentPosition = (success, failure) => {
        Object.assign(window, {
          completeLocation: () =>
            success({
              coords: { latitude: 51.5, longitude: -0.12 },
            } as GeolocationPosition),
          failLocation: () =>
            failure?.({ code: 1 } as GeolocationPositionError),
        });
      };
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Detect my location" }).click();
    await expect(
      page.getByRole("button", { name: "Locating…" }),
    ).toBeDisabled();
    await selectLahore(page);
    await page.evaluate((outcome) => {
      const pending = window as unknown as {
        completeLocation(): void;
        failLocation(): void;
      };
      if (outcome === "success") pending.completeLocation();
      else pending.failLocation();
    }, outcome);
    await expect(
      page.getByRole("button", { name: /Change location: Lahore/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Detect my location" }),
    ).toBeEnabled();
    await expect(
      page.locator(".lp-prayer-feedback [role=status]"),
    ).not.toContainText(/denied|unavailable/);
    await expect(page.locator(firstTime)).toHaveText(/\d{2}:\d{2}/);
  });
}

test("device planner handoff keeps precise coordinates out of the page URL", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 31.520389, longitude: 74.358749 });
  await page.goto("/");
  await page.getByRole("button", { name: "Detect my location" }).click();
  await expect(
    page.getByText(/Detected location · Asia\/Karachi/),
  ).toBeVisible();
  const next = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/v1/nextPrayer" && response.ok(),
  );
  await page.getByRole("link", { name: "Open Prayer Times planner" }).click();
  const params = new URL((await next).url()).searchParams;
  expect(params.get("latitude")).toBe("31.520389");
  expect(params.get("longitude")).toBe("74.358749");
  expect(new URL(page.url()).searchParams.has("latitude")).toBe(false);
  expect(new URL(page.url()).searchParams.has("longitude")).toBe(false);
});

test("a countdown timeout keeps daily results available and retry restores the ring", async ({
  page,
}) => {
  let hold = true;
  await page.route("**/v1/nextPrayerByCity?**", async (route) => {
    if (!hold) await route.continue();
  });
  await page.goto("/");
  await expect(page.locator(firstTime)).toHaveText(/\d{2}:\d{2}/);
  const time = await page.locator(firstTime).textContent();
  const ring = page.locator(".lp-prayer .sa-countdown");
  await expect(ring).toHaveAttribute("data-state", "loading");
  await expect(page.getByText(/Countdown request timed out/)).toBeVisible({
    timeout: 12000,
  });
  await expect(ring).toHaveAttribute("data-state", "unavailable");
  await expect(page.locator(firstTime)).toHaveText(time!);
  hold = false;
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(ring).toHaveAttribute("data-state", "ready");
  await expect(page.locator(firstTime)).toHaveText(time!);
});

test("rapid method changes never display an older schedule under the new method", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator(firstTime)).toHaveText(/\d{2}:\d{2}/);
  await exposeSettings(page);
  let releaseKarachi!: () => void;
  let releaseIsna!: () => void;
  const karachi = new Promise<void>((resolve) => {
    releaseKarachi = resolve;
  });
  const isna = new Promise<void>((resolve) => {
    releaseIsna = resolve;
  });
  await page.route("**/v1/timingsByCity/**", async (route) => {
    const method = new URL(route.request().url()).searchParams.get("method");
    if (method === "1") await karachi;
    if (method === "2") await isna;
    await route.continue().catch(() => {});
  });
  const method = page.getByLabel("Calculation method");
  try {
    await method.selectOption("1");
    await expect(page.locator(firstTime)).toHaveText("—");
    const nativeData = page.waitForResponse(
      (response) =>
        response.url().includes("/v1/timingsByCity/") &&
        new URL(response.url()).searchParams.get("method") === "2" &&
        response.ok(),
    );
    await method.selectOption("2");
    await expect(page.locator(firstTime)).toHaveText("—");
    releaseIsna();
    await nativeData;
    await expect(page.locator(firstTime)).toHaveText(/\d{2}:\d{2}/);
    const actual = await page.locator(firstTime).textContent();
    releaseKarachi();
    await expect(method).toHaveValue("2");
    await expect(page.locator(firstTime)).toHaveText(actual!);
  } finally {
    releaseKarachi();
    releaseIsna();
  }
});

for (const outcome of [
  { code: 1, message: /permission was denied/ },
  { code: 3, message: /detection timed out/ },
]) {
  test(`position error ${outcome.code} offers manual recovery`, async ({
    page,
  }) => {
    await page.addInitScript((code) => {
      navigator.geolocation.getCurrentPosition = (_success, failure) =>
        failure?.({ code } as GeolocationPositionError);
    }, outcome.code);
    await page.goto("/");
    await page.getByRole("button", { name: "Detect my location" }).click();
    await expect(
      page.locator(".lp-prayer-feedback [role=status]"),
    ).toContainText(outcome.message);
    await selectLahore(page);
    await expect(
      page.locator(".lp-prayer-feedback [role=status]"),
    ).not.toContainText(outcome.message);
    await expect(page.locator(firstTime)).toHaveText(/\d{2}:\d{2}/);
  });
}
