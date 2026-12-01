import { calendarUtility } from "../../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ date: string }> },
) {
  const { date } = await context.params;
  return calendarUtility(request, "gToH", [date]);
}
