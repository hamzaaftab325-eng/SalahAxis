import { qiblaResponse } from "../../../../../../../server/utility-api";
import {
  withApiPolicy,
  preflight,
} from "../../../../../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  request: Request,
  context: {
    params: Promise<{ latitude: string; longitude: string; size: string }>;
  },
) {
  const { latitude, longitude, size } = await context.params;
  return withApiPolicy(request, (request) =>
    qiblaResponse(request, latitude, longitude, true, size),
  );
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
