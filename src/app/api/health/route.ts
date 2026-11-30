import { ASTRONOMY_VERSION } from "../../../engines/astronomy";

import { PRAYER_VERSION } from "../../../engines/prayer";

export const runtime = "nodejs";

export function GET() {
  return Response.json(
    {
      service: "SalahAxis",
      status: "ok",
      phase: 3,
      prayerEngine: PRAYER_VERSION,
      astronomyEngine: ASTRONOMY_VERSION,
      calculationServices: "not-available",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
