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
  return name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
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

function parseCity(value: unknown): NamedCity {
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
    throw new Error("Invalid city record");
  const country = string(v.country);
  if (!/^[A-Z]{2}$/.test(country)) throw new Error("Invalid country code");
  return {
    id: v.id,
    name: string(v.name),
    ascii: v.ascii,
    country,
    admin1: v.admin1,
    latitude: coordinates.latitude,
    longitude: coordinates.longitude,
    population: v.population,
    timeZone: new CivilTimeZone(string(v.timeZone)).timeZone,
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
  return Object.freeze({
    ...provenance,
    sha256: rootHash,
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
      const data = json(
        await readVerified(
          read,
          `cities/${id}.json.gz`,
          part.sha256,
          part.bytes,
        ),
      );
      if (!Array.isArray(data)) throw new Error("Invalid city shard");
      const results = new Map<number, City>();
      for (const raw of data) {
        const { keys, ...city } = parseCity(raw);
        if (keys.some((k) => cityBucket(k) !== id))
          throw new Error("City stored in wrong shard");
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
