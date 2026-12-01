import { geocodeResponse } from "../../../server/address-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return geocodeResponse(request);
}
