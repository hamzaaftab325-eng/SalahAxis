import { readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import {
  CalendarEngine,
  MonthTable,
  formatCalendarDate,
} from "../engines/calendar/table";
import { ramadanTimetable } from "../engines/calendar/schedules";
import { PinnedCivilRules } from "../engines/geography";
import pin from "../../docs/phase-05-uaq-release.json";
import rulePin from "../../docs/phase-04-rule-release.json";

async function openApiCalendar() {
  const file = join(process.cwd(), "generated", "calendar", "uaq.json");
  const info = await stat(file);
  if (!info.isFile() || info.size !== pin.bytes)
    throw new Error("Unexpected calendar data size");
  const table = await MonthTable.open(await readFile(file), {
    method: "UAQ",
    version: pin.version,
    sha256: pin.sha256,
  });
  if (
    formatCalendarDate(table.coverage.gregorianStart) !== pin.firstDate ||
    formatCalendarDate(table.coverage.gregorianEnd) !== pin.lastDate
  )
    throw new Error("Calendar coverage mismatch");
  return new CalendarEngine({ UAQ: table });
}

let apiCalendar: ReturnType<typeof openApiCalendar> | undefined;
export function loadApiCalendar() {
  return (apiCalendar ??= openApiCalendar().catch((error: unknown) => {
    apiCalendar = undefined;
    throw error;
  }));
}

async function verify() {
  try {
    const directory = join(process.cwd(), "generated");
    const file = join(directory, "calendar", "uaq.json");
    const info = await stat(file);
    if (!info.isFile() || info.size !== pin.bytes)
      throw new Error("Unexpected calendar data size");
    const table = await MonthTable.open(await readFile(file), {
      method: "UAQ",
      version: pin.version,
      sha256: pin.sha256,
    });
    const engine = new CalendarEngine({ UAQ: table });
    if (
      formatCalendarDate(table.coverage.gregorianStart) !== pin.firstDate ||
      formatCalendarDate(table.coverage.gregorianEnd) !== pin.lastDate
    )
      throw new Error("Calendar coverage mismatch");
    for (const method of ["MATHEMATICAL", "UAQ"] as const) {
      const hijri = engine.toHijri(
        { year: 2024, month: 3, day: 11 },
        { method },
      );
      if (
        hijri.status !== "calculated" ||
        formatCalendarDate(hijri.date) !== "1445-09-01"
      )
        throw new Error("Calendar forward probe failed");
      const reverse = engine.toGregorian(hijri.date, { method });
      if (
        reverse.status !== "calculated" ||
        formatCalendarDate(reverse.date) !== "2024-03-11"
      )
        throw new Error("Calendar reverse probe failed");
    }
    for (const method of ["HJCoSA", "DIYANET"] as const) {
      const result = engine.toHijri(
        { year: 2024, month: 3, day: 11 },
        { method },
      );
      if (result.status !== "unavailable" || result.reason !== "missing-source")
        throw new Error("Deferred method unexpectedly available");
    }
    const rules = await PinnedCivilRules.open(
      await readFile(join(directory, "geography", "civil-rules.json")),
      rulePin.sha256,
    );
    const schedule = ramadanTimetable(
      engine,
      1448,
      { method: "UAQ" },
      {
        coordinates: { latitude: 24.86, longitude: 67.01 },
        timeZone: "Asia/Karachi",
      },
      { method: 1, school: 1 },
      rules,
    );
    if (
      schedule.status !== "predicted" ||
      !("rows" in schedule) ||
      schedule.authorityConfirmed !== false ||
      schedule.rows.length !== 29 ||
      schedule.rows.some(
        (row) =>
          row.status !== "calculated" ||
          row.fastingStarts.status !== "calculated" ||
          row.iftar.status !== "calculated",
      )
    )
      throw new Error("Ramadan integration probe failed");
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

// Fixed internal engineering probe only. No user-controlled timetable requests.
let verified: ReturnType<typeof verify> | undefined;
export async function calendarRuntimeStatus() {
  const data = await (verified ??= verify());
  const methodStatus = data === "verified" ? "verified" : "not-verified";
  return {
    data,
    methods: {
      MATHEMATICAL: methodStatus,
      UAQ: methodStatus,
      HJCoSA: "deferred",
      DIYANET: "deferred",
    },
    uaqSource: pin.version,
    uaqSha256: pin.sha256,
    uaqFirstDate: pin.firstDate,
    uaqLastDate: pin.lastDate,
    ramadanProbe: data === "verified" ? "passed" : "not-verified",
    authorityReview: "pending",
  };
}
