import { nextPrayerResponse } from "../../../server/prayer-api";
import { withApiPolicy, preflight } from "../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export function GET(request: Request) {
  return withApiPolicy(request, (request) =>
    nextPrayerResponse(request, undefined, "coordinates"),
  );
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
