import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const path = "/v1/timings/01-12-2026";
const query = "?latitude=24.86&longitude=67.01&method=1";
test("daily candidate rejects invalid requests before data access", async ({
  request,
}) => {
  for (const url of [
    path,
    path + query + "&method=2",
    "/v1/timings/31-02-2026" + query,
  ]) {
    const response = await request.get(url);
    expect(response.status()).toBe(400);
    expect(await response.json()).toMatchObject({ status: "invalid-input" });
  }
});

test("daily candidate uses pinned civil rules and native calculation", async ({
  request,
}) => {
  test.skip(!existsSync("generated/geography/boundaries/manifest.json"));
  const response = await request.get(path + query);
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  const data = await response.json();
  expect(data).toMatchObject({
    status: "calculated",
    date: { year: 2026, month: 12, day: 1 },
    metadata: {
      location: { timeZone: "Asia/Karachi" },
      timeZoneRuleVersion: "2026f",
      authorityConfirmed: false,
    },
  });
  expect(Object.keys(data.timings)).toHaveLength(11);
  expect(data.timings.Fajr).toMatchObject({
    status: "calculated",
    local: { offsetSeconds: 18000 },
  });
  const city = await request.get(
    "/v1/timingsByCity/01-12-2026?city=Karachi&country=PK&method=1",
  );
  expect(city.status()).toBe(200);
  expect(await city.json()).toMatchObject({
    status: "calculated",
    metadata: { city: { name: "Karachi", country: "PK" } },
  });
});
