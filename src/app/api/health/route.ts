import { API_CONTRACT_VERSION } from "../../../server/api-contract";
import { ASTRONOMY_VERSION } from "../../../engines/astronomy";

import { PRAYER_VERSION } from "../../../engines/prayer";
import { GEOGRAPHY_VERSION } from "../../../engines/geography/timezone";
import { geographyRuntimeStatus } from "../../../server/geography";
import { CALENDAR_VERSION } from "../../../engines/calendar/table";
import { calendarRuntimeStatus } from "../../../server/calendar";

import { QIBLA_VERSION } from "../../../engines/qibla";
import { islamicContentRuntimeStatus } from "../../../server/islamic-content";

export const runtime = "nodejs";

export async function GET() {
  const [geography, calendar, islamicContent] = await Promise.all([
    geographyRuntimeStatus(),
    calendarRuntimeStatus(),
    islamicContentRuntimeStatus(),
  ]);
  const calendarReady =
    geography.data === "verified" && calendar.data === "verified";
  const ready =
    calendarReady &&
    islamicContent.qiblaProbe === "passed" &&
    islamicContent.namesEngine === "verified";
  return Response.json(
    {
      service: "SalahAxis",
      status: ready ? "ok" : "degraded",
      phase: ready
        ? 7
        : calendarReady
          ? 5
          : geography.data === "verified"
            ? 4
            : 3,
      prayerEngine: PRAYER_VERSION,
      astronomyEngine: ASTRONOMY_VERSION,
      geographyEngine: GEOGRAPHY_VERSION,
      geography,
      calendarEngine: CALENDAR_VERSION,
      calendar,
      qiblaEngine: QIBLA_VERSION,
      islamicContent,
      calculationServices: ready ? "native-candidate" : "degraded",
      apiContract: API_CONTRACT_VERSION,
      releaseScope: "limited-engineering",
      authorityConfirmed: false,
      addressGeocoding: "production-gated",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
