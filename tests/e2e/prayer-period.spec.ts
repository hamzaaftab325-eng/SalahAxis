import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

const query = "?latitude=24.86&longitude=67.01&method=1";

test("period routes reject invalid dates and missing next-prayer instant", async ({
  request,
}) => {
  for (const path of [
    "/v1/calendar/2026/13",
    "/v1/calendar/2100",
    "/v1/nextPrayer/01-12-2026",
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
