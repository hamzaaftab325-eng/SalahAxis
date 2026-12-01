import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const key = process.env.GEOAPIFY_TEST_API_KEY;
if (!key || !/^[A-Za-z0-9_-]{16,128}$/.test(key)) {
  console.error("Missing or invalid test-secret configuration");
  process.exit(2);
}
const env = { ...process.env, VERCEL_ENV: "preview" };
delete env.GEOAPIFY_TEST_API_KEY;
const base = "http://127.0.0.1:3103";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3103",
  ],
  { env, stdio: "ignore" },
);
const headers = { "X-Geocoding-Provider": "geoapify", "X-Geocoding-Key": key };
const evidence = [];
function check(condition, reason) {
  if (!condition) throw new Error(reason);
}
async function call(path, init = {}) {
  const started = performance.now();
  const response = await fetch(base + path, {
    ...init,
    redirect: "error",
    signal: AbortSignal.timeout(25000),
  });
  const body = await response.text();
  check(!body.includes(key), "credential-in-response");
  check(
    response.headers.get("cache-control") === "no-store",
    "unexpected-cache-policy",
  );
  return {
    status: response.status,
    data: JSON.parse(body),
    elapsedMs: Math.round(performance.now() - started),
  };
}
async function geocode(address) {
  return call("/v1/geocode", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ address }),
  });
}
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(base + "/api/health", {
        signal: AbortSignal.timeout(1000),
      });
      ready = response.ok;
      await response.body?.cancel();
      if (ready) break;
    } catch {}
    await sleep(250);
  }
  check(ready, "local-build-not-ready");
  // Public places only. At most five discovery calls plus one retry per
  // timed-out discovery, and eight prayer calls; no retries on quota errors.
  const fixtures = [
    ["Faisal Mosque, Islamabad, Pakistan", 33.73, 73.04],
    ["11 Avenue de la Bourdonnais, 75007 Paris, France", 48.86, 2.3],
    ["350 Fifth Avenue, New York, NY, USA", 40.75, -73.99],
    ["10 Downing Street, London, United Kingdom", 51.5, -0.13],
    ["1 Apple Park Way, Cupertino, California, USA", 37.33, -122.01],
  ];
  let selected;
  let successful = 0;
  for (const [address, lat, lon] of fixtures) {
    let result = await geocode(address);
    if (result.status === 504) {
      evidence.push({
        check: "discovery-timeout-first-attempt",
        address,
        status: result.status,
        elapsedMs: result.elapsedMs,
      });
      await sleep(1000);
      result = await geocode(address);
    }
    const candidates = result.data.candidates;
    const valid =
      result.status === 200 &&
      result.data.status === "candidates" &&
      Array.isArray(candidates) &&
      candidates.length > 0 &&
      candidates.every(
        (c) =>
          c.provider === "geoapify" &&
          Number.isFinite(c.coordinates?.latitude) &&
          Math.abs(c.coordinates.latitude) <= 90 &&
          Number.isFinite(c.coordinates?.longitude) &&
          Math.abs(c.coordinates.longitude) <= 180 &&
          typeof c.attribution === "string" &&
          c.attribution.length > 0,
      ) &&
      candidates.some(
        (c) =>
          Math.abs(c.coordinates.latitude - lat) < 0.06 &&
          Math.abs(c.coordinates.longitude - lon) < 0.08,
      );
    evidence.push({
      check: "public-address",
      address,
      status: result.status,
      elapsedMs: result.elapsedMs,
      candidateCount: Array.isArray(candidates) ? candidates.length : 0,
      eligibleCount: Array.isArray(candidates)
        ? candidates.filter(
            (c) =>
              c.confidence >= 0.9 &&
              c.matchType === "full_match" &&
              ["building", "street", "amenity"].includes(c.precision),
          ).length
        : 0,
      passed: valid,
    });
    if (!valid) continue;
    successful++;
    const candidate = candidates[0];
    if (
      !selected &&
      candidates.length === 1 &&
      candidate.confidence >= 0.9 &&
      candidate.matchType === "full_match" &&
      ["building", "street", "amenity"].includes(candidate.precision)
    )
      selected = { address, candidate };
  }
  evidence.push({
    check: "all-discovery-fixtures",
    passed: successful === fixtures.length,
  });
  evidence.push({
    check: "unambiguous-precise-address",
    passed: Boolean(selected),
  });
  check(selected, "no-unambiguous-precise-address-under-existing-policy");
  const query = new URLSearchParams({
    address: selected.address,
    method: "1",
    calendarMethod: "MATHEMATICAL",
  });
  const operations = [
    ["timingsByAddress/01-12-2026", "daily"],
    ["nextPrayerByAddress", "next"],
    ["nextPrayerByAddress/01-12-2026", "next"],
    ["calendarByAddress/2024", "period"],
    ["calendarByAddress/2024/2", "period"],
    ["calendarByAddress/from/28-02-2024/to/01-03-2024", "period"],
    ["hijriCalendarByAddress/1445", "period"],
    ["hijriCalendarByAddress/1445/9", "period"],
  ];
  for (const [path, kind] of operations) {
    const params = new URLSearchParams(query);
    if (kind === "next") params.set("at", "2026-12-01T12:00:00Z");
    const result = await call("/v1/" + path + "?" + params, { headers });
    const valid =
      result.status === 200 &&
      result.data.status === "calculated" &&
      result.data.metadata?.address?.provider === "geoapify" &&
      result.data.metadata?.authorityConfirmed === false &&
      (kind === "daily"
        ? Boolean(result.data.timings?.Fajr)
        : kind === "next"
          ? Boolean(result.data.event)
          : Array.isArray(result.data.rows) &&
            result.data.rows.length > 0 &&
            result.data.rows.length <= 366);
    evidence.push({ check: path, status: result.status, passed: valid });
  }
  const denied = await call("/v1/geocode", {
    method: "POST",
    headers: {
      ...headers,
      Origin: "https://example.invalid",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ address: selected.address }),
  });
  evidence.push({
    check: "browser-credential-block",
    status: denied.status,
    passed: denied.status === 403,
  });
  check(
    evidence.every((entry) => entry.passed !== false),
    "one-or-more-route-checks-failed",
  );
  console.log(
    JSON.stringify(
      {
        provider: "geoapify",
        scope: "local production build, preview provider policy",
        operations: 9,
        passed: true,
        evidence,
      },
      null,
      2,
    ),
  );
} catch {
  console.log(
    JSON.stringify(
      {
        provider: "geoapify",
        passed: false,
        evidence,
        note: "A validation check failed. No credential, upstream body or exception is printed.",
      },
      null,
      2,
    ),
  );
  process.exitCode = 1;
} finally {
  server.kill("SIGTERM");
}
