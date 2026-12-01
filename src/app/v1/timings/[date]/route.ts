import { dailyPrayerResponse } from "../../../../server/prayer-api";
import { withApiPolicy, preflight } from "../../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  request: Request,
  context: { params: Promise<{ date: string }> },
) {
  const { date } = await context.params;
  return withApiPolicy(request, (request) =>
    dailyPrayerResponse(request, date, "coordinates"),
  );
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
