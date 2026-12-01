import { calendarUtility } from "../../../server/utility-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return calendarUtility(request, "currentIslamicMonth");
}
