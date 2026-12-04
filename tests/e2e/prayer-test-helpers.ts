import { expect, type Page } from "@playwright/test";

export const names = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
] as const;
export type ApiEvent = {
  status: string;
  epochMs: number;
  local: { wall: { hour: number; minute: number } };
};
export type ApiRow = {
  date: { year: number; month: number; day: number };
  timings: Record<(typeof names)[number], ApiEvent>;
};
export type ApiNext = {
  metadata: { location: { timeZone: string } };
  prayer: string;
  event: ApiEvent;
};
export const pad = (value: number) => String(value).padStart(2, "0");
export function wallMinutes(event: ApiEvent) {
  return event.local.wall.hour * 60 + event.local.wall.minute;
}
export function displayTime(event: ApiEvent, clock: "12" | "24") {
  if (event.status !== "calculated") return "—";
  const { hour, minute } = event.local.wall;
  return clock === "24"
    ? `${pad(hour)}:${pad(minute)}`
    : `${pad(hour % 12 || 12)}:${pad(minute)} ${hour < 12 ? "AM" : "PM"}`;
}
export function captureSchedule(page: Page) {
  const next = page.waitForResponse((r) =>
    /\/v1\/nextPrayer(?:ByCity)?$/.test(new URL(r.url()).pathname),
  );
  const daily = page.waitForResponse((r) =>
    /\/v1\/timings(?:ByCity)?\/[^/]+$/.test(new URL(r.url()).pathname),
  );
  const weekly = page.waitForResponse((r) =>
    /\/v1\/calendar(?:ByCity)?\/from\//.test(new URL(r.url()).pathname),
  );
  return Promise.all([next, daily, weekly]);
}
export async function assertSchedule(
  page: Page,
  requests: ReturnType<typeof captureSchedule>,
  zone: string,
  clock: "12" | "24" = "12",
) {
  const [nextResponse, dailyResponse, weeklyResponse] = await requests;
  for (const response of [nextResponse, dailyResponse, weeklyResponse]) {
    expect(
      response.ok(),
      `Native API ${response.status()} ${response.url()}`,
    ).toBeTruthy();
  }
  const next: ApiNext = await nextResponse.json();
  const daily: ApiRow = await dailyResponse.json();
  const week: { rows: ApiRow[] } = await weeklyResponse.json();
  const query = new URL(nextResponse.url()).search;
  expect(new URL(dailyResponse.url()).search).toBe(query);
  expect(new URL(weeklyResponse.url()).search).toBe(query);
  expect(next.metadata.location.timeZone).toBe(zone);
  expect(week.rows).toHaveLength(7);
  expect(week.rows[0]!.date).toEqual(daily.date);
  const expected = names.map((name) => displayTime(daily.timings[name], clock));
  expect(
    names.map((name) => displayTime(week.rows[0]!.timings[name], clock)),
  ).toEqual(expected);
  await expect(page.locator(".pt-prayer-row time")).toHaveText(expected);
  const first = page.locator(".pt-table-scroll tbody tr").first();
  const { year, month, day } = daily.date;
  await expect(first.locator("th")).toHaveText(
    `${year}-${pad(month)}-${pad(day)}`,
  );
  await expect
    .poll(async () => (await first.locator("td").allTextContents()).slice(1))
    .toEqual(expected);
  await expect(page.locator(".pt-countdown-bottom")).toContainText(zone);
  expect(names.filter((name) => name !== "Sunrise")).toContain(next.prayer);
  await expect(page.locator(".pt-next-name")).toHaveText(next.prayer);
  await expect
    .poll(async () => {
      const text = await page.locator(".pt-countdown time").innerText();
      const [h, m, s] = text.split(":").map(Number);
      const shown = (h ?? 0) * 3600 + (m ?? 0) * 60 + (s ?? 0);
      return Math.abs(
        shown - Math.ceil((next.event.epochMs - Date.now()) / 1000),
      );
    })
    .toBeLessThanOrEqual(5);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: clock === "12",
  });
  await expect
    .poll(async () => {
      const text = await page
        .locator(".pt-countdown-top span")
        .last()
        .innerText();
      const now = Date.now();
      return [-2000, -1000, 0, 1000, 2000].some((offset) =>
        text.includes(formatter.format(now + offset)),
      );
    })
    .toBeTruthy();
  return { daily, expected };
}
