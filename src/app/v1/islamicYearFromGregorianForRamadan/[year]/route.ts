import { calendarUtility } from "../../../../server/utility-api";
import { withApiPolicy, preflight } from "../../../../server/api-policy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  request: Request,
  context: { params: Promise<{ year: string }> },
) {
  const { year } = await context.params;
  return withApiPolicy(request, (request) =>
    calendarUtility(request, "islamicYearFromGregorianForRamadan", [year]),
  );
}

export function OPTIONS(request: Request) {
  return preflight(request, "GET");
}
