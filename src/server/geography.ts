import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import {
  CivilTimeZone,
  MAX_SHARD_BYTES,
  openBoundaryDataset,
  openCityDataset,
} from "../engines/geography";

// Only build-staged immutable data can be read; no runtime network or database.
const roots = {
  boundaries:
    "5e8316d403df83a6869291d53d59163c5ea7b07baffa85e7beb3ca74f97e5776",
  cities: "e00d461e39b8f8cfbc64c115731b35c0fae8bb7ab3a4dd91bb65a8e259739686",
} as const;

async function read(path: string): Promise<Uint8Array> {
  if (
    !/^(boundaries\/(manifest\.json|[0-9]{6}\.json\.gz)|cities\/(manifest\.json|[a-f0-9]{2}\.json\.gz))$/.test(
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

async function verify() {
  try {
    const boundaries = await openBoundaryDataset(read, roots.boundaries);
    const cities = await openCityDataset(read, roots.cities);
    const location = await boundaries.resolve({
      coordinates: { latitude: 24.86, longitude: 67.01 },
    });
    const city = await cities.search("Karachi", "PK");
    if (
      location.status !== "resolved" ||
      location.timeZone !== new CivilTimeZone("Asia/Karachi").timeZone ||
      !city.some((item) => item.timeZone === location.timeZone)
    )
      throw new Error("Geographic runtime probe failed");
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

// Fixed, bounded probe once per server instance; never accepts user coordinates.
let verified: ReturnType<typeof verify> | undefined;
export async function geographyRuntimeStatus() {
  const data = await (verified ??= verify());
  const cubaOffset = new CivilTimeZone("America/Havana").localize(
    Date.UTC(2026, 11, 1, 12),
  ).offsetSeconds;
  return {
    data,
    boundaryVersion: "2026f",
    citySnapshot: "2026-12-01",
    timezoneRules: process.versions.tz ?? "unknown",
    ruleReference: "2026f",
    cuba2026fProbe: cubaOffset === -14_400 ? "passed" : "failed",
  };
}
