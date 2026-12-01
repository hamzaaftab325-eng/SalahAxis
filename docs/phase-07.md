# Phase 07 — REST API and compatibility candidate

Part 7.01, initial daily operations. Baseline: Phase 06 release 78ecd2b.
This is a validation-branch candidate, not production authorization.

Documentation research: https://aladhan.com/prayer-times-api (2026-12-01).
The documented coordinate/city daily routes and date format informed route
names; no live calculation API was called. Native response contract is
intentional and provisional pending Parts 7.02–7.05 and owner approval.

- GET /v1/timings/{date}: latitude, longitude, explicit method; optional
  timezonestring, school, latitudeAdjustmentMethod, midnightMode, ramadan.
- GET /v1/timingsByCity/{date}: city, ISO alpha-2 country, explicit method;
  optional cityId and the same prayer settings except timezonestring.
- Both accept DD-MM-YYYY or YYYY-MM-DD, years 1801–2099.
- School defaults to 0, high latitude to 3, midnight to preset policy.
  Method 4 requires explicit ramadan. Method 99 is not enabled yet.
- Native event objects preserve UTC, local civil date/offset, and
  unavailable reasons; metadata carries pinned rules and provenance.
  No religious-authority confirmation is claimed.
- Duplicate/unknown query parameters are rejected. Ambiguous city results
  require a city ID, rather than silently selecting the largest city.
  No address geocoding, automatic nearest method or external runtime calls.
- Errors: invalid input 400; city not found 404; ambiguous city 409;
  unresolved calculation 422; unavailable data/internal failure 503.
  No caching until cache-key and resource gates are implemented.

Remaining 7.01: next prayer, monthly/annual Gregorian and Hijri schedules,
address geocoding dependency review, complete prayer options and date
metadata. Parts 7.02–7.05 remain open. Religious content and authority
gates from Phase 06 remain in force. Do not expose these routes in
production until acceptance, resource limits and owner release approval.

Validation: candidate CI required; no pass or deployment claimed here.

## Gregorian periods and next prayer

Candidate additions: coordinate and city Gregorian monthly/annual periods
at /v1/calendar/{year}[/{month}] and /v1/calendarByCity/{year}[/{month}],
and /v1/nextPrayer/{date} for coordinates. Route inventory is based on
the documented reference routes, not live reference requests.

The next-prayer native contract requires an explicit canonical UTC
instant in the at query field. It must belong to the requested local
date. The algorithm selects the strictly later obligatory prayer from
the previous, current and next civil dates, preserving the UTC instant
and local wall time. It fails closed for incomplete or tied events.
No implicit current-time or reference-specific next-prayer semantics
are claimed. Gregorian calendars resolve location once, cover at most
366 days, retain unavailable day reasons and have a 10-second calculation
loop budget and 3 MiB JSON budget. These are candidate limits, not
measured Vercel performance guarantees. Multi-day method 4 is blocked
pending the Ramadan evening policy. Hijri schedules, address operations,
date-range calendars, full settings and compatibility remain pending.
