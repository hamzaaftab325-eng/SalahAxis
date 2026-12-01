import { boundedJson } from "../engines/geocoding/bounded-json";
import { resolveCandidates } from "../engines/geocoding/resolver";
import { GeocodeError, providerAttribution } from "../engines/geocoding/types";

export function geocodeErrorResponse(error: GeocodeError) {
  return Response.json(
    {
      status: "unavailable",
      reason: error.reason,
      ...(error.candidates === undefined
        ? {}
        : { candidates: error.candidates }),
    },
    { status: error.status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function geocodeResponse(request: Request) {
  try {
    if (
      request.url.length > 2048 ||
      new URL(request.url).search !== "" ||
      !/^application\/json(?:\s*;|$)/i.test(
        request.headers.get("content-type") ?? "",
      )
    )
      throw new GeocodeError(400, "expected-json-address");
    const body = await boundedJson(
      request.body,
      2048,
      400,
      AbortSignal.any([request.signal, AbortSignal.timeout(5000)]),
    );
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      !Object.hasOwn(body, "address")
    )
      throw new GeocodeError(400, "expected-json-address");
    const candidates = await resolveCandidates(
      (body as { address: unknown }).address,
      request.headers,
    );
    return Response.json(
      {
        status: "candidates",
        candidates,
        providerAttribution: providerAttribution[candidates[0]!.provider],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return geocodeErrorResponse(
      error instanceof GeocodeError
        ? error
        : new GeocodeError(503, "geocoding-unavailable"),
    );
  }
}
