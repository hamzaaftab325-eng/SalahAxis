# Phase 02 — Solar astronomy engine

## Implementation and numerical validation

Original framework-independent TypeScript implementation using published solar coordinate equations. No added package, PHP, database, or hosted calculation service. Version 1.0.0-candidate.2. Date input range 1800–2100, UTC milliseconds; east-positive longitude. Julian dates, apparent solar coordinates, equation of time, distance, geometric altitude, hour angle, upper transit and oriented altitude crossings. Sunrise/set use a conventional fixed geometric altitude of -0.833 degrees. Civil twilight uses -6 degrees. Gregorian civil dates are validated but the solar-day window is longitude-based, not an IANA timezone day.

The crossing solver samples and refines local extrema, including extrema near the search window boundaries, then bisects oriented brackets. Tangencies do not count as crossings. No fabricated event when a crossing is absent. Exact poles use a conventional longitude-based meridian transit; a distinct physical noon may not exist. Model accuracy, finite sampling, actual weather, elevation, topography and near-tangent sensitivity must be disclosed. Religious high-latitude fallback policies and civil date mapping belong to Phases 03 and 04.

## References

- USNO equations: https://aa.usno.navy.mil/faq/sun_approx
- NOAA calculation details: https://gmd-prod.cmdl.noaa.gov/grad/solcalc/calcdetails.html
- FAA AIP table ENR 6.2-2: https://www.faa.gov/air_traffic/publications/atpubs/aip_html/part2_enr_section_6.2.html — New Orleans, May 29 2007, coordinates 30 N, 90.1 W, Central Daylight Time. Five solar event values reproduced to the published minute.
- Independent local comparison: Swiss Ephemeris 2.10.03 / Moshier, research-only, not a project dependency. Local benchmark outputs and generator are withheld from the public repository pending redistribution clearance. The aggregate error report is retained here. No ephemeris source, binary or raw generated table is included.

## Local checks executed before push

- Strict standalone TypeScript compilation: passed.
- 128 location/date reference cases, 640 field comparisons: passed at 60-second event / 1.5-arcminute angular thresholds. 376 matched event times; eight unavailable events matched.
- Maximum absolute deviations: sunrise 5.399 s, transit 1.678 s, sunset 5.463 s, declination 0.288 arcmin, right ascension 0.659 arcmin. These are measured sample results, not global guarantees.
- 1350 structural grid cases: passed; 1213 unavailable event results explicitly reported.
- 144 near-grazing tests (12 locations, two boundary windows, both directions, three threshold conditions): passed on revised solver.
- Five independent FAA/USNO published times: match at minute resolution. USNO live data fetch still unavailable in local browsing; do not infer wider USNO parity.
- Public CI tests use the official published sample and independent structural/edge invariants, not redistributed Swiss Ephemeris output.

## Gates

Full repository CI, Vercel verification and final review of the tested commit remain required. AlAdhan exact prayer minute parity is Phase 03, not established by this astronomical benchmark. No production prayer or Hijri endpoint is enabled. Phase 01 license evidence: https://github.com/hamzaaftab325-eng/SalahAxis/actions/runs/46472056290 — 450 entries, no missing declarations; third-party redistribution obligations retained for final release.
