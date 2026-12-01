import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const query = "?latitude=24.86&longitude=67.01&method=1";

test("period routes reject invalid dates and invalid next-prayer instant", async ({
  request,
}) => {
  for (const path of [
    "/v1/calendar/2026/13",
    "/v1/calendar/2100",
    "/v1/nextPrayer/31-02-2026",
  ]) {
    const response = await request.get(path + query);
    expect(response.status()).toBe(400);
  }
});

test("Gregorian calendar and next-prayer candidate use local rules", async ({
  request,
}) => {
  test.skip(!existsSync("generated/geography/boundaries/manifest.json"));
  const month = await request.get("/v1/calendar/2024/2" + query);
  expect(month.status()).toBe(200);
  const data = await month.json();
  expect(data.rows).toHaveLength(29);
  expect(data.rows[28].date).toEqual({ year: 2024, month: 2, day: 29 });
  const next = await request.get(
    "/v1/nextPrayer/01-12-2026" + query + "&at=2026-12-01T18:00:00Z",
  );
  expect(next.status()).toBe(200);
  expect(await next.json()).toMatchObject({
    status: "calculated",
    prayer: "Fajr",
    date: { year: 2026, month: 12, day: 2 },
  });
});

test("automatic next prayer, Hijri periods, method 4 and address gate", async ({
  request,
}) => {
  test.skip(!existsSync("generated/calendar/uaq.json"));
  const automatic = await request.get("/v1/nextPrayer" + query);
  expect(automatic.status()).toBe(200);
  expect(await automatic.json()).toMatchObject({ status: "calculated" });
  const city = await request.get(
    "/v1/nextPrayerByCity?city=Karachi&country=PK&method=1&at=2026-12-01T18:00:00Z",
  );
  expect(city.status()).toBe(200);
  expect(await city.json()).toMatchObject({ prayer: "Fajr" });
  const hijri = await request.get(
    "/v1/hijriCalendar/1445/9" + query + "&calendarMethod=MATHEMATICAL",
  );
  expect(hijri.status()).toBe(200);
  const data = await hijri.json();
  expect([29, 30]).toContain(data.rows.length);
  expect(data.rows[0].hijri).toMatchObject({ date: { month: 9, day: 1 } });
  const annual = await request.get("/v1/calendar/2024" + query);
  expect(annual.status()).toBe(200);
  expect((await annual.json()).rows).toHaveLength(366);
  const method4 = await request.get(
    "/v1/calendar/2024/3?latitude=21.4225&longitude=39.8262&method=4&ramadanPolicy=sunset-next-day&calendarMethod=MATHEMATICAL",
  );
  expect(method4.status()).toBe(200);
  const rows = (await method4.json()).rows;
  expect(
    rows.some((row: { options: { ramadan: boolean } }) => row.options.ramadan),
  ).toBe(true);
  expect(
    rows.some((row: { options: { ramadan: boolean } }) => !row.options.ramadan),
  ).toBe(true);
  const blocked = await request.get(
    "/v1/timingsByAddress/01-12-2026?address=Example&method=1",
  );
  expect(blocked.status()).toBe(428);
  expect(await blocked.json()).toMatchObject({
    reason: "developer-geocoding-credentials-required",
  });
});

test("annual Hijri city period and all address gates are explicit", async ({
  request,
}) => {
  test.skip(!existsSync("generated/calendar/uaq.json"));
  const year = await request.get(
    "/v1/hijriCalendarByCity/1445?city=Karachi&country=PK&method=1&calendarMethod=MATHEMATICAL",
  );
  expect(year.status()).toBe(200);
  const data = await year.json();
  expect([354, 355]).toContain(data.rows.length);
  expect(data.rows[0].hijri.date).toEqual({ year: 1445, month: 1, day: 1 });
  expect(data.rows.at(-1).hijri.date.month).toBe(12);
  for (const path of [
    "/v1/nextPrayerByAddress/01-12-2026",
    "/v1/calendarByAddress/2026",
    "/v1/hijriCalendarByAddress/1445/9",
  ]) {
    const blocked = await request.get(path + "?address=Example&method=1");
    expect(blocked.status()).toBe(428);
    expect(await blocked.json()).toMatchObject({
      reason: "developer-geocoding-credentials-required",
    });
  }
});

test("geocoding endpoint requires developer credentials and rejects unsafe input", async ({
  request,
}) => {
  const missing = await request.post("/v1/geocode", {
    data: { address: "Example" },
  });
  expect(missing.status()).toBe(428);
  expect(missing.headers()["cache-control"]).toBe("no-store");
  const invalid = await request.post("/v1/geocode", {
    data: { address: "Example", key: "test" },
  });
  expect(invalid.status()).toBe(400);
  const unsupported = await request.post("/v1/geocode", {
    data: { address: "Example" },
    headers: { "X-Geocoding-Provider": "unapproved" },
  });
  expect(unsupported.status()).toBe(400);
});
