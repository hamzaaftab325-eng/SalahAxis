import { namesResponse } from "../../../../server/utility-api";
import { withApiPolicy, preflight } from "../../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  request: Request,
  context: { params: Promise<{ number: string }> },
) {
  const { number } = await context.params;
  return withApiPolicy(request, (request) => namesResponse(request, number));
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
