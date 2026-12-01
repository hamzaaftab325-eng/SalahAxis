# Phase 03 — Independent prayer calculation engine

## Revised scope (owner approval, December 1, 2026)

SalahAxis is an independent calculation product, not an emulator of AlAdhan's changing server behavior. The owner explicitly removed live API matching from Phase 03 acceptance. Previous audit evidence and all compatibility experiments remain in Git history, including commit dd2cc17827b7f2aaeeed9f450b6589622783492d and workflow 46493924955. That repeat test captured 39 changed upstream fields with identical input and code. The obsolete compatibility projections, time-dependent sampling, rebased reference timestamps and live comparison gate have been removed from active source and CI. No mismatches have been relabeled as exact.

## Native calculation contract

- 23 named numerical presets and custom method 99, all 11 timing fields, two Asr shadow factors, three night-fraction adjustments, three Shafaq settings, nine independent offsets, explicit Ramadan flag and rounding options.
- UTC millisecond instants and longitude-based solar dates; IANA civil-date mapping belongs to Phase 04. No automatic geographical method selection or guessed Ramadan status.
- Fajr and Isha use solar depression angles or selected interval policies. Standard Asr uses shadow factor one, Hanafi factor two, both added to the noon shadow. Dhuhr uses solar transit, except the seasonal five-minute margin. These are configurable calculation conventions, not universal observed prayer times.
- Standard midnight uses actual following sunrise; Jafari midnight and both night thirds use actual following Fajr. Tuning does not cascade into other fields. Fixed Isha intervals begin at untuned Maghrib. Umm al-Qura uses 90/120 minutes depending on the explicit Ramadan flag.
- Missing horizon crossings remain unavailable. Nonseasonal angular twilight can still occur during polar winter. High-latitude fractions require available bounding events. The optional method-15 reference-latitude estimator returns a separate estimated schedule, never a false local sunrise.
- The seasonal method uses the previously researched empirical coefficients, Gregorian solstice interpolation and high-latitude caps. It is a SalahAxis numerical interpretation, not a claim of equivalence to a committee timetable. Regional presets and estimates require authoritative review before public religious timetable claims.

## Research and independent verification

- Solar equations: https://aa.usno.navy.mil/faq/sun_approx
- Astronomical event definitions: https://aa.usno.navy.mil/faq/RST_defs
- Independent test model: https://gml.noaa.gov/grad/solcalc/calcdetails.html (Meeus-based solar coordinates and iterative event calculation, independently implemented in the test script).
- Prayer conventions: https://praytimes.org/docs/calculation and https://praytimes.org/docs/methods
- Seasonal and polar policy context: https://www.moonsighting.com/how-we.html
- Preset registry was historically researched at https://api.aladhan.com/v1/methods; no runtime use or live tests.
- Empirical coefficients were historically cross-checked against published mathematical implementations, not copied source code. Their religious applicability is not established by a structural test.

## Engineering acceptance gates

1. All 24 configurations and 11 fields; 3,840 global schedule cases and 42,240 field-level structural assertions.
2. Independent offline Meeus/NOAA calculation: eight locations, five dates, three angle presets, two schools, 240 schedules and 1,680 timing comparisons. Maximum allowed raw time deviation: 30 seconds, the existing Phase 03 numerical benchmark threshold. Exact deterministic repeatability required. No per-location offsets or live data calls.
3. Seasonal interval checks over leap and normal years, northern and southern hemispheres, and all three Shafaq choices; explicit polar availability and separately labeled estimate tests.
4. Actual adjacent-day night boundaries, high-latitude adjustment mathematics, input validation, Ramadan, tuning and rounding regressions.
5. Strict TypeScript, formatting, lint, unit tests, production build, browser tests, security and dependency license inventory; existing GitHub and Vercel verification.

Prior local research measured 960 comparisons against Swiss Ephemeris/Moshier, maximum 2.004 seconds, and Phase 02 solar tests. Those are historical evidence, not results of the new committed offline test. The new CI artifact reports its own actual measured results. Scientific agreement is limited to the tested settings and model assumptions.

## Release boundary

Engineering acceptance of Phase 03 does not certify every regional authority's religious timetable or all worldwide atmospheric conditions. Public services remain disabled until the geography/timezone, Hijri context, API contract, authoritative review and final release checks are satisfied. No raw third-party reference data is redistributed. No production dependency or database is added.
