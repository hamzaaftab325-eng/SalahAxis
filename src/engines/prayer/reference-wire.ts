/**
 * Wire-format experiment, separate from physical prayer instants.
 * Reference responses sometimes attach a requested date to a clock
 * after midnight. Never use these serialized values for scheduling.
 */
import { dateToUtcMidnight, type CivilDate } from "../astronomy";
import type { Field } from "./index";

const DAY = 86_400_000;
const nightFields = new Set<Field>(["Midnight", "Firstthird", "Lastthird"]);

function wallTime(epochMs: number, timezone: string): number {
  if (!Number.isFinite(epochMs)) throw new RangeError("Invalid instant");
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const parts = Object.fromEntries(
    format.formatToParts(epochMs).map((part) => [part.type, part.value]),
  );
  return Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    Number(parts.hour),
    Number(parts.minute),
    Number(parts.second),
  );
}

function wallDay(wall: number): number {
  return Math.floor(wall / DAY) * DAY;
}

/** Resolve a local wall time, rejecting missing or ambiguous civil times. */
function resolveWall(target: number, timezone: string): number | null {
  const offsets = new Set(
    [-DAY, 0, DAY].map((delta) => {
      const sample = target + delta;
      return wallTime(sample, timezone) - sample;
    }),
  );
  const matches = [...offsets]
    .map((offset) => target - offset)
    .filter((instant) => wallTime(instant, timezone) === target);
  return matches.length === 1 ? matches[0]! : null;
}

export type ReferenceWireValue = Readonly<{
  status: "reference-wire-projection";
  epochMs: number;
  sourceEpochMs: number;
  source: "calculation" | "polar-projection";
}>;

export function projectReferenceWire(
  date: CivilDate,
  field: Field,
  epochMs: number,
  timezone: string,
  polarSunset?: number,
  source: ReferenceWireValue["source"] = "calculation",
): ReferenceWireValue | null {
  const requested = dateToUtcMidnight(date);
  const wall = wallTime(epochMs, timezone);
  const shift = nightFields.has(field)
    ? polarSunset === undefined
      ? 0
      : requested - wallDay(wallTime(polarSunset, timezone))
    : requested - wallDay(wall);
  const wire = shift === 0 ? epochMs : resolveWall(wall + shift, timezone);
  if (wire === null) return null;
  return {
    status: "reference-wire-projection",
    epochMs: wire,
    sourceEpochMs: epochMs,
    source,
  };
}
