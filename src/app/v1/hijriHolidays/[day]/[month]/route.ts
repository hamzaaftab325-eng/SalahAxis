import { calendarUtility } from "../../../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ day: string; month: string }> },
) {
  const { day, month } = await context.params;
  return calendarUtility(request, "hijriHolidays", [day, month]);
}
