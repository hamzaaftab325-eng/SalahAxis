import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("public CORS, private geocoding and contract headers", async ({
  request,
}) => {
  const result = await request.get("/v1/methods", {
    headers: { Origin: "https://client.example" },
  });
  expect(result.status()).toBe(200);
  expect(result.headers()["access-control-allow-origin"]).toBe("*");
  expect(result.headers()["x-salahaxis-contract"]).toBe("1.0.0-candidate.1");
  expect(result.headers()["cache-control"]).toBe("no-store");
  const preflight = await request.fetch("/v1/methods", {
    method: "OPTIONS",
    headers: {
      Origin: "https://client.example",
      "Access-Control-Request-Method": "GET",
    },
  });
  expect(preflight.status()).toBe(204);
  const blocked = await request.post("/v1/geocode", {
    headers: { Origin: "https://client.example" },
    data: { address: "Example" },
  });
  expect(blocked.status()).toBe(403);
  expect(blocked.headers()["access-control-allow-origin"]).toBeUndefined();
  expect((await request.get("/v1/methods?" + "x".repeat(2100))).status()).toBe(
    400,
  );
});
test("calendar utilities and range projection", async ({ request }) => {
  expect(
    (await (await request.get("/v1/islamicMonths")).json()).data,
  ).toHaveLength(12);
  expect(
    (await (await request.get("/v1/specialDays")).json()).data.length,
  ).toBeGreaterThan(0);
  const holidays = await request.get(
    "/v1/islamicHolidaysByHijriYear/1445?calendarMethod=MATHEMATICAL",
  );
  expect(holidays.status()).toBe(200);
  expect((await holidays.json()).data.length).toBeGreaterThan(0);
  const ramadan = await request.get(
    "/v1/islamicYearFromGregorianForRamadan/2024?calendarMethod=MATHEMATICAL",
  );
  expect(ramadan.status()).toBe(200);
  expect((await ramadan.json()).data).toBe(1445);
  test.skip(!existsSync("generated/calendar/uaq.json"));
  const query =
    "?latitude=24.86&longitude=67.01&method=1&format=compat&iso8601=true";
  const response = await request.get(
    "/v1/calendar/from/28-02-2024/to/01-03-2024" + query,
  );
  expect(response.status()).toBe(200);
  const data = await response.json();
  expect(data.compatibility).toBe("native-projection");
  expect(data.data.rows).toHaveLength(3);
  expect(data.data.rows[0].timings.Fajr).toMatch(/T/);
  expect(data.data.rows[0].timingDetails.Fajr.status).toBe("calculated");
  expect(
    (
      await request.get("/v1/calendar/from/01-01-2024/to/01-01-2025" + query)
    ).status(),
  ).toBe(400);
});

test("shared links ignore known tracking tags but preserve strict inputs", async ({
  request,
}) => {
  const query = "latitude=33.6844&longitude=73.0479&method=1";
  const paths = [
    "/v1/methods",
    "/v1/qibla/33.6844/73.0479",
    "/v1/qibla/33.6844/73.0479/compass/512",
    "/v1/gToH/01-12-2026?calendarMethod=MATHEMATICAL",
  ];
  if (existsSync("generated/calendar/uaq.json")) {
    paths.push(
      "/v1/timings/01-12-2026?" + query,
      "/v1/timingsByCity/01-12-2026?city=Karachi&country=PK&method=1",
      "/v1/nextPrayer?" + query + "&at=2026-12-01T12:00:00Z",
      "/v1/calendar/2026/12?" + query,
    );
  }
  for (const path of paths) {
    const clean = await request.get(path);
    const separator = path.includes("?") ? "&" : "?";
    const tagged = await request.get(
      path + separator + "utm_source=chatgpt.com&utm_medium=referral",
    );
    expect(clean.status(), path).toBe(200);
    expect(tagged.status(), path).toBe(200);
    expect(await tagged.text(), path).toBe(await clean.text());
  }
  for (const path of [
    "/v1/qibla/33.6844/73.0479?utm_unknown=x",
    "/v1/methods?utm_source=chatgpt.com&unknown=1",
    "/v1/timings/01-12-2026?" + query + "&method=2&utm_source=chatgpt.com",
    "/v1/timings/01-12-2026?latitude=999&longitude=73&method=1&utm_source=chatgpt.com",
  ]) {
    expect((await request.get(path)).status(), path).toBe(400);
  }
});
