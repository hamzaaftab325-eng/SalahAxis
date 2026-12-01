import { nextPrayerResponse } from "../../../server/prayer-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return nextPrayerResponse(request, undefined, "coordinates");
}
