import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  buildBoundaryIndex,
  resolveLocation,
} from "../../src/engines/geography";

const square = (west: number, east: number) => [
  [west, 0],
  [east, 0],
  [east, 10],
  [west, 10],
  [west, 0],
];
const fixture = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { tzid: "Asia/Karachi" },
      geometry: { type: "Polygon", coordinates: [square(0, 10)] },
    },
    {
      type: "Feature",
      properties: { tzid: "Asia/Kolkata" },
      geometry: { type: "Polygon", coordinates: [square(10, 20)] },
    },
  ],
};
const bytes = new TextEncoder().encode(JSON.stringify(fixture));
const manifest = {
  version: "test-only",
  source: "synthetic rectangles",
  license: "original test fixture",
  sha256: createHash("sha256").update(bytes).digest("hex"),
};

describe("Phase 04 offline boundary lookup", () => {
  it("resolves interior points and exposes shared-boundary ambiguity", async () => {
    const index = await buildBoundaryIndex(manifest, bytes);
    expect(index.lookup({ longitude: 5, latitude: 5 })).toEqual([
      "Asia/Karachi",
    ]);
    expect(index.lookup({ longitude: 10, latitude: 5 })).toHaveLength(2);
    expect(
      resolveLocation({ coordinates: { longitude: 10, latitude: 5 } }, index),
    ).toMatchObject({ status: "unavailable", reason: "timezone-ambiguous" });
    expect(index.lookup({ longitude: 30, latitude: 5 })).toEqual([]);
  });
  it("rejects unverified data", async () => {
    await expect(
      buildBoundaryIndex({ ...manifest, sha256: "0".repeat(64) }, bytes),
    ).rejects.toThrow("checksum mismatch");
  });
});
