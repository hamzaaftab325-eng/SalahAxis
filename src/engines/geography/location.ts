import { CivilTimeZone } from "./timezone";
import type { PinnedCivilRules } from "./pinned-rules";
import { isCoordinates, type Coordinates } from "../../domain/coordinates";

/** Only a reviewed, pinned offline dataset may implement this interface. */
export type TimezoneBoundaryIndex = Readonly<{
  version: string;
  source: string;
  license: string;
  sha256?: string;
  lookup: (point: Coordinates) => readonly string[];
}>;
export type LocationInput = Readonly<{
  coordinates: Coordinates;
  timeZone?: string;
}>;
export type LocationResolution =
  | {
      status: "resolved";
      coordinates: Coordinates;
      timeZone: string;
      provenance:
        | { kind: "caller-supplied" }
        | {
            kind: "offline-boundary-index";
            version: string;
            source: string;
            license: string;
            sha256?: string;
          };
    }
  | {
      status: "unavailable";
      reason:
        | "timezone-dataset-unavailable"
        | "timezone-not-found"
        | "timezone-ambiguous";
      candidates: readonly string[];
    };

export function resolveLocation(
  input: LocationInput,
  index?: TimezoneBoundaryIndex,
  rules?: PinnedCivilRules,
): LocationResolution {
  if (!isCoordinates(input.coordinates))
    throw new RangeError("Invalid coordinates");
  const coordinates = { ...input.coordinates };
  // Explicit caller choice is not a claim of geographic boundary verification.
  if (input.timeZone !== undefined)
    return {
      status: "resolved",
      coordinates,
      timeZone: new CivilTimeZone(input.timeZone, rules).timeZone,
      provenance: { kind: "caller-supplied" },
    };
  if (!index)
    return {
      status: "unavailable",
      reason: "timezone-dataset-unavailable",
      candidates: [],
    };
  if (
    ![index.version, index.source, index.license].every(
      (value) => typeof value === "string" && value.trim().length > 0,
    )
  )
    throw new Error("Timezone index provenance is required");
  if (index.sha256 !== undefined && !/^[a-f0-9]{64}$/.test(index.sha256))
    throw new Error("Invalid timezone dataset checksum");
  const candidates = [
    ...new Set(
      index
        .lookup(coordinates)
        .map((zone) => new CivilTimeZone(zone, rules).timeZone),
    ),
  ].sort();
  const first = candidates[0];
  if (!first)
    return { status: "unavailable", reason: "timezone-not-found", candidates };
  if (candidates.length !== 1)
    return { status: "unavailable", reason: "timezone-ambiguous", candidates };
  return {
    status: "resolved",
    coordinates,
    timeZone: first,
    provenance: {
      kind: "offline-boundary-index",
      version: index.version,
      source: index.source,
      license: index.license,
      ...(index.sha256 !== undefined ? { sha256: index.sha256 } : {}),
    },
  };
}
