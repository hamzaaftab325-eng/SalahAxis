import { setTimeout as delay } from "node:timers/promises";
import { expect, test, type APIRequestContext } from "@playwright/test";

// Contract assertions require admission to the API handler. The shared local
// browser server can exhaust its real per-instance budget during a full run.
// Honor one verified capacity response, then require the original contract.
async function utilityGet(request: APIRequestContext, path: string) {
  const response = await request.get(path);
  if (response.status() !== 429) return response;

  expect(await response.json()).toEqual({
    status: "unavailable",
    reason: "instance-capacity-exceeded",
  });
  const retryAfter = Number(response.headers()["retry-after"]);
  expect(retryAfter).toBe(60);
  await response.dispose();
  await delay((retryAfter + 1) * 1000);
  return request.get(path);
}

test("Phase 07.02 methods, conversions, holidays and Qibla", async ({
  request,
}) => {
  test.setTimeout(90_000);
  const methods = await utilityGet(request, "/v1/methods");
  expect(methods.status()).toBe(200);
  expect((await methods.json()).data).toHaveLength(24);
  const calendar = await utilityGet(request, "/v1/islamicCalendar/methods");
  expect(calendar.status()).toBe(200);
  expect((await calendar.json()).data).toHaveLength(4);
  const math = "?calendarMethod=MATHEMATICAL";
  const forward = await utilityGet(request, "/v1/gToH/11-03-2024" + math);
  expect(forward.status()).toBe(200);
  expect((await forward.json()).date).toEqual({ year: 1445, month: 9, day: 1 });
  const reverse = await utilityGet(request, "/v1/hToG/01-09-1445" + math);
  expect(reverse.status()).toBe(200);
  expect((await reverse.json()).date).toEqual({
    year: 2024,
    month: 3,
    day: 11,
  });
  const month = await utilityGet(request, "/v1/gToHCalendar/2/2024" + math);
  expect((await month.json()).rows).toHaveLength(29);
  const hijri = await utilityGet(request, "/v1/hToGCalendar/9/1445" + math);
  expect((await hijri.json()).rows).toHaveLength(30);
  const holiday = await utilityGet(
    request,
    "/v1/nextHijriHoliday" + math + "&asOf=11-03-2024",
  );
  expect((await holiday.json()).event.id).toBe("eid-al-fitr");
  const events = await utilityGet(request, "/v1/hijriHolidays/10/12" + math);
  expect((await events.json()).data[0].id).toBe("eid-al-adha");
  for (const [path, expected] of [
    ["currentIslamicMonth", 9],
    ["currentIslamicYear", 1445],
  ] as const) {
    const result = await utilityGet(
      request,
      "/v1/" + path + math + "&asOf=11-03-2024",
    );
    expect((await result.json()).data).toBe(expected);
  }
  const qibla = await utilityGet(request, "/v1/qibla/33.6844/73.0479");
  expect((await qibla.json()).direction).toBeCloseTo(255.9122004612, 7);
  const compass = await utilityGet(
    request,
    "/v1/qibla/33.6844/73.0479/compass/128",
  );
  expect(compass.headers()["content-type"]).toContain("image/svg+xml");
  expect(await compass.text()).toContain('width="128"');
});

test("Phase 07.02 explicit unavailable and invalid results", async ({
  request,
}) => {
  test.setTimeout(90_000);
  for (const path of [
    "/v1/gToH/31-02-2024?calendarMethod=MATHEMATICAL",
    "/v1/hToG/31-09-1445?calendarMethod=MATHEMATICAL",
    "/v1/gToHCalendar/13/2024?calendarMethod=MATHEMATICAL",
    "/v1/qibla/91/0",
    "/v1/qibla/0/0/compass/2048",
    "/v1/asmaAlHusna/100",
    "/v1/asmaAlHusna/1,1",
    "/v1/methods?unknown=1",
  ])
    expect((await utilityGet(request, path)).status()).toBe(400);
  expect((await utilityGet(request, "/v1/qibla/90/0")).status()).toBe(422);
  expect(
    (
      await utilityGet(request, "/v1/gToH/11-03-2024?calendarMethod=DIYANET")
    ).status(),
  ).toBe(422);
  for (const path of [
    "/v1/asmaAlHusna",
    "/v1/asmaAlHusna/1",
    "/v1/asmaAlHusna/1,2",
  ]) {
    const result = await utilityGet(request, path);
    expect(result.status()).toBe(503);
    expect(await result.json()).toEqual({
      status: "unavailable",
      reason: "missing-approved-source",
    });
  }
});
