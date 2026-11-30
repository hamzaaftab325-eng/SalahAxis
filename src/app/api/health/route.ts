export const runtime = "nodejs";

export function GET() {
  return Response.json(
    {
      service: "SalahAxis",
      status: "ok",
      phase: 1,
      calculationServices: "not-available",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
