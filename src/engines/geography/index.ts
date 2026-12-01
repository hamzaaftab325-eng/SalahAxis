import { solarTransit } from "../astronomy";
import type { PinnedCivilRules } from "./pinned-rules";
import {
  calculatePrayerDay,
  FIELDS,
  type Event,
  type Field,
  type Options,
} from "../prayer";
import {
  CivilTimeZone,
  GEOGRAPHY_VERSION,
  selectSolarDate,
  type CivilDate,
  type LocalInstant,
} from "./timezone";
import {
  resolveLocation,
  type LocationInput,
  type TimezoneBoundaryIndex,
} from "./location";

export * from "./timezone";
export * from "./location";
export * from "./boundary";

type LocalEvent =
  | (Extract<Event, { status: "calculated" }> & { local: LocalInstant })
  | Extract<Event, { status: "unavailable" }>;

function localizeEvents(
  events: Record<Field, Event>,
  zone: CivilTimeZone,
): Record<Field, LocalEvent> {
  return Object.fromEntries(
    FIELDS.map((field) => {
      const event = events[field];
      return [
        field,
        event.status === "calculated"
          ? { ...event, local: zone.localize(event.epochMs) }
          : event,
      ];
    }),
  ) as Record<Field, LocalEvent>;
}

/** Internal only. A solar day is anchored to the unique transit inside the requested civil date.
 * Events may belong to adjacent civil dates. Neither native instants nor prayer options change. */
export function calculateCivilPrayerDay(
  date: CivilDate,
  input: LocationInput,
  options: Options,
  index?: TimezoneBoundaryIndex,
  rules?: PinnedCivilRules,
) {
  const location = resolveLocation(input, index, rules);
  if (location.status === "unavailable")
    return { ...location, version: GEOGRAPHY_VERSION };
  const zone = new CivilTimeZone(location.timeZone, rules);
  const selection = selectSolarDate(date, zone, (solarDate) =>
    solarTransit(solarDate, location.coordinates),
  );
  if (selection.status === "unavailable")
    return { ...selection, version: GEOGRAPHY_VERSION, location };
  const native = calculatePrayerDay(
    selection.solarDate,
    location.coordinates,
    options,
  );
  return {
    status: "calculated" as const,
    version: GEOGRAPHY_VERSION,
    date,
    location,
    timeZoneRuleVersion: rules?.version ?? "runtime",
    solarDate: selection.solarDate,
    transit: selection.transit,
    civilDay: selection.civilDay,
    native,
    raw: localizeEvents(native.raw, zone),
    timings: localizeEvents(native.timings, zone),
    warnings: [
      ...native.warnings,
      "solar-transit-anchored-civil-date",
      ...(location.provenance.kind === "caller-supplied"
        ? ["timezone-geography-not-verified"]
        : []),
    ],
  };
}

export * from "./dataset";
export * from "./pinned-rules";
