import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import {
  calculateCivilPrayerDay,
  CivilTimeZone,
  MAX_SHARD_BYTES,
  openBoundaryDataset,
  openCityDataset,
  PinnedCivilRules,
  resolveCityLocation,
} from "../engines/geography";
import ruleRelease from "../../docs/phase-04-rule-release.json";

// Immutable build data only; no runtime network or database.
export const GEOGRAPHY_DATA_ROOTS = {
  boundaries:
    "5e8316d403df83a6869291d53d59163c5ea7b07baffa85e7beb3ca74f97e5776",
  cities: "e00d461e39b8f8cfbc64c115731b35c0fae8bb7ab3a4dd91bb65a8e259739686",
} as const;

async function read(path: string): Promise<Uint8Array> {
  if (
    !/^(boundaries\/(manifest\.json|[0-9]{6}\.json\.gz)|cities\/(manifest\.json|[a-f0-9]{2}\.json\.gz)|civil-rules\.json)$/.test(
      path,
    )
  )
    throw new Error("Invalid geographic dataset path");
  const file = join(process.cwd(), "generated", "geography", path);
  const info = await stat(file);
  if (!info.isFile() || info.size > MAX_SHARD_BYTES)
    throw new Error("Geographic file exceeds budget");
  const bytes = await readFile(file);
  return path.endsWith(".gz")
    ? gunzipSync(bytes, { maxOutputLength: MAX_SHARD_BYTES })
    : bytes;
}

// Bounded immutable manifests and pinned civil rules, shared by candidate routes.
async function openApiGeography() {
  const rules = await PinnedCivilRules.open(
    await read("civil-rules.json"),
    ruleRelease.sha256,
  );
  if (rules.version !== ruleRelease.version)
    throw new Error("Unexpected civil rule release");
  const [boundaries, cities] = await Promise.all([
    openBoundaryDataset(read, GEOGRAPHY_DATA_ROOTS.boundaries),
    openCityDataset(read, GEOGRAPHY_DATA_ROOTS.cities),
  ]);
  return { rules, boundaries, cities };
}

let apiGeography: ReturnType<typeof openApiGeography> | undefined;
export function loadApiGeography() {
  return (apiGeography ??= openApiGeography().catch((error: unknown) => {
    apiGeography = undefined;
    throw error;
  }));
}

async function verify() {
  try {
    const rules = await PinnedCivilRules.open(
      await read("civil-rules.json"),
      ruleRelease.sha256,
    );
    if (rules.version !== ruleRelease.version)
      throw new Error("Unexpected civil rule release");
    const boundaries = await openBoundaryDataset(
      read,
      GEOGRAPHY_DATA_ROOTS.boundaries,
    );
    const cities = await openCityDataset(read, GEOGRAPHY_DATA_ROOTS.cities);
    const coordinates = { latitude: 24.86, longitude: 67.01 };
    const index = await boundaries.indexFor(coordinates);
    const city = (await cities.search("Karachi", "PK"))[0];
    if (
      !city ||
      (await resolveCityLocation(city, boundaries)).status !== "resolved"
    )
      throw new Error("City and boundary runtime probe failed");
    const result = calculateCivilPrayerDay(
      { year: 2026, month: 12, day: 1 },
      { coordinates },
      { method: 1 },
      index,
      rules,
    );
    if (
      result.status !== "calculated" ||
      result.location.timeZone !== "Asia/Karachi" ||
      result.timeZoneRuleVersion !== ruleRelease.version ||
      new CivilTimeZone("America/Havana", rules).localize(
        Date.UTC(2026, 11, 1, 12),
      ).offsetSeconds !== -14_400
    )
      throw new Error("Civil rule runtime probe failed");
    return "verified" as const;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    )
      return "not-staged" as const;
    return "unavailable" as const;
  }
}

// Fixed bounded probe once per server instance; no user-supplied coordinates.
let verified: ReturnType<typeof verify> | undefined;
export async function geographyRuntimeStatus() {
  const data = await (verified ??= verify());
  return {
    data,
    boundaryVersion: "2026f",
    citySnapshot: "2026-12-01",
    timezoneRules: ruleRelease.version,
    runtimeTzdb: process.versions.tz ?? "unknown",
    ruleReference: ruleRelease.version,
    ruleSha256: ruleRelease.sha256,
    cuba2026fProbe: data === "verified" ? "passed" : "not-verified",
  };
}
