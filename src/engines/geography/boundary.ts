import { isCoordinates, type Coordinates } from "../../domain/coordinates";
import { CivilTimeZone } from "./timezone";
import type { TimezoneBoundaryIndex } from "./location";

export type BoundaryManifest = Readonly<{
  version: string;
  source: string;
  license: string;
  sha256: string;
}>;
type Position = readonly [number, number];
type Ring = readonly Position[];
type Bounds = Readonly<{
  west: number;
  east: number;
  south: number;
  north: number;
}>;
type Polygon = Bounds & { zone: string; rings: readonly Ring[] };
type RingHit = "outside" | "inside" | "boundary";
const CELL = 5;
const EPSILON = 1e-9;

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    throw new RangeError("Expected a GeoJSON object");
  return value as Record<string, unknown>;
}

function array(value: unknown): readonly unknown[] {
  if (!Array.isArray(value)) throw new RangeError("Expected a GeoJSON array");
  return value;
}

function position(value: unknown): Position {
  const p = array(value);
  if (p.length !== 2) throw new RangeError("Expected a 2D GeoJSON position");
  const longitude = p[0];
  const latitude = p[1];
  if (
    typeof longitude !== "number" ||
    typeof latitude !== "number" ||
    !isCoordinates({ longitude, latitude })
  )
    throw new RangeError("Invalid GeoJSON position");
  return [longitude, latitude];
}

function ring(value: unknown): Ring {
  const points = array(value).map(position);
  const first = points[0];
  const last = points.at(-1);
  if (
    points.length < 4 ||
    !first ||
    !last ||
    first[0] !== last[0] ||
    first[1] !== last[1]
  )
    throw new RangeError("Unclosed or short polygon ring");
  let area = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    // The two antimeridian endpoints coincide at an exact geographic pole.
    const polarClosure =
      Math.abs(a[0]) === 180 &&
      a[0] === -b[0] &&
      Math.abs(a[1]) === 90 &&
      a[1] === b[1];
    if (Math.abs(a[0] - b[0]) > 180 && !polarClosure)
      throw new RangeError("Polygon must be cut at the antimeridian");
    area += (a[0] - first[0]) * (b[1] - first[1]);
    area -= (b[0] - first[0]) * (a[1] - first[1]);
  }
  if (area === 0) throw new RangeError("Degenerate polygon ring");
  return points;
}

function bounds(points: Ring): Bounds {
  let west = Infinity;
  let east = -Infinity;
  let south = Infinity;
  let north = -Infinity;
  for (const [x, y] of points) {
    west = Math.min(west, x);
    east = Math.max(east, x);
    south = Math.min(south, y);
    north = Math.max(north, y);
  }
  return { west, east, south, north };
}

function polygon(zone: string, value: unknown): Polygon {
  const rings = array(value).map(ring);
  const outer = rings[0];
  if (!outer) throw new RangeError("Missing exterior ring");
  const box = bounds(outer);
  for (const hole of rings.slice(1)) {
    const b = bounds(hole);
    if (
      b.west < box.west ||
      b.east > box.east ||
      b.south < box.south ||
      b.north > box.north
    )
      throw new RangeError("Hole outside exterior bounds");
  }
  return { zone, rings, ...box };
}

function ringHit(points: Ring, x: number, y: number): RingHit {
  let inside = false;
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1]!;
    const [bx, by] = points[i]!;
    const dx = bx - ax;
    const dy = by - ay;
    const length = Math.hypot(dx, dy);
    if (length > 0) {
      const cross = Math.abs((x - ax) * dy - (y - ay) * dx);
      if (
        cross <= EPSILON * length &&
        x >= Math.min(ax, bx) - EPSILON &&
        x <= Math.max(ax, bx) + EPSILON &&
        y >= Math.min(ay, by) - EPSILON &&
        y <= Math.max(ay, by) + EPSILON
      )
        return "boundary";
    }
    if (ay > y !== by > y && x < ax + ((y - ay) * dx) / dy) inside = !inside;
  }
  return inside ? "inside" : "outside";
}

function contains(p: Polygon, x: number, y: number): boolean {
  if (
    x < p.west - EPSILON ||
    x > p.east + EPSILON ||
    y < p.south - EPSILON ||
    y > p.north + EPSILON
  )
    return false;
  const outer = ringHit(p.rings[0]!, x, y);
  if (outer === "outside") return false;
  if (outer === "boundary") return true;
  for (const hole of p.rings.slice(1)) {
    const hit = ringHit(hole, x, y);
    if (hit === "inside") return false;
    if (hit === "boundary") return true;
  }
  return true;
}

const cellX = (x: number): number =>
  Math.max(0, Math.min(71, Math.floor((x + 180) / CELL)));
const cellY = (y: number): number =>
  Math.max(0, Math.min(35, Math.floor((y + 90) / CELL)));
const key = (x: number, y: number): number => y * 72 + x;

/** Build only from approved, version-pinned data, never from untrusted API input.
 * Geometry follows RFC 7946, including pre-cut antimeridian polygons.
 * Structural validation is not a full topological or licensing audit. */
export async function buildBoundaryIndex(
  manifest: BoundaryManifest,
  bytes: Uint8Array,
): Promise<TimezoneBoundaryIndex & { sha256: string }> {
  if (
    ![manifest.version, manifest.source, manifest.license].every(
      (value) => typeof value === "string" && value.trim().length > 0,
    ) ||
    !/^[a-f0-9]{64}$/.test(manifest.sha256)
  )
    throw new RangeError("Invalid pinned dataset manifest");
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  const digest = await crypto.subtle.digest("SHA-256", copy);
  const sha256 = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  if (sha256 !== manifest.sha256)
    throw new Error("Timezone boundary dataset checksum mismatch");
  const data = object(
    JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(copy)),
  );
  if (data.type !== "FeatureCollection")
    throw new RangeError("Expected GeoJSON FeatureCollection");
  const grid = new Map<number, Polygon[]>();
  const features = array(data.features);
  if (!features.length) throw new RangeError("Empty boundary dataset");
  for (const raw of features) {
    const feature = object(raw);
    if (feature.type !== "Feature") throw new RangeError("Invalid feature");
    const tzid = object(feature.properties).tzid;
    if (typeof tzid !== "string") throw new RangeError("Missing tzid");
    const zone = new CivilTimeZone(tzid).timeZone;
    const geometry = object(feature.geometry);
    const polygons =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.type === "MultiPolygon"
          ? array(geometry.coordinates)
          : null;
    if (!polygons?.length)
      throw new RangeError("Unsupported timezone geometry");
    for (const rawPolygon of polygons) {
      const p = polygon(zone, rawPolygon);
      for (let x = cellX(p.west - EPSILON); x <= cellX(p.east + EPSILON); x++)
        for (
          let y = cellY(p.south - EPSILON);
          y <= cellY(p.north + EPSILON);
          y++
        ) {
          const index = key(x, y);
          const bucket = grid.get(index);
          if (bucket) bucket.push(p);
          else grid.set(index, [p]);
        }
    }
  }
  return Object.freeze({
    ...manifest,
    sha256,
    lookup(point: Coordinates): readonly string[] {
      if (!isCoordinates(point)) throw new RangeError("Invalid coordinates");
      const { longitude, latitude } = point;
      // At either exact pole all meridians coincide. Require explicit selection.
      if (Math.abs(latitude) === 90) return [];
      const longitudes =
        Math.abs(longitude) === 180 ? [-180, 180] : [longitude];
      const result = new Set<string>();
      for (const x of longitudes)
        for (const p of grid.get(key(cellX(x), cellY(latitude))) ?? [])
          if (contains(p, x, latitude)) result.add(p.zone);
      return [...result].sort();
    },
  });
}
