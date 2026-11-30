import { ASTRONOMY_VERSION } from "../../../engines/astronomy";

export const runtime = "nodejs";

export function GET() {
  return Response.json(
    {
      service: "SalahAxis",
      status: "ok",
      phase: 2,
      astronomyEngine: ASTRONOMY_VERSION,
      calculationServices: "not-available",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
