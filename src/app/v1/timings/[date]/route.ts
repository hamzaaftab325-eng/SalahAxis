import { dailyPrayerResponse } from "../../../../server/prayer-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ date: string }> },
) {
  const { date } = await context.params;
  return dailyPrayerResponse(request, date, "coordinates");
}
