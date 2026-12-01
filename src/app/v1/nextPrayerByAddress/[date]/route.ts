import { addressUnavailable } from "../../../../server/address-api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return addressUnavailable(request);
}
