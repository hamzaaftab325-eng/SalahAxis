import { ASTRONOMY_VERSION } from "../../../engines/astronomy";

import { PRAYER_VERSION } from "../../../engines/prayer";
import { GEOGRAPHY_VERSION } from "../../../engines/geography/timezone";
import { geographyRuntimeStatus } from "../../../server/geography";

export const runtime = "nodejs";

export async function GET() {
  const geography = await geographyRuntimeStatus();
  return Response.json(
    {
      service: "SalahAxis",
      status: "ok",
      phase: 3,
      prayerEngine: PRAYER_VERSION,
      astronomyEngine: ASTRONOMY_VERSION,
      geographyEngine: GEOGRAPHY_VERSION,
      geography,
      calculationServices: "not-available",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
