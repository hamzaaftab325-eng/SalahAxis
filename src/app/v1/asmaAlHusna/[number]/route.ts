import { namesResponse } from "../../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ number: string }> },
) {
  const { number } = await context.params;
  return namesResponse(request, number);
}
