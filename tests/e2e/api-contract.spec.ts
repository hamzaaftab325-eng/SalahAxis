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
