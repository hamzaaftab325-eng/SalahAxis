import { ASTRONOMY_VERSION } from "../../../engines/astronomy";

import { PRAYER_VERSION } from "../../../engines/prayer";
import { GEOGRAPHY_VERSION } from "../../../engines/geography/timezone";
import { geographyRuntimeStatus } from "../../../server/geography";
import { CALENDAR_VERSION } from "../../../engines/calendar/table";
import { calendarRuntimeStatus } from "../../../server/calendar";

export const runtime = "nodejs";

export async function GET() {
  const [geography, calendar] = await Promise.all([
    geographyRuntimeStatus(),
    calendarRuntimeStatus(),
  ]);
  const ready = geography.data === "verified" && calendar.data === "verified";
  return Response.json(
    {
      service: "SalahAxis",
      status: ready ? "ok" : "degraded",
      phase: ready ? 5 : geography.data === "verified" ? 4 : 3,
      prayerEngine: PRAYER_VERSION,
      astronomyEngine: ASTRONOMY_VERSION,
      geographyEngine: GEOGRAPHY_VERSION,
      geography,
      calendarEngine: CALENDAR_VERSION,
      calendar,
      calculationServices: "not-available",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
