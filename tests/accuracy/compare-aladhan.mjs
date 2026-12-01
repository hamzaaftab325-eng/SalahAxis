// Research only. Never imported by the website or API.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { referenceFailures } from "./reference-gate.mjs";
const require = createRequire(import.meta.url);
const { METHOD_IDS, FIELDS, asrAltitude } = require(process.argv[2]);
const { approximateEvening, approximateReferenceAsr } = require(
  process.argv[2].replace(/index\.js$/, "approximation.js"),
);
const { projectReferenceWire } = require(
  process.argv[2].replace(/index\.js$/, "reference-wire.js"),
);
const { projectPolarReference } = require(
  process.argv[2].replace(/index\.js$/, "polar-reference.js"),
);
const { seasonalPolarEstimate } = require(
  process.argv[2].replace(/index\.js$/, "polar.js"),
);
const { calculateReferencePrayerDay } = require(
  process.argv[2].replace(/index\.js$/, "reference.js"),
);
if (!process.argv.includes("--live"))
  throw new Error("Explicit --live required");
const cities = [
  ["Islamabad", 33.6844, 73.0479, "Asia/Karachi"],
  ["London", 51.5074, -0.1278, "Europe/London"],
  ["Toronto", 43.6532, -79.3832, "America/Toronto"],
  ["Makkah", 21.4225, 39.8262, "Asia/Riyadh"],
  ["Sydney", -33.8688, 151.2093, "Australia/Sydney"],
  ["Tromso", 69.6492, 18.9553, "Europe/Oslo"],
].map(([name, latitude, longitude, timezone]) => ({
  name,
  latitude,
  longitude,
  timezone,
}));
const base = { year: 2026, month: 3, day: 20 };
const jobs = METHOD_IDS.map((method) => ({
  city: cities[0],
  method,
  school: 0,
  date: base,
}));
for (const city of cities.slice(0, 5))
  jobs.push(
    { city, method: 1, school: 1, date: base },
    { city, method: 15, school: 0, date: base },
  );
for (const city of [cities[1], cities[5]])
  for (const highLatitude of [1, 2, 3])
    jobs.push({
      city,
      method: 3,
      school: 0,
      date: { year: 2026, month: 6, day: 21 },
      highLatitude,
    });
for (const shafaq of ["ahmer", "abyad"])
  jobs.push({ city: cities[1], method: 15, school: 0, date: base, shafaq });
jobs.push({
  city: cities[3],
  method: 4,
  school: 0,
  date: { year: 2026, month: 3, day: 5 },
});
// Held-out cases prevent a single-date adjustment from being accepted as parity.
const authorityCities = [
  ["Ankara", 39.9334, 32.8597, "Europe/Istanbul", 13],
  ["Dubai", 25.2048, 55.2708, "Asia/Dubai", 16],
  ["Rabat", 34.0209, -6.8416, "Africa/Casablanca", 21],
  ["Lisbon", 38.7223, -9.1393, "Europe/Lisbon", 22],
  ["London", 51.5074, -0.1278, "Europe/London", 15],
];
for (const [name, latitude, longitude, timezone, method] of authorityCities) {
  jobs.push({
    city: { name, latitude, longitude, timezone },
    method,
    school: 0,
    date: { year: 2026, month: 9, day: 22 },
  });
}
for (const method of [0, 7])
  jobs.push({ city: cities[0], method, school: 0, date: base, midnight: 1 });
// Independent seasonal and polar holdouts, including both hemispheres.
for (const city of [cities[0], cities[1], cities[3], cities[4], cities[5]]) {
  for (const month of [6, 12]) {
    jobs.push({
      city,
      method: 15,
      school: 0,
      date: { year: 2026, month, day: 21 },
    });
  }
}
jobs.push({
  city: cities[5],
  method: 3,
  school: 0,
  date: { year: 2026, month: 12, day: 21 },
});
// New dates were not used in selecting the candidate sampling convention.
for (const city of [cities[1], cities[2], cities[3], cities[4]]) {
  for (const month of [2, 8]) {
    jobs.push({
      city,
      method: 15,
      school: 0,
      date: { year: 2027, month, day: 10 },
      holdout: true,
    });
  }
}
const reports = [];
for (const job of jobs) {
  const { city, method, school, date } = job;
  const highLatitude = job.highLatitude ?? 3,
    shafaq = job.shafaq ?? "general";
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    method: String(method),
    school: String(school),
    latitudeAdjustmentMethod: String(highLatitude),
    timezonestring: city.timezone,
    shafaq,
    midnightMode: String(job.midnight ?? 0),
    tune: "0,0,0,0,0,0,0,0,0",
    calendarMethod: "HJCoSA",
    iso8601: "true",
  });
  const custom = { fajr: 18.5, isha: { angle: 17.5 } };
  if (method === 99) params.set("methodSettings", "18.5,null,17.5");
  const d = [
    String(date.day).padStart(2, "0"),
    String(date.month).padStart(2, "0"),
    date.year,
  ].join("-");
  const url = "https://api.aladhan.com/v1/timings/" + d + "?" + params;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
    const body = await response.text();
    if (!response.ok) throw new Error("HTTP " + response.status);
    const json = JSON.parse(body);
    const meta = json.data?.meta;
    // The custom endpoint returns exact parameters but omits the method ID.
    const methodMatches =
      method === 99
        ? (meta?.method?.id === undefined || Number(meta.method.id) === 99) &&
          Number(meta?.method?.params?.Fajr) === custom.fajr &&
          Number(meta?.method?.params?.Isha) === custom.isha.angle &&
          (meta?.method?.params?.Maghrib === null ||
            meta?.method?.params?.Maghrib === "null")
        : Number(meta?.method?.id) === method;
    if (
      json.code !== 200 ||
      !json.data?.timings ||
      !methodMatches ||
      meta?.timezone !== city.timezone ||
      Math.abs(Number(meta?.latitude) - city.latitude) > 0.00001 ||
      Math.abs(Number(meta?.longitude) - city.longitude) > 0.00001 ||
      !Number.isFinite(Number(meta?.latitude)) ||
      !Number.isFinite(Number(meta?.longitude))
    )
      throw new Error(
        "Reference metadata mismatch: " +
          JSON.stringify({
            methodId: meta?.method?.id,
            methodParams: meta?.method?.params,
            timezone: meta?.timezone,
            latitude: meta?.latitude,
            longitude: meta?.longitude,
          }),
      );
    const hijriMonth = Number(json.data?.date?.hijri?.month?.number);
    if (
      method === 4 &&
      (!Number.isInteger(hijriMonth) || hijriMonth < 1 || hijriMonth > 12)
    )
      throw new Error("Missing Ramadan metadata");
    const local = calculateReferencePrayerDay(
      date,
      city,
      {
        method,
        school,
        highLatitude,
        shafaq,
        midnight: job.midnight ?? 0,
        ...(method === 99 ? { custom } : {}),
        ...(method === 4 ? { ramadan: hijriMonth === 9 } : {}),
      },
      city.timezone,
    );
    const clock = (epochMs) =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: city.timezone,
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).format(epochMs);
    // Research-only global hypotheses; never select a fit per city.
    const expectedAsr = Date.parse(json.data.timings.Asr);
    const samples = [0, 5, 6, 12, 13, 18].map((hour) => {
      const event = approximateEvening(date, city, hour, (declination) =>
        asrAltitude(city.latitude, declination, school),
      );
      const offset = method === 13 ? 4 * 60_000 : 0;
      return {
        hour,
        delta:
          event.status === "calculated" && Number.isFinite(expectedAsr)
            ? (Math.round((event.epochMs + offset) / 60_000) * 60_000 -
                expectedAsr) /
              1000
            : null,
      };
    });
    // Test the documented historical time-dependent shadow behavior
    // against the response timestamp, without changing deterministic output.
    const referenceObservation = {
      date: response.headers.get("date"),
      age: response.headers.get("age"),
      cacheControl: response.headers.get("cache-control"),
      etag: response.headers.get("etag"),
      cacheStatus: response.headers.get("cf-cache-status"),
    };
    const serverDate = Date.parse(referenceObservation.date ?? "");
    const serverHour = Number.isFinite(serverDate)
      ? (((serverDate % 86_400_000) + 86_400_000) % 86_400_000) / 3_600_000
      : null;
    const historicalSample =
      serverHour === null ? null : serverHour + 13 + (serverHour < 12 ? 24 : 0);
    const historicalAsr =
      historicalSample === null
        ? null
        : approximateReferenceAsr(date, city, school, historicalSample);
    const historicalAsrDelta =
      historicalAsr?.status === "calculated" && Number.isFinite(expectedAsr)
        ? (Math.round(
            (historicalAsr.epochMs + (method === 13 ? 240_000 : 0)) / 60_000,
          ) *
            60_000 -
            expectedAsr) /
          1000
        : null;
    const polar =
      method === 15 && Math.abs(city.latitude) > 60
        ? seasonalPolarEstimate(date, city, {
            method,
            school,
            shafaq,
            highLatitude,
          })
        : null;
    const projection = projectPolarReference(date, city, {
      method,
      school,
      highLatitude,
      shafaq,
      midnight: job.midnight ?? 0,
      ...(method === 99 ? { custom } : {}),
    });
    const fields = FIELDS.map((field) => {
      const reference = json.data.timings[field];
      const expected =
        typeof reference === "string" &&
        /T.*(?:Z|[+-]\d\d:\d\d)$/.test(reference)
          ? Date.parse(reference)
          : NaN;
      const actual = local.timings[field];
      const deltaSeconds =
        Number.isFinite(expected) && actual.status === "calculated"
          ? (actual.epochMs - expected) / 1000
          : null;
      // Distinguish genuine unavailable markers from fabricated clock values.
      // Do not treat a date rollover as an exact instant match.
      const marker =
        reference === null ||
        reference === "--:--" ||
        reference === "-----" ||
        reference === "N/A"
          ? "explicit-unavailable"
          : Number.isFinite(expected)
            ? "valid-instant"
            : "unknown-format";
      const bothUnavailable =
        actual.status === "unavailable" && marker === "explicit-unavailable";
      const substitute = polar?.estimate?.schedule.timings[field];
      const projected = projection?.[field];
      const wireSource =
        actual.status === "calculated" ? actual.epochMs : projected?.epochMs;
      const wire =
        wireSource === undefined
          ? null
          : projectReferenceWire(
              date,
              field,
              wireSource,
              city.timezone,
              projection?.Sunset?.epochMs,
              actual.status === "calculated"
                ? "calculation"
                : "polar-projection",
            );
      return {
        field,
        referenceKind: marker,
        localStatus: actual.status,
        localReason: actual.status === "unavailable" ? actual.reason : null,
        // Only expose the small exceptional marker, not full response bodies.
        exceptionalMarker:
          marker !== "valid-instant" && typeof reference === "string"
            ? reference.slice(0, 40)
            : null,
        status: bothUnavailable
          ? "unavailable-match"
          : deltaSeconds === null
            ? "requires-review"
            : deltaSeconds === 0
              ? "match"
              : "difference",
        deltaSeconds,
        wireDeltaSeconds:
          wire && Number.isFinite(expected)
            ? (wire.epochMs - expected) / 1000
            : null,
        wireSource: wire?.source ?? null,
        referenceProjectionClockMatch:
          projected && Number.isFinite(expected)
            ? clock(projected.epochMs) === clock(expected)
            : null,
        referenceProjectionInstantDelta:
          projected && Number.isFinite(expected)
            ? (projected.epochMs - expected) / 1000
            : null,
        sameClock:
          Number.isFinite(expected) && actual.status === "calculated"
            ? clock(expected) === clock(actual.epochMs)
            : null,
        polarReferenceClock:
          actual.status === "unavailable" && Number.isFinite(expected)
            ? clock(expected)
            : null,
        polarEstimateDelta:
          substitute?.status === "calculated" && Number.isFinite(expected)
            ? (substitute.epochMs - expected) / 1000
            : null,
      };
    });
    reports.push({
      url,
      capturedAt: new Date().toISOString(),
      sha256: createHash("sha256").update(body).digest("hex"),
      job,
      samples,
      referenceObservation,
      serverHour,
      historicalAsrDelta,
      fields,
    });
    console.log(
      "REFERENCE_CASE",
      JSON.stringify({
        city: city.name,
        method,
        date,
        school,
        highLatitude,
        shafaq,
        samples,
        referenceObservation,
        serverHour,
        historicalAsrDelta,
        holdout: job.holdout ?? false,
        fields,
      }),
    );
  } catch (error) {
    reports.push({ url, job, error: String(error) });
    console.log(
      "REFERENCE_ERROR",
      JSON.stringify({ city: city.name, method, error: String(error) }),
    );
  }
  await new Promise((resolve) => setTimeout(resolve, 1250));
}
const fields = reports.flatMap((r) => r.fields || []);
const summary = {
  requests: jobs.length,
  captured: reports.filter((r) => r.fields).length,
  errors: reports.filter((r) => r.error).length,
  exact: fields.filter((f) => f.status === "match").length,
  unavailableMatches: fields.filter((f) => f.status === "unavailable-match")
    .length,
  differences: fields.filter((f) => f.status === "difference").length,
  dateOnlyDifferences: fields.filter(
    (f) => f.status === "difference" && f.sameClock,
  ).length,
  projectedClockMatches: fields.filter(
    (f) => f.status === "requires-review" && f.referenceProjectionClockMatch,
  ).length,
  requiresReview: fields.filter((f) => f.status === "requires-review").length,
  historicalAsrExact: reports.filter((r) => r.historicalAsrDelta === 0).length,
  historicalAsrCompared: reports.filter(
    (r) => typeof r.historicalAsrDelta === "number",
  ).length,
  wireExact: fields.filter((f) => f.wireDeltaSeconds === 0).length,
  wireDifferences: fields.filter(
    (f) => f.wireDeltaSeconds !== null && f.wireDeltaSeconds !== 0,
  ).length,
  wireUnresolved: fields.filter((f) => f.wireDeltaSeconds === null).length,
};
const failures = referenceFailures(summary, fields.length, FIELDS.length);
writeFileSync(
  process.argv[3],
  JSON.stringify({ summary, failures, reports }, null, 2) + "\n",
);
console.log("REFERENCE_SUMMARY", JSON.stringify(summary));
for (const failure of failures) console.error("REFERENCE_GATE:", failure);
if (failures.length) process.exitCode = 1;
