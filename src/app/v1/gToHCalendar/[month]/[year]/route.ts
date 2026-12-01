import { calendarUtility } from "../../../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ month: string; year: string }> },
) {
  const { month, year } = await context.params;
  return calendarUtility(request, "gToHCalendar", [month, year]);
}
