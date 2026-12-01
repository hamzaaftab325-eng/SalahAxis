import { qiblaResponse } from "../../../../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ latitude: string; longitude: string }> },
) {
  const { latitude, longitude } = await context.params;
  return qiblaResponse(request, latitude, longitude, true);
}
