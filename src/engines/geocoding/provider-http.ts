import { boundedJson } from "./bounded-json";
import { GeocodeError, type Fetcher } from "./types";

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new GeocodeError(502, "invalid-provider-response");
  return value as Record<string, unknown>;
}

export function safeText(value: unknown, key: string, max = 512): string {
  if (
    typeof value !== "string" ||
    !value.trim() ||
    value.length > max ||
    value.includes(key) ||
    /[\p{Cc}\p{Cf}]/u.test(value)
  )
    throw new GeocodeError(502, "invalid-provider-response");
  return value;
}

export async function requestProvider(
  url: URL,
  fetcher: Fetcher,
  extraHeaders: Record<string, string> = {},
) {
  // Geocoding can be slower on cross-region requests. Bound the entire
  // fetch and response-body read to 12 seconds, with no automatic retry.
  const signal = AbortSignal.timeout(12000);
  try {
    const response = await fetcher(url, {
      method: "GET",
      cache: "no-store",
      redirect: "error",
      signal,
      headers: { Accept: "application/json", ...extraHeaders },
    });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      if (response.status === 429)
        throw new GeocodeError(429, "geocoding-quota-exceeded");
      if (response.status === 401 || response.status === 403)
        throw new GeocodeError(403, "geocoding-credentials-rejected");
      throw new GeocodeError(502, "geocoding-provider-unavailable");
    }
    return record(await boundedJson(response.body, 128 * 1024, 502, signal));
  } catch (error) {
    if (signal.aborted) throw new GeocodeError(504, "geocoding-timeout");
    if (error instanceof GeocodeError) throw error;
    throw new GeocodeError(502, "geocoding-provider-unavailable");
  }
}
