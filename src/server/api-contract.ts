import type { LocalInstant } from "../engines/geography";
import { timingFields } from "../domain/prayer-contract";

export const API_CONTRACT_VERSION = "1.0.0-candidate.1";

export function apiJson(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

const pad = (value: number, digits = 2) => String(value).padStart(digits, "0");

export function formatLocal(instant: LocalInstant, iso: boolean): string {
  const w = instant.wall;
  const hm = pad(w.hour) + ":" + pad(w.minute);
  if (!iso) return hm;
  // Preserve the instant when historical offsets contain seconds.
  if (instant.offsetSeconds % 60 !== 0) return instant.utc;
  const offset = Math.abs(instant.offsetSeconds) / 60;
  const sign = instant.offsetSeconds < 0 ? "-" : "+";
  return (
    pad(w.year, 4) +
    "-" +
    pad(w.month) +
    "-" +
    pad(w.day) +
    "T" +
    hm +
    ":" +
    pad(w.second) +
    "." +
    pad(w.millisecond, 3) +
    sign +
    pad(Math.floor(offset / 60)) +
    ":" +
    pad(offset % 60)
  );
}

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function prayerRow(value: unknown, iso: boolean) {
  const row = object(value);
  if (!row.timings) return row;
  const source = object(row.timings);
  const timings = Object.fromEntries(
    timingFields.map((field) => {
      const event = object(source[field]);
      return [
        field,
        event.status === "calculated" && event.local
          ? formatLocal(event.local as LocalInstant, iso)
          : null,
      ];
    }),
  );
  return { ...row, timings, timingDetails: source };
}

/** Explicit native compatibility projection, not exact reference parity. */
export function compatibilityProjection(
  value: unknown,
  status: number,
  iso: boolean,
) {
  const body = object(value);
  const rows = Array.isArray(body.rows)
    ? body.rows.map((row) => prayerRow(row, iso))
    : undefined;
  const data = rows === undefined ? prayerRow(body, iso) : { ...body, rows };
  return {
    code: status,
    status: status >= 200 && status < 300 ? "OK" : "ERROR",
    data,
    contract: API_CONTRACT_VERSION,
    compatibility: "native-projection",
  };
}
