/** Calendar dates describe a named convention, not universal religious rulings. */
export const calendarNotice = {
  title: "Why your masjid’s date may differ by a day",
  body: "Some communities follow local moon sighting and others follow calculations. Both are established approaches. If you are unsure, follow the masjid you pray at.",
} as const;

export type CalendarMethod = "UAQ" | "HJCoSA" | "DIYANET" | "MATHEMATICAL";
export type CalendarDate = { year: number; month: number; day: number };
export type CalendarResult =
  | {
      status: "calculated" | "predicted";
      date: CalendarDate;
      method: CalendarMethod;
      sourceVersion: string;
    }
  | {
      status: "confirmed";
      date: CalendarDate;
      locality: string;
      authority: string;
      sourceUrl: string;
      announcedAt: string;
    }
  | {
      status: "unavailable";
      reason: "unsupported-range" | "missing-source" | "unresolved";
    };

/** A separate explicit local confirmation is required. */
export function calendarStatusLabel(result: CalendarResult): string {
  switch (result.status) {
    case "calculated":
      return "Calculated date";
    case "predicted":
      return "Estimated date — subject to confirmation";
    case "confirmed":
      return "Confirmed by the named local authority";
    case "unavailable":
      return "Date unavailable";
  }
}
