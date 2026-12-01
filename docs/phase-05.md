# Phase 05 — Hijri calendar & Ramadan engine

Source of scope: AlAdhan Alternative Master Development Plan v1.0, 30 November
2026, page 9. The existing owner-approved independent-engine and hosting
decisions remain in effect.

## Part map

| Part | Scope                                                                 | Status                                |
| ---- | --------------------------------------------------------------------- | ------------------------------------- |
| 5.01 | Mathematical Hijri conversion, month lengths, leap years, round trips | Validated                             |
| 5.02 | Umm al-Qura, HJCoSA, Diyanet source and license review                | UAQ pinned; other two blocked         |
| 5.03 | Dataset conversion, adjustment, formatting and range handling         | Two available methods validated       |
| 5.04 | Gregorian/Hijri calendars, holidays and Ramadan timetable             | Candidate validated                   |
| 5.05 | Separate calculated, predicted and locally confirmed dates            | Implemented; authority review remains |

## Part 5.01 convention

Use the civil (Friday) epoch, 16 July 622 Julian / 19 July 622 proleptic
Gregorian, and tabular Type II intercalation. This is a named mathematical
convention, not an assertion of historical crescent observation. Months
alternate 30 and 29 days; month 12 has 30 days in leap years 2, 5, 7, 10, 13,
16, 18, 21, 24, 26 and 29 within each 30-year cycle.

Our integer-day implementation counts 354 days per elapsed year plus elapsed
leap days, and 29 days per elapsed month plus alternating long months. Reverse
conversion finds the latest year start not exceeding the given day, then walks
the month lengths. No external runtime, floating astronomical model, copied
implementation or new dependency.

The initial engineering conversion range is Gregorian 1800-01-01 through
2100-12-31 inclusive, aligned with Phase 04 civil date conversion bounds.
This is a chosen engineering bound, not a claimed limit of tabular mathematics.
Use explicit civil dates, not implicit system time or sunset rollover. Invalid
calendar dates throw RangeError; valid dates outside the supported conversion
range return unsupported-range. Month length/leap utilities support 1–1600 AH.
Output status is calculated, never confirmed. No adjustments, other methods,
public routes, religious dates or Ramadan schedules are released by this part.

## Reference and tests

- R. H. van Gent, Utrecht University, Islamic-Western Calendar Converter,
  tabular variants: https://webspace.science.uu.nl/~gent0113/islam/islam_tabcal_variants.htm
- Unicode CLDR, Islamic Calendar Types:
  https://cldr.unicode.org/development/development-process/design-proposals/islamic-calendar-types

Validate all supported Gregorian days in both conversion directions against
Node ICU's explicitly selected islamic-civil calendar. This is an independent
implementation of the same mathematical convention; it is not an independent
religious authority. Record actual Node and ICU versions, coverage, transitions
and pass counts. Unit/property tests exercise invalid inputs, leap years,
range edges and round trips.

No public phase change or production push is authorized by this part.

Part 5.01 validation evidence and Part 5.02 source decisions are recorded in
[the calendar source review](phase-05-sources.md).

## Parts 5.02–5.05 integration candidate

Owner authorized proceeding with the reviewed ICU-derived source. The pinned
snapshot is generated only from Node 24.22.3 / ICU 78.3 and must match the
reviewed hash before use. HJCoSA and DIYANET remain explicitly missing-source;
no silent substitutions. The TypeScript month-table loader verifies a pinned
hash and contiguous dates. Positive adjustment advances the Hijri label; the
inverse subtracts that adjustment. Initial bound is ±2 days, an engineering
policy pending API compatibility review. Periods requiring unavailable dates
return unavailable rather than partial schedules. Ramadan combines named
calendar dates, explicit prayer options and pinned civil-time rules; Fajr is
the calculated fasting-start event, Imsak advisory, Maghrib the Iftar event.
Dates remain calculated/predicted, not confirmed. Local confirmation requires
separately verified authority evidence. No public services or production push.

Additional reference sample: https://webspace.science.uu.nl/~gent0113/islam/ummalqura_principal.htm
(Utrecht University; seven date comparisons, not a complete authority audit).

## Integration evidence and remaining gates

Candidate 9878b4a passed all three GitHub validation jobs in
https://github.com/hamzaaftab325-eng/SalahAxis/actions/runs/46606619065.
The reviewed ICU-derived UAQ table contains 3,612 months and 106,665 days
(1882-11-12 through 2174-11-25). Every day matched in both conversion
directions; 426,654 valid adjusted round trips passed, together with seven
published reference samples, 2,901 calendar days and 177 Ramadan schedule
days in Karachi, Toronto and Tromso. The same-source ICU comparison checks
conversion integrity, not independent religious authority certification.
The existing prayer/geographic engine limits fasting timetable generation
to 1801–2099; the longer UAQ range applies to date conversion only.

HJCoSA and DIYANET remain blocked by verified source availability and
redistribution rights. Religious authority acceptance remains open. The owner subsequently approved
Option 2: explicitly defer these two methods and release the two-method
engineering foundation. This is not full four-method parity.

## Approved Phase 05 release scope

Owner approved Option 2 and the production-promotion sequence on 2026-12-01.
All three jobs passed for candidate 95e6743 in run 46607289998, including the
final supported month regression. The release build reconstructs the reviewed
UAQ snapshot from 301 licensed ICU year masks, using the independently audited
first month anchor, and verifies the exact pinned SHA-256. The full Unicode
license travels with the staged data; no new dependency or live API is added.
The health route reports Phase 05 only after fixed geography, calendar,
conversion and Ramadan integration probes succeed. The dashboard reports both
deferred methods and pending authority review. Phase 05 is an engineering
milestone; public religious calculations remain unavailable. Full parity and
religious authority acceptance remain future release gates.
