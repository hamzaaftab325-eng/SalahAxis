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

## Part 7.01 follow-up candidate

- Corrected Gregorian/next-prayer candidate a19ff13 passed workflow 46638277146. This new revision requires independent validation.
- Next prayer now accepts optional at (server UTC time when omitted),
  optional date (resolved from the pinned local timezone), and coordinates
  or city. Explicit dated requests must still match the resolved local date.
- Gregorian and Hijri monthly/annual calendars use the same civil prayer
  engine. Hijri calendarMethod selects UAQ (default) or MATHEMATICAL.
  adjustment is -2 to 2. HJCoSA and DIYANET remain unavailable.
- Method 4 daily or period requests can select ramadanPolicy=civil-day
  (the civil day's Hijri label) or sunset-next-day (the following civil
  day's Hijri label for the evening), with a named calculated calendar
  method and adjustment. Per-day options are included in results.
  Explicit daily ramadan overrides remain available. Periods reject an
  unreviewed global Boolean. Neither convention is authority-confirmed.
  Qualified review is still mandatory before any certified claim.
- Address operations explicitly return 501 for valid address queries
  until a licensed approved geocoder is selected. No false city fallback,
  runtime provider, or invented coordinate. Full address calculation
  remains an external dependency and cannot be marked complete.
- Production stays at Phase 06 until all Phase 07 gates and authorization.
  Compatibility, additional prayer options and resource controls belong
  to later parts. No new dependency or host introduced.

## Part 7.01 post-validation audit (2026-12-01)

Workflow 46639390501 passed all three jobs at a06144c. The Vitest summary
reported 15 files and 76 tests passed. Green CI does not imply missing
features are implemented. The follow-up candidate exposes the native
shafaq, rounding, imsakMinutes, nine-offset tune order and custom method 99
with explicit Fajr angle and Isha/Maghrib angle or interval. It adds annual
Hijri city coverage, the missing dated nextPrayerByAddress gate, and checks
all ten calculation route file traces for pinned data and a 200 MiB budget.
Invalid Gregorian dates are checked before opening datasets. All new changes
require fresh validation.

Address review: the documented reference includes nextPrayerByAddress.
The OSMF public Nominatim policy
(https://operations.osmfoundation.org/policies/nominatim/) restricts heavy
use and generic geocoding service integration. Do not adopt it as a free
unrestricted API backend. OpenAddresses (https://openaddresses.io/attribution/)
is a possible offline source, but per-source licenses, coverage, index
size, provenance and deployment constraints require a separate review.
A hosted geocoder would need owner approval, a suitable usage agreement,
secret configuration, privacy review and bounded calls. No provider is
enabled by this audit. Full street address lookup remains blocked, rather
than treating 501 as successful coverage. Exact compatibility remains a
later part; no calculation requests to AlAdhan are used.

## Owner-approved hybrid address resolution candidate

Approval on 2026-12-01: no shared SalahAxis provider key, no mandatory external
geocoding for coordinate/city operations, optional developer-owned credentials,
progressive licensed offline datasets, future self-hosting only with separate
approval. Candidate implements the first Geoapify adapter and an offline
lookup interface. No real offline street-address dataset is installed, and
HERE/Google adapters are not yet implemented.

POST /v1/geocode accepts a bounded JSON object with address only and returns
candidate coordinates and provenance. GET address-based daily, next-prayer,
Gregorian and Hijri operations accept address and ordinary prayer parameters.
Supply X-Geocoding-Provider: geoapify and X-Geocoding-Key in headers from the
integrator's backend, never in a browser bundle or URL. The provider itself
requires apiKey in its outbound query; do not log the outbound URL, errors,
headers or raw body. No caching, shared key, redirects or retries. Addresses
in GET URLs may be recorded by hosting/access logs; prefer POST geocode then
reuse coordinates. Use HTTPS. Provider quotas belong to the key owner.

Return 428 for missing credentials, 403 for rejected credentials, 429 for
quota exhaustion, 404 for no matches, 409 with candidates for ambiguous or
imprecise addresses, 502 for invalid/upstream failures, and 504 for timeout.
Bounded response reads, fixed HTTPS host and five-second timeout. Automatic
selection requires one full match with confidence >= 0.9 and precision
building/street/amenity; this conservative threshold is a candidate engineering
policy, not validated worldwide. Preserve source attribution and precision.
Street centroids are not exact building coordinates. Developers can select a
candidate and use coordinate APIs. All calculations and timezone resolution
remain native; no shared fallback or provider requests for coordinate/city.

Research: https://apidocs.geoapify.com/docs/geocoding/ documents JSON results,
rank confidence and match type. https://www.geoapify.com/geocoding-api/
requires data-source attribution and a Geoapify follow link for applicable
plans; integrators must retain them. https://openaddresses.io/attribution/
lists source-specific reuse requirements; research only, no source acquisition
or redistribution here. Offline release requires a pinned source/rights
manifest, size and coverage audit, explicit precision, reproducible indexing,
independent reference samples and build trace validation.

Fixtures are synthetic and tests do not contact the provider. Actual provider
schema, coverage, attribution compliance, privacy and key restrictions require
a live test with authorized credentials. No new paid infrastructure or
production push. Earlier 501 gate is superseded by optional address resolution.

## Additional provider adapters and activation gates

Run 46648002169 passed all jobs at f73897b (87 Vitest cases, 16 files).
This candidate adds HERE v7 and Google Geocoding v3 response adapters,
shared bounded HTTPS transport, provider-specific attribution and synthetic
tests. Google confidence is null, not a fabricated score; HERE queryScore
is preserved as provider-specific. Both optional providers return candidates
for explicit selection, never automatic address calculation. Geoapify
automatic selection now also requires exactly one returned candidate.
No shared keys, caching, retries or redirects.

HERE and Google live calls fail closed unless their provider is listed
in SALAHAXIS_APPROVED_GEOCODERS on the server after documented contract,
privacy and attribution review. This candidate does not set that variable.
Google restricts storage, redistribution and derived uses; do not assume
BYOK permits a public geocoding proxy or geographic polygon processing.
HERE terms also require provider-specific data-use and supplier notices.
Sources: https://docs.here.com/geocoding-and-search/docs/geocode,
https://docs.here.com/geocoding-and-search/docs/code-geocode-scoring,
https://legal.here.com/us-en/terms/here-platform-terms,
https://developers.google.com/maps/documentation/geocoding/guides-v3/requests-geocoding,
https://developers.google.com/maps/documentation/geocoding/policies,
https://cloud.google.com/maps-platform/terms. Geoapify public API use
also requires applicable contract and attribution review before release.

Live smoke procedure: run the candidate locally on port 3000 with staged
data; securely inject SA_GEOCODE_TEST_KEY and SA_GEOCODE_TEST_PROVIDER into
the shell environment without echoing or committing keys. For HERE/Google,
only after rights approval set the server activation variable. Execute
node scripts/geocoding/live-smoke.mjs. The script calls only loopback, asks
for a public landmark and prints provider, HTTP status and pass/fail only.
It is a schema/transport smoke check, not independent geographic accuracy
or proof of permitted redistribution. No live tests run in ordinary CI.
No live credentials provided; real-world coverage remains unverified.

Offline source research remains separate: OpenAddresses source manifests
must be reviewed individually; do not combine restricted commercial
provider results into an offline index. Begin with a licensed regional
source, establish a checksum and attribution manifest and geographic
coverage, test exact address matching, ambiguous variants and bounded
shard sizes, then independently validate before enabling in runtime.
No worldwide dataset or new hosting resources approved or acquired.

## Part 7.01 engineering handover and Part 7.02 candidate

Workflow 46650022845 at 757e093 passed all three jobs, 17 Vitest files
and 96 tests. Part 7.01 engineering implementation and synthetic
validation are complete under the hybrid architecture. Live provider
credentials, provider-contract approval and full offline street coverage
are not certified; they remain release gates or future expansion.
Proceed with unrelated Part 7.02 without changing those gates.

Part 7.02 adds native date conversions (gToH/hToG), monthly conversion
calendars (month/year), methods and Islamic calendar methods, current
Hijri month/year, next calculated Hijri holiday and day/month holiday
lookup, numeric Qibla and original static SVG compass with optional
64–1024 pixel size, and all/single/comma-selected names routes. Current
calendar utilities use the UTC civil date, with explicit asOf override.
Next holiday is strictly after that date; event inventory is the existing
Phase 05 calculated convention, not a confirmed local announcement.
Names remain explicitly unavailable (503) until an approved dataset is
available; invalid selections return 400. No content candidate is shipped.
Compass SVG is native output, not PNG parity or device heading.
Reference research: Phase 00 dossier, master plan page 11,
https://aladhan.com/islamic-calendar-api and https://aladhan.com/qibla-api.
This is not a full reference schema/variant audit; Part 7.03 must record
and approve differences. No runtime reference calculation calls.
New candidate requires CI validation; production remains unchanged.

## Consolidated Parts 7.02–7.05 engineering candidate

Baseline 3685469 passed workflow 46651653994 (96 unit tests, 28 browser/API
tests, three jobs). Documentation-only audit of the reference prayer and
calendar lists identified Gregorian range paths and four calendar utilities.
Implement inclusive Gregorian date ranges (maximum 366 days), specialDays,
islamicMonths, islamicHolidaysByHijriYear, and islamicYearFromGregorianForRamadan.
Ambiguous Gregorian years with zero or multiple Ramadan starts return 409.
Sources: https://aladhan.com/prayer-times-api and https://aladhan.com/islamic-calendar-api.

7.03: Native response remains default. For daily and period prayer routes,
format=compat projects string timings, full native timingDetails, and a
versioned code/status/data envelope. iso8601=true selects ISO local timestamps
with UTC fallback for historical second-resolution offsets. Unavailable events
are null; never invented. Not exact reference parity. Documented differences
include explicit method, alpha-2 country, UAQ default, UTC utility dates,
native SVG, developer headers, gated names and unavailable calendar methods.

7.04: Every v1 handler has noncredentialed public CORS or server-only address
policy, request limits, admission controls and version headers. Per-module
instance-local 16 concurrent requests and 600 weighted units/minute, not
a distributed quota. Five-second body and provider timeouts, ten-second
calendar loop budget, 30-second route configuration, 366 rows, 3 MiB payload.
Bounded process-local cache for successful deterministic daily coordinate/city,
methods, conversions and numeric Qibla: 64 entries, 2 MiB, 128 KiB per entry,
60 seconds. Keys include all query values, path, engine versions and pinned
data roots. No credential/address/current-time/error/annual cache.
External Cache-Control remains no-store. Distributed abuse mitigation and
Vercel runtime measurements remain release gates.

7.05: docs/openapi.json and docs/phase-07-endpoints.json document native
operations; structural audit verifies route files, unique IDs, path parameters
and common wrappers. New unit and browser tests cover policies and utilities.
Local production benchmark measures first/repeated daily and annual requests,
payload sizes and process RSS. Not a Vercel cold-start benchmark or total worker
peak. No CI or live pass claimed until evidence exists. OpenAPI response schemas
are preliminary and require full field-level and reference-contract acceptance.
Existing provider, content, authority and data rights gates remain.
No production promotion or new infrastructure. Phase 08 and later remain separate.

## Limited production engineering release preparation

Owner authorized promotion to main and the existing Vercel deployment on
2026-12-01. Validated baseline 572b121, workflow 46653816506: 101 unit
tests, 32 browser/API tests, 35 route files, 44 documented operations.
Local daily first/repeat 198.47/10.23 ms, annual Gregorian 528.40 ms
(1321209 bytes), annual Hijri 543.98 ms (1277945 bytes). These are
local production-build measurements, not live capacity guarantees.

Prepare limited native engineering release only. Phase 07 health and
homepage identify the native API candidate, not religious certification
or exact AlAdhan parity. Unapproved names/audio and unsupported calendar
methods remain unavailable. All external geocoders are explicitly blocked
in Vercel production, including Geoapify, even with supplied credentials
or approval environment variables. No live provider calls in production
until a separate tested release after documented acceptance. Local
synthetic and authorized smoke testing remain possible. No shared key.
Distributed protection and live runtime verification remain outstanding;
do not advertise production SLA or high-traffic readiness. Validate the
exact prepared revision before promotion. No deployment claimed here.

## Production build environment regression

Vercel build of 472130f failed after data staging, lint and typecheck:
92 unit tests passed and 10 geocoding tests failed because the synthetic
non-production provider tests inherited VERCEL_ENV=production. The
production restriction itself worked. Correct test setup to stub preview
only within synthetic tests and restore the original environment, preserve
the explicit production-gate test for all three providers, and run the
full unit suite again under VERCEL_ENV=production in both GitHub workflows.
No runtime code or production geocoding restrictions are changed. This
fix requires exact candidate validation before production promotion.

## Public shared-link usability correction

Production user screenshots show public prayer and Qibla links rejected
because the referring application appended utm_source=chatgpt.com.
Normalize only the explicitly listed six UTM parameters at the common
public GET boundary and in cache keys. Enforce the original raw URL size
limit before normalization. Preserve duplicate/unknown calculation
parameter rejection and leave private address/geocode operations unchanged.
Regression tests cover public utility and prayer routes, response equality,
and invalid inputs. No calculation formula or religious/provider release
gate changes. Validate the exact revision before promotion.

## Consolidated backend closure candidate

See backend-acceptance.md for all 41 original parts and approved changes.
Correct Gregorian conversion parsing to honor the calendar dataset range
rather than the narrower prayer date window. Expand native response schemas
and execute all 44 documented operations with negative controls, including
explicit production dependency gates. Pin CI runners and retry browser
installation without skipping tests. Replace obsolete Phase 06 live check
with read-only Phase 07 matrix. No frontend preview or new infrastructure
included. All new evidence is pending actual CI and live verification.

## Backend closure contract verification

The final candidate verifies the response schemas against actual local Next.js
responses, including native errors, gated cases, compatibility projections
and both UAQ date endpoints. The same script can run read-only against the
released Vercel deployment after promotion. Added local warm p95 sampling
and explicit weighted-admission/cache/credential isolation tests. Remaining
distributed traffic, external provider and content approvals are not waived.
