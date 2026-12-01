import { geocodeResponse } from "../../../server/address-api";
import { withApiPolicy, preflight } from "../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export function POST(request: Request) {
  return withApiPolicy(request, (request) => geocodeResponse(request));
}

export function OPTIONS(request: Request) {
  return preflight(request, "POST");
}
