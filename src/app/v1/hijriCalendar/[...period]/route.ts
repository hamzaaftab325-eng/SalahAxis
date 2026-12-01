import { calendarPrayerResponse } from "../../../../server/prayer-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ period: string[] }> },
) {
  const { period } = await context.params;
  return calendarPrayerResponse(request, period, "coordinates", true);
}
