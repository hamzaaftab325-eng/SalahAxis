import { expect, test } from "@playwright/test";

test("Qibla finder uses real native bearings, location selection and responsive layout", async ({
  page,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/qibla-finder");
  await expect(page.locator("main section").first()).toHaveClass("qf-hero");
  await expect(page.locator("#qibla-about")).toBeVisible();
  await expect(page.locator("#qibla-compass")).toBeVisible();
  expect(
    await page
      .locator("#qibla-how")
      .evaluate((element) =>
        Boolean(
          element.compareDocumentPosition(
            document.getElementById("qibla-compass")!,
          ) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
  ).toBe(true);
  expect(
    await page
      .locator("#qibla-compass")
      .evaluate((element) =>
        Boolean(
          element.compareDocumentPosition(
            document.getElementById("qibla-about")!,
          ) & Node.DOCUMENT_POSITION_FOLLOWING,
        ),
      ),
  ).toBe(true);
  await expect(
    page.getByRole("heading", { name: "Hold your phone naturally." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Open compass" }).click();
  await expect(page).toHaveURL(/#qibla-compass$/);
  const bearing = page.getByTestId("qibla-bearing");
  const needle = page.getByTestId("qibla-map-arrow");
  await expect(bearing).toHaveText(/\d+\.\d°/, { timeout: 20000 });
  const directory = await request.get("/location-index/PK.json");
  expect(directory.ok()).toBe(true);
  const cities = await directory.json();
  const islamabad = cities.find(
    (city: { name: string }) => city.name === "Islamabad",
  );
  const response = await request.get(
    "/v1/qibla/" + islamabad.latitude + "/" + islamabad.longitude,
  );
  expect(response.ok()).toBe(true);
  const result = await response.json();
  expect(result.northReference).toBe("true");
  await expect(bearing).toHaveText(result.direction.toFixed(1) + "°");
  await expect(
    page.getByText("Distance to Kaaba", { exact: true }).locator(".."),
  ).toContainText(/3,\d{3} km/);
  await expect(needle).toHaveAttribute(
    "data-bearing",
    String(result.direction),
  );
  await expect(needle).toHaveAttribute(
    "transform",
    "rotate(" + result.direction + " 200 200)",
  );
  await expect(page.getByText("Default city · not detected")).toBeVisible();
  await expect(page.getByTestId("qibla-north-map")).toBeVisible();
  await expect(page.getByTestId("qibla-map-kaaba-marker")).toBeVisible();
  await expect(page.getByTestId("qibla-bearing")).toHaveCount(1);
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);

  await page.getByRole("button", { name: /Choose city/ }).click();
  const picker = page.getByRole("region", { name: "Choose your location" });
  await expect(picker.getByLabel("Country or territory")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Country or territory").selectOption("GB");
  await expect(picker.getByLabel("Search city")).toBeEnabled({
    timeout: 20000,
  });
  await picker.getByLabel("Search city").fill("London");
  const city = picker.getByLabel("City", { exact: true });
  await expect(city).toBeEnabled();
  const option = city.getByRole("option", { name: /^London\b/ }).first();
  const cityId = await option.getAttribute("value");
  expect(cityId).toBeTruthy();
  await city.selectOption(cityId!);
  await picker.getByRole("button", { name: "Apply location" }).click();
  await expect(page.locator(".qf-location")).toContainText(
    "London, United Kingdom",
  );
  await expect(bearing).not.toHaveText(result.direction.toFixed(1) + "°");
  await expect(picker).toBeHidden();

  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await expect(page.locator(".qf-shell")).toHaveAttribute(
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
      await expect(
        page.getByRole("button", { name: "Use my current location" }),
      ).toBeVisible();
      await expect(page.locator(".qf-dial")).toBeVisible();
      await expect(page.locator(".qf-dial-labels")).toHaveCount(4);
      await expect(page.locator(".qf-dial radialGradient")).toHaveCount(2);
      await expect(page.getByTestId("qibla-bearing")).toBeVisible();
      const dial = await page.locator(".qf-dial").boundingBox();
      expect(dial?.width).toBeGreaterThan(200);
      await expect(page.locator(".qf-dial [style]")).toHaveCount(0);
      await page
        .locator(".qf-hero-art img")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.locator(".qf-guidance-art img").scrollIntoViewIfNeeded();
      await page
        .locator(".qf-guidance-art img")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.locator(".qf-globe-art").scrollIntoViewIfNeeded();
      await page
        .locator(".qf-globe-art")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.locator(".qf-sanctuary-art").scrollIntoViewIfNeeded();
      await page
        .locator(".qf-sanctuary-art")
        .evaluate((img: HTMLImageElement) => img.decode());
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: testInfo.outputPath(
          "qibla-" + colorScheme + "-" + width + ".png",
        ),
        fullPage: true,
        animations: "disabled",
      });
    }
  }
});

test("Qibla compass handles permissions, motion and undefined directions", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 33.6844, longitude: 73.0479 });
  await page.goto("/qibla-finder");
  const bearing = page.getByTestId("qibla-bearing");
  await expect(bearing).toHaveText(/\d+\.\d°/);
  await page.getByRole("button", { name: "Use my current location" }).click();
  await expect(bearing).toHaveText("255.9°");
  await expect(page.getByTestId("qibla-map-arrow")).toHaveAttribute(
    "transform",
    /^rotate\(255\.9122[0-9]* 200 200\)$/,
  );
  await context.setGeolocation({ latitude: 90, longitude: 0 });
  await page.reload();
  await page.getByRole("button", { name: "Use my current location" }).click();
  await expect(
    page.getByText("A unique bearing is unavailable at these coordinates."),
  ).toBeVisible();
  await expect(bearing).toHaveText("—");
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
  await expect(page.getByTestId("qibla-map-arrow")).toHaveCount(0);
});

test("live Qibla compass handles sensor heading, calibration and fallback", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
      configurable: true,
      value: async () => "granted",
    });
    // Explicitly emulate a flat device in its natural screen orientation.
    // Headless browsers may otherwise report a rotated display or dispatch
    // trusted null-sensor events concurrently with our synthetic samples.
    Object.defineProperty(screen.orientation, "angle", {
      configurable: true,
      get: () => 0,
    });
    for (const type of ["deviceorientation", "deviceorientationabsolute"]) {
      window.addEventListener(
        type,
        (event) => {
          if (event.isTrusted) event.stopImmediatePropagation();
        },
        true,
      );
    }
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/qibla-finder");
  const bearing = page.getByTestId("qibla-bearing");
  await expect(bearing).toHaveText(/\d+\.\d°/);
  const value = await bearing.innerText();
  await page.getByRole("button", { name: "Enable live compass" }).click();
  const status = page.getByTestId("qibla-sensor-status");
  await expect(status).toContainText("Waiting");
  const send = (alpha: number, beta = 0, absolute = true) =>
    page.evaluate(
      ({ alpha, beta, absolute }) => {
        window.dispatchEvent(
          new DeviceOrientationEvent(
            absolute ? "deviceorientationabsolute" : "deviceorientation",
            { alpha, beta, gamma: 0, absolute },
          ),
        );
      },
      { alpha, beta, absolute },
    );
  await page.getByText("Sensor diagnostics", { exact: true }).click();
  const diagnostics = page.getByTestId("qibla-diagnostics");
  await send(270, 0, false);
  await expect(status).toContainText("Waiting");
  await expect(diagnostics).toContainText("Relative orientation only");
  await send(270);
  await expect(status).toContainText("north reference unverified");
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-90 200 200)",
  );
  await expect(bearing).toHaveText(value);
  await expect(page.getByTestId("qibla-alignment")).toHaveCount(0);
  await page.getByText("Calibrate to true north", { exact: true }).click();
  await page.getByRole("button", { name: "Confirm true north" }).click();
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(0 200 200)",
  );
  await expect(page.getByTestId("qibla-alignment")).toBeVisible();
  await send(180);
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-90 200 200)",
  );
  // A 60-degree tilt is now a valid handheld pose, not a rejection.
  await send(270, 60);
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(0 200 200)",
  );
  await expect(status).toContainText("User-calibrated");
  await send(180, 60);
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-90 200 200)",
  );
  await expect(bearing).toHaveText(value);
  // A short invalid burst hides the needle without replacing the dial.
  await page.evaluate(() => {
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientationabsolute", {
        alpha: 180,
        beta: 90,
        gamma: 0,
        absolute: true,
      }),
    );
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientationabsolute", {
        alpha: 180,
        beta: 60,
        gamma: 0,
        absolute: true,
      }),
    );
  });
  await expect(status).toContainText("User-calibrated");
  await expect(page.getByTestId("qibla-north-map")).toHaveCount(0);
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-90 200 200)",
  );
  // Near-vertical top edge has no stable horizontal heading.
  await send(180, 90);
  await expect(status).toContainText("Calibration cleared");
  await expect(page.getByTestId("qibla-alignment")).toHaveCount(0);
  await expect(page.getByTestId("qibla-north-map")).toBeVisible();
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
  await page.getByRole("button", { name: "Point phone forward" }).click();
  await expect(status).toContainText("Waiting");
  await send(270, 90);
  await expect(status).toContainText("north reference unverified");
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-90 200 200)",
  );
  const angle = await page
    .getByTestId("qibla-live-dial")
    .getAttribute("data-screen-angle");
  await send(180, 90);
  await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
    "transform",
    "rotate(-180 200 200)",
  );
  await expect(page.getByTestId("qibla-live-dial")).not.toHaveAttribute(
    "data-screen-angle",
    angle!,
  );
  await expect(bearing).toHaveText(value);
  await expect(page.getByTestId("qibla-alignment")).toHaveCount(0);
  await expect(status).toContainText("No usable heading received", {
    timeout: 8000,
  });
  await expect(page.getByTestId("qibla-north-map")).toBeVisible();
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
  await page.getByRole("button", { name: "Stop live compass" }).click();
  await expect(
    page.getByText("North-up map · not a live compass"),
  ).toBeVisible();
  await expect(bearing).toHaveText(value);
});

test("live Qibla compass preserves north-up map on permission denial", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
      configurable: true,
      value: async () => "denied",
    });
  });
  await page.goto("/qibla-finder");
  await page.getByRole("button", { name: "Enable live compass" }).click();
  await expect(page.getByTestId("qibla-sensor-status")).toContainText(
    "permission was denied",
  );
  await expect(page.getByTestId("qibla-north-map")).toBeVisible();
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
});

test("no hardware heading leaves a fixed north-up map with a real Qibla arrow", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
      configurable: true,
      value: async () => "granted",
    });
    for (const type of ["deviceorientation", "deviceorientationabsolute"]) {
      window.addEventListener(
        type,
        (event) => {
          if (event.isTrusted) event.stopImmediatePropagation();
        },
        true,
      );
    }
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/qibla-finder");
  const bearing = page.getByTestId("qibla-bearing");
  await expect(bearing).toHaveText(/\d+\.\d°/);
  const original = await bearing.innerText();
  await page.getByRole("button", { name: "Enable live compass" }).click();
  const status = page.getByTestId("qibla-sensor-status");
  await expect(status).toContainText("Waiting");
  await page.evaluate(() => {
    window.dispatchEvent(
      new DeviceOrientationEvent("deviceorientationabsolute", {
        absolute: true,
      }),
    );
  });
  await expect(status).toContainText("Waiting");
  await expect(status).toContainText("No usable heading received", {
    timeout: 8000,
  });
  const map = page.getByTestId("qibla-north-map");
  const arrow = page.getByTestId("qibla-map-arrow");
  await expect(map).toBeVisible();
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
  const transform = await arrow.getAttribute("transform");
  expect(transform).toBeTruthy();
  await map.scrollIntoViewIfNeeded();
  const box = await map.boundingBox();
  if (!box) throw Error("Map geometry unavailable");
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.14);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.86, box.y + box.height / 2, {
    steps: 12,
  });
  await page.mouse.up();
  await expect(arrow).toHaveAttribute("transform", transform!);
  await expect(bearing).toHaveText(original);
  await expect(
    page.getByText("North-up map · not a live compass"),
  ).toBeVisible();
});

test("live needle uses exact geographic bearing on initial mount and recovery with motion enabled", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(DeviceOrientationEvent, "requestPermission", {
      configurable: true,
      value: async () => "granted",
    });
    Object.defineProperty(screen.orientation, "angle", {
      configurable: true,
      get: () => 0,
    });
    for (const type of ["deviceorientation", "deviceorientationabsolute"]) {
      window.addEventListener(
        type,
        (event) => {
          if (event.isTrusted) event.stopImmediatePropagation();
        },
        true,
      );
    }
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/qibla-finder");
  const map = page.getByTestId("qibla-map-arrow");
  await expect(map).toHaveAttribute("data-bearing", /\d+/);
  const geographic = await map.getAttribute("data-bearing");
  await page.getByRole("button", { name: "Enable live compass" }).click();
  const status = page.getByTestId("qibla-sensor-status");
  await expect(status).toContainText("Waiting");
  const send = (beta: number) =>
    page.evaluate((beta) => {
      window.dispatchEvent(
        new DeviceOrientationEvent("deviceorientationabsolute", {
          alpha: 36,
          beta,
          gamma: 0,
          absolute: true,
        }),
      );
    }, beta);
  const checkNeedle = async () => {
    const needle = page.getByTestId("qibla-needle");
    await expect(needle).toBeVisible();
    expect(await needle.getAttribute("transform")).toBe(
      "rotate(" + geographic + " 200 200)",
    );
    await expect(page.getByTestId("qibla-dial-rotation")).toHaveAttribute(
      "transform",
      "rotate(-324 200 200)",
    );
    const angle = Number(
      await page
        .getByTestId("qibla-live-dial")
        .getAttribute("data-screen-angle"),
    );
    expect(angle).toBeCloseTo((Number(geographic) - 324 + 360) % 360);
  };
  await send(60);
  await checkNeedle();
  await send(90);
  await expect(page.getByTestId("qibla-needle")).toHaveCount(0);
  await expect(status).toContainText("Calibration cleared");
  await expect(page.getByTestId("qibla-north-map")).toBeVisible();
  await send(60);
  await checkNeedle();
});
