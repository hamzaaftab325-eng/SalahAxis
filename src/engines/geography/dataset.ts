import { isCoordinates, type Coordinates } from "../../domain/coordinates";
import { buildBoundaryIndex } from "./boundary";
import { CivilTimeZone } from "./timezone";
import {
  resolveLocation,
  type LocationInput,
  type TimezoneBoundaryIndex,
} from "./location";

export const DATA_FORMAT = "salahaxis-geography-v1";
export const MAX_SHARD_BYTES = 64 * 1024 * 1024;
export type ByteReader = (path: string) => Promise<Uint8Array>;
export type DataSource = Readonly<{
  version: string;
  source: string;
  license: string;
  sourceSha256: string;
}>;
type Shard = Readonly<{ sha256: string; bytes: number }>;
export type City = Readonly<{
  id: number;
  name: string;
  ascii: string;
  country: string;
  admin1: string;
  latitude: number;
  longitude: number;
  population: number;
  timeZone: string;
}>;
export type NamedCity = City & { keys: readonly string[] };

export function cityKey(name: string): string {
  // Case conversion can create a newly composable Unicode sequence.
  return name
    .normalize("NFKC")
    .toLowerCase()
    .normalize("NFKC")
    .trim()
    .replace(/\s+/gu, " ");
}

export function cityBucket(key: string): string {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash = Math.imul(hash ^ key.charCodeAt(i), 16777619);
  }
  return ((hash >>> 0) & 255).toString(16).padStart(2, "0");
}

export function boundaryCell(point: Coordinates): string {
  if (!isCoordinates(point)) throw new RangeError("Invalid coordinates");
  const x = Math.max(0, Math.min(71, Math.floor((point.longitude + 180) / 5)));
  const y = Math.max(0, Math.min(35, Math.floor((point.latitude + 90) / 5)));
  return String(y * 72 + x);
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid dataset record");
  return value as Record<string, unknown>;
}

function string(value: unknown): string {
  if (typeof value !== "string" || !value.trim())
    throw new Error("Invalid dataset string");
  return value;
}

function hash(value: unknown): string {
  const result = string(value);
  if (!/^[a-f0-9]{64}$/.test(result)) throw new Error("Invalid SHA-256");
  return result;
}

export async function sha256(bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function json(bytes: Uint8Array): unknown {
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function source(value: unknown, license: string): DataSource {
  const v = record(value);
  if (v.license !== license) throw new Error("Unexpected dataset license");
  return {
    version: string(v.version),
    source: string(v.source),
    license,
    sourceSha256: hash(v.sourceSha256),
  };
}

function shards(value: unknown, pattern: RegExp): Map<string, Shard> {
  const result = new Map<string, Shard>();
  for (const [id, item] of Object.entries(record(value))) {
    if (!pattern.test(id)) throw new Error("Invalid shard identifier");
    const v = record(item);
    if (
      typeof v.bytes !== "number" ||
      !Number.isSafeInteger(v.bytes) ||
      v.bytes < 1 ||
      v.bytes > MAX_SHARD_BYTES
    )
      throw new Error("Invalid shard size");
    result.set(id, { bytes: v.bytes, sha256: hash(v.sha256) });
  }
  if (!result.size) throw new Error("Empty dataset");
  return result;
}

async function readVerified(
  read: ByteReader,
  path: string,
  expected: string,
  size?: number,
): Promise<Uint8Array> {
  const bytes = await read(path);
  if (
    bytes.length > MAX_SHARD_BYTES ||
    (size !== undefined && size !== bytes.length) ||
    (await sha256(bytes)) !== expected
  )
    throw new Error("Dataset integrity failure");
  return bytes;
}

/** `read` returns uncompressed local bytes; it must enforce decompression limits.
 * Both root manifests are pinned by a separately reviewed release lock. */
export async function openBoundaryDataset(read: ByteReader, rootHash: string) {
  const manifest = record(
    json(await readVerified(read, "boundaries/manifest.json", hash(rootHash))),
  );
  if (manifest.format !== DATA_FORMAT || manifest.kind !== "boundaries")
    throw new Error("Invalid boundary dataset format");
  const provenance = source(manifest.source, "ODbL-1.0");
  const parts = shards(manifest.shards, /^[0-9]{6}$/);
  const cells = new Map<string, string[]>();
  for (const [cell, ids] of Object.entries(record(manifest.cells))) {
    if (
      !/^(0|[1-9][0-9]{0,3})$/.test(cell) ||
      Number(cell) >= 2592 ||
      !Array.isArray(ids) ||
      !ids.length ||
      ids.some((id) => typeof id !== "string" || !parts.has(id)) ||
      new Set(ids).size !== ids.length
    )
      throw new Error("Invalid boundary cell index");
    cells.set(cell, ids as string[]);
  }
  if (!cells.size || new Set([...cells.values()].flat()).size !== parts.size)
    throw new Error("Incomplete boundary cell index");
  return Object.freeze({
    ...provenance,
    sha256: rootHash,
    async indexFor(point: Coordinates): Promise<TimezoneBoundaryIndex> {
      if (!isCoordinates(point)) throw new RangeError("Invalid coordinates");
      const candidates = new Set<string>();
      if (Math.abs(point.latitude) !== 90) {
        const keys =
          Math.abs(point.longitude) === 180
            ? [-180, 180].map((longitude) =>
                boundaryCell({ ...point, longitude }),
              )
            : [boundaryCell(point)];
        const ids = new Set(keys.flatMap((key) => cells.get(key) ?? []));
        for (const id of ids) {
          const part = parts.get(id)!;
          const bytes = await readVerified(
            read,
            `boundaries/${id}.json.gz`,
            part.sha256,
            part.bytes,
          );
          const index = await buildBoundaryIndex(
            { ...provenance, sha256: part.sha256 },
            bytes,
          );
          for (const zone of index.lookup(point)) candidates.add(zone);
        }
      }
      const zones = Object.freeze([...candidates].sort());
      const { latitude, longitude } = point;
      return Object.freeze({
        ...provenance,
        sha256: rootHash,
        lookup(query: Coordinates) {
          if (query.latitude !== latitude || query.longitude !== longitude)
            throw new Error("Index restricted to resolved coordinates");
          return zones;
        },
      });
    },
    async resolve(input: LocationInput) {
      return resolveLocation(
        input,
        input.timeZone === undefined
          ? await this.indexFor(input.coordinates)
          : undefined,
      );
    },
  });
}

export function parseCity(
  value: unknown,
  canonicalZone: (zone: string) => string = (zone) =>
    new CivilTimeZone(zone).timeZone,
): NamedCity {
  const v = record(value);
  const coordinates = { latitude: v.latitude, longitude: v.longitude };
  if (
    typeof v.id !== "number" ||
    !Number.isSafeInteger(v.id) ||
    v.id < 1 ||
    typeof v.population !== "number" ||
    !Number.isSafeInteger(v.population) ||
    v.population < 0 ||
    !isCoordinates(coordinates) ||
    typeof v.admin1 !== "string" ||
    typeof v.ascii !== "string" ||
    !Array.isArray(v.keys) ||
    !v.keys.length ||
    v.keys.some(
      (key) => typeof key !== "string" || !key || cityKey(key) !== key,
    )
  )
    throw new Error(`Invalid city record: ${String(v.id)}`);
  const name = string(v.name);
  const expectedKeys = new Set([name, v.ascii].map(cityKey).filter(Boolean));
  if (
    new Set(v.keys).size !== v.keys.length ||
    v.keys.some((key) => !expectedKeys.has(key))
  )
    throw new Error(`Invalid city aliases: ${v.id}`);
  const country = string(v.country);
  if (!/^[A-Z]{2}$/.test(country)) throw new Error("Invalid country code");
  return {
    id: v.id,
    name,
    ascii: v.ascii,
    country,
    admin1: v.admin1,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    population: v.population,
    timeZone: canonicalZone(string(v.timeZone)),
    keys: v.keys as string[],
  };
}

export async function openCityDataset(read: ByteReader, rootHash: string) {
  const manifest = record(
    json(await readVerified(read, "cities/manifest.json", hash(rootHash))),
  );
  if (manifest.format !== DATA_FORMAT || manifest.kind !== "cities")
    throw new Error("Invalid city dataset format");
  const provenance = source(manifest.source, "CC-BY-4.0");
  const parts = shards(manifest.shards, /^[a-f0-9]{2}$/);
  const zoneCache = new Map<string, string>();
  function canonicalZone(zone: string): string {
    const cached = zoneCache.get(zone);
    if (cached !== undefined) return cached;
    const canonical = new CivilTimeZone(zone).timeZone;
    if (zoneCache.size < 1024) zoneCache.set(zone, canonical);
    return canonical;
  }
  async function readCities(id: string, part: Shard): Promise<NamedCity[]> {
    const data = json(
      await readVerified(read, `cities/${id}.json.gz`, part.sha256, part.bytes),
    );
    if (!Array.isArray(data)) throw new Error("Invalid city shard");
    const ids = new Set<number>();
    return data.map((raw) => {
      const city = parseCity(raw, canonicalZone);
      if (ids.has(city.id))
        throw new Error(`Duplicate city ID: ${city.id} in ${id}`);
      ids.add(city.id);
      const expected = [...new Set([city.name, city.ascii].map(cityKey))]
        .filter((key) => key && cityBucket(key) === id)
        .sort();
      if (JSON.stringify([...city.keys].sort()) !== JSON.stringify(expected))
        throw new Error(`Invalid city bucket or aliases: ${city.id} in ${id}`);
      return city;
    });
  }
  return Object.freeze({
    ...provenance,
    sha256: rootHash,
    // Build-time exhaustive check. Not called on individual user requests.
    async audit() {
      const seen = new Map<number, { record: string; keys: Set<string> }>();
      let rowCount = 0;
      let aliasCount = 0;
      for (const [id, part] of parts) {
        for (const { keys, ...city } of await readCities(id, part)) {
          rowCount++;
          const record = JSON.stringify(city);
          const previous = seen.get(city.id);
          if (previous && previous.record !== record)
            throw new Error(`Inconsistent city copies: ${city.id}`);
          const entry = previous ?? { record, keys: new Set<string>() };
          for (const key of keys) {
            if (entry.keys.has(key))
              throw new Error(`Duplicate city alias: ${city.id}`);
            entry.keys.add(key);
            aliasCount++;
          }
          seen.set(city.id, entry);
        }
      }
      for (const [id, entry] of seen) {
        const city = JSON.parse(entry.record) as City;
        const expected = [...new Set([city.name, city.ascii].map(cityKey))]
          .filter(Boolean)
          .sort();
        if (JSON.stringify([...entry.keys].sort()) !== JSON.stringify(expected))
          throw new Error(`Incomplete city aliases: ${id}`);
      }
      return {
        shardCount: parts.size,
        cityCount: seen.size,
        rowCount,
        aliasCount,
      };
    },
    async search(name: string, country?: string) {
      if (
        typeof name !== "string" ||
        name.length > 200 ||
        !cityKey(name) ||
        (country !== undefined && !/^[A-Z]{2}$/.test(country))
      )
        throw new RangeError("Invalid city query");
      const key = cityKey(name);
      const id = cityBucket(key);
      const part = parts.get(id);
      if (!part) return [] as City[];
      const results = new Map<number, City>();
      for (const { keys, ...city } of await readCities(id, part)) {
        if (
          keys.includes(key) &&
          (country === undefined || city.country === country)
        ) {
          if (results.has(city.id)) throw new Error("Duplicate city ID");
          results.set(city.id, city);
        }
      }
      return [...results.values()].sort(
        (a, b) => b.population - a.population || a.id - b.id,
      );
    },
  });
}

/** A source-reported city zone cannot override conflicting boundary geometry. */
export async function resolveCityLocation(
  city: Pick<City, "latitude" | "longitude" | "timeZone">,
  boundaries: Awaited<ReturnType<typeof openBoundaryDataset>>,
) {
  const location = await boundaries.resolve({
    coordinates: { latitude: city.latitude, longitude: city.longitude },
  });
  if (location.status === "unavailable") return location;
  const cityZone = new CivilTimeZone(city.timeZone).timeZone;
  if (cityZone !== location.timeZone)
    return {
      status: "unavailable" as const,
      reason: "timezone-source-disagreement" as const,
      candidates: [cityZone, location.timeZone].sort(),
    };
  return location;
}
