import {
  API_CONTRACT_VERSION,
  apiJson,
  compatibilityProjection,
} from "./api-contract";
import { GEOGRAPHY_DATA_ROOTS } from "./geography";
import { GEOGRAPHY_VERSION } from "../engines/geography";
import { PRAYER_VERSION } from "../engines/prayer";
import { ASTRONOMY_VERSION } from "../engines/astronomy";
import { CALENDAR_VERSION } from "../engines/calendar/table";
import { QIBLA_VERSION } from "../engines/qibla";
import rulePin from "../../docs/phase-04-rule-release.json";
import calendarPin from "../../docs/phase-05-uaq-release.json";

const DATA_ID = [
  API_CONTRACT_VERSION,
  PRAYER_VERSION,
  ASTRONOMY_VERSION,
  GEOGRAPHY_VERSION,
  CALENDAR_VERSION,
  QIBLA_VERSION,
  GEOGRAPHY_DATA_ROOTS.boundaries,
  GEOGRAPHY_DATA_ROOTS.cities,
  rulePin.sha256,
  calendarPin.sha256,
].join(":");
export const API_LIMITS = {
  url: 2048,
  active: 16,
  weightPerMinute: 600,
  cacheEntries: 64,
  cacheBytes: 2 * 1024 * 1024,
  cacheEntryBytes: 128 * 1024,
  cacheTtlMs: 60_000,
} as const;

export class Admission {
  private active = 0;
  private used = 0;
  private start = -1;
  acquire(weight: number, now = Date.now()) {
    if (this.start < 0 || now - this.start >= 60_000) {
      this.start = now;
      this.used = 0;
    }
    if (
      this.active >= API_LIMITS.active ||
      this.used + weight > API_LIMITS.weightPerMinute
    )
      return undefined;
    this.used += weight;
    this.active++;
    let released = false;
    return () => {
      if (!released) {
        released = true;
        this.active--;
      }
    };
  }
}
const admission = new Admission();

type CacheEntry = { body: string; size: number; expiry: number };
export class ResponseCache {
  private entries = new Map<string, CacheEntry>();
  private bytes = 0;
  get(key: string, now = Date.now()) {
    const value = this.entries.get(key);
    if (!value) return undefined;
    this.entries.delete(key);
    this.bytes -= value.size;
    if (value.expiry <= now) return undefined;
    this.entries.set(key, value);
    this.bytes += value.size;
    return value.body;
  }
  put(key: string, body: string, now = Date.now()) {
    const size = Buffer.byteLength(body) + Buffer.byteLength(key);
    if (size > API_LIMITS.cacheEntryBytes) return;
    const prior = this.entries.get(key);
    if (prior) {
      this.entries.delete(key);
      this.bytes -= prior.size;
    }
    while (
      this.entries.size >= API_LIMITS.cacheEntries ||
      this.bytes + size > API_LIMITS.cacheBytes
    ) {
      const first = this.entries.keys().next().value;
      if (first === undefined) return;
      this.bytes -= this.entries.get(first)!.size;
      this.entries.delete(first);
    }
    this.entries.set(key, { body, size, expiry: now + API_LIMITS.cacheTtlMs });
    this.bytes += size;
  }
}
const cache = new ResponseCache();
const group = (path: string) => path.split("/")[2] ?? "";
const privateRoute = (path: string) =>
  group(path).endsWith("ByAddress") || group(path) === "geocode";

// Only these non-semantic marketing parameters may be ignored.
const trackingParameters = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "utm_id",
] as const;

function stripTracking(url: URL, method: string) {
  if (method !== "GET" || privateRoute(url.pathname)) return;
  for (const name of trackingParameters) url.searchParams.delete(name);
}

export function cacheKey(request: Request, version = DATA_ID) {
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    privateRoute(url.pathname) ||
    ["authorization", "cookie", "x-geocoding-key", "x-geocoding-provider"].some(
      (h) => request.headers.has(h),
    ) ||
    !["timings", "timingsByCity", "gToH", "hToG", "methods", "qibla"].includes(
      group(url.pathname),
    ) ||
    url.pathname.includes("/compass")
  )
    return undefined;
  stripTracking(url, request.method);
  url.searchParams.sort();
  return version + ":" + url.pathname + "?" + url.searchParams.toString();
}

function decorate(response: Response, request: Request, state = "BYPASS") {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-SalahAxis-Contract", API_CONTRACT_VERSION);
  headers.set("X-SalahAxis-Cache", state);
  headers.set("Referrer-Policy", "no-referrer");
  if (!privateRoute(new URL(request.url).pathname)) {
    headers.set("Access-Control-Allow-Origin", "*");
    headers.set(
      "Access-Control-Expose-Headers",
      "X-SalahAxis-Contract, X-SalahAxis-Cache, Retry-After",
    );
  }
  return new Response(response.body, { status: response.status, headers });
}

export function preflight(request: Request, method: "GET" | "POST") {
  const requestedMethod = request.headers.get("access-control-request-method");
  const headers = (request.headers.get("access-control-request-headers") ?? "")
    .toLowerCase()
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (
    request.url.length > API_LIMITS.url ||
    privateRoute(new URL(request.url).pathname) ||
    (requestedMethod !== null && requestedMethod !== method) ||
    headers.some((name) => !["accept", "content-type"].includes(name))
  )
    return decorate(
      apiJson({ status: "unavailable", reason: "cors-not-allowed" }, 403),
      request,
    );
  return decorate(
    new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Methods": method + ", OPTIONS",
        "Access-Control-Allow-Headers": "Accept, Content-Type",
        "Access-Control-Max-Age": "600",
        Allow: method + ", OPTIONS",
      },
    }),
    request,
  );
}

export async function withApiPolicy(
  request: Request,
  handler: (request: Request) => Response | Promise<Response>,
) {
  const url = new URL(request.url);
  const route = group(url.pathname);
  const fail = (reason: string, status: number) =>
    decorate(
      apiJson(
        { status: status === 400 ? "invalid-input" : "unavailable", reason },
        status,
      ),
      request,
    );
  if (request.url.length > API_LIMITS.url)
    return fail("request-url-too-long", 400);
  if (privateRoute(url.pathname) && request.headers.has("origin"))
    return fail("server-side-geocoding-only", 403);
  if (
    (request.headers.has("x-geocoding-key") ||
      request.headers.has("x-geocoding-provider")) &&
    !privateRoute(url.pathname)
  )
    return fail("geocoding-credentials-not-applicable", 400);
  stripTracking(url, request.method);
  const formats = url.searchParams.getAll("format");
  const isoValues = url.searchParams.getAll("iso8601");
  const compatibility = formats[0] === "compat";
  const projectionAllowed = /^(?:timings|calendar|hijriCalendar)/.test(route);
  if (
    formats.length > 1 ||
    isoValues.length > 1 ||
    (formats.length &&
      (!projectionAllowed || !["native", "compat"].includes(formats[0]!))) ||
    (isoValues.length &&
      (!compatibility || !["true", "false"].includes(isoValues[0]!)))
  )
    return fail("invalid-response-format", 400);
  const key = cacheKey(request);
  const release = admission.acquire(
    /calendar/i.test(route) ? 8 : privateRoute(url.pathname) ? 4 : 1,
  );
  if (!release) {
    const response = apiJson(
      { status: "unavailable", reason: "instance-capacity-exceeded" },
      429,
    );
    response.headers.set("Retry-After", "60");
    return decorate(response, request);
  }
  try {
    if (key) {
      const hit = cache.get(key);
      if (hit !== undefined)
        return decorate(
          new Response(hit, {
            headers: { "Content-Type": "application/json" },
          }),
          request,
          "HIT",
        );
    }
    url.searchParams.delete("format");
    url.searchParams.delete("iso8601");
    const forwarded =
      request.method === "GET" && url.toString() !== request.url
        ? new Request(url, {
            method: "GET",
            headers: request.headers,
            signal: request.signal,
          })
        : request;
    let response = await handler(forwarded);
    if (
      compatibility &&
      response.headers.get("content-type")?.includes("application/json")
    ) {
      const body = JSON.stringify(
        compatibilityProjection(
          await response.json(),
          response.status,
          isoValues[0] === "true",
        ),
      );
      if (Buffer.byteLength(body) > 3 * 1024 * 1024)
        return fail("response-budget-exceeded", 503);
      response = new Response(body, {
        status: response.status,
        headers: { "Content-Type": "application/json" },
      });
    }
    if (
      key &&
      response.status === 200 &&
      response.headers.get("content-type")?.includes("application/json")
    )
      cache.put(key, await response.clone().text());
    return decorate(response, request, key ? "MISS" : "BYPASS");
  } catch {
    return fail("calculation-or-data-unavailable", 503);
  } finally {
    release();
  }
}
