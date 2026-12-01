import { calendarPrayerResponse } from "../../../../server/prayer-api";
import { withApiPolicy, preflight } from "../../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  request: Request,
  context: { params: Promise<{ period: string[] }> },
) {
  const { period } = await context.params;
  return withApiPolicy(request, (request) =>
    calendarPrayerResponse(request, period, "coordinates", true),
  );
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
