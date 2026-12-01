# Phase 04 — Geography, timezone and civil-date engine

Base commit: `c591441589e330b332b80c8033f3507218325621`.
Engine version: `0.4.0`. The health endpoint reports Phase 04 only when its fixed
geographic and civil-rule runtime probe passes. Public calculation services remain
unavailable. The original roadmap was not available; the implementation follows
the Phase 03 handover and subsequent owner-approved open-data and hosting scope.

## Contract

- `CivilTimeZone` validates a named IANA zone using the runtime ICU/tzdb, with
  explicit Gregorian calendar, Latin digits and 00–23 hour cycle. UTC instants
  remain integer milliseconds. Wall times retain the civil date, time,
  millisecond and offset in seconds (historical offsets may include seconds).
- `civilDay` returns half-open UTC intervals and their actual elapsed duration.
  Skipped dates have an explicit unavailable result. `resolveWallTime` returns
  unique, ambiguous or nonexistent local times; it never silently chooses a fold.
  Requested civil days are limited to 1801–2099, leaving margins for adjacent
  calculations. UTC/local conversion validates the 1800–2100 Gregorian range.
- Offset segments are located with hourly probes and millisecond bisection.
  This assumes no two changes inside one probe hour; verify that assumption
  against the target release tzdb before global acceptance. Different ICU/tzdb
  releases can yield different historical or future civil-time results. Record
  Node, ICU and tzdb versions in evidence; future offsets can change by law.
- `resolveLocation` validates coordinates. An explicit timezone is labeled
  caller-supplied, not independently geographically verified. An optional
  offline boundary index resolves coordinates; absent, unmatched or ambiguous
  data does not trigger a guessed timezone or remote request.
- `buildBoundaryIndex` checks a pinned SHA-256 digest before parsing 2D RFC 7946
  GeoJSON Polygon/MultiPolygon features with `properties.tzid`. It uses a grid
  index, exterior/interior rings, deterministic candidate ordering, and handles
  both representations of a pre-cut antimeridian. Shared boundaries and overlaps
  return every matching candidate. Exact poles require explicit selection.
  Structural checks do not replace topology review; input must be valid and
  antimeridian-cut. The loader is for trusted build-time data, not public input.
  Real dataset package size, memory, topology, border accuracy and licensing
  have not been validated. A present-day boundary file cannot establish
  historical geographic jurisdiction. Use explicit zones for historical cases.
- `calculateCivilPrayerDay` selects the native longitude-based solar date by the
  unique upper transit falling inside the requested IANA civil date. A civil
  date with zero or multiple transits returns unavailable, not a guessed
  schedule. It preserves all eleven raw and rounded UTC event values, bases,
  prayer options and unavailable reasons; each calculated event gains a
  timezone-local wall representation. Night thirds and midnight may appear on
  adjacent local dates. UTC rounding is not silently changed to wall rounding.
  Native solar-day anchoring is an explicit engineering policy, not a claim
  that every regional authority assigns events to dates in the same way.
- No automatic calculation method, Ramadan status, city, address or country
  is guessed. No new dependencies, public endpoint, database or live API call.

## Geographic dataset approval (required before automatic lookup release)

The IANA tzdb defines timekeeping rules; it does not provide global geographic
polygons. Proposed source: Timezone Boundary Builder / OpenStreetMap, whose
output data is ODbL-licensed. Review attribution and share-alike obligations,
select and approve a version and variant, record its source URL and SHA-256,
and test complete geographic coverage, ocean policy, border cases, antimeridian,
topology and deployment resource limits. The candidate includes the original
lookup code, not that dataset. City/address geocoding requires a separately
approved dataset and a defined ambiguity policy. Do not claim release readiness
until both the owner-approved scope and applicable Phase 0 blockers are resolved.

Sources:

- https://data.iana.org/time-zones/tzdb-2026e/tz-link.html
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/formatToParts
- https://www.rfc-editor.org/rfc/rfc7946.html
- https://github.com/evansiroky/timezone-boundary-builder

## Reproduce local engineering checks

The standalone test script imports the compiled actual engine, not mock prayer
results. Python zoneinfo is an independent runtime implementation of the same
IANA database, not a separate geographic or religious authority. The synthetic
polygons exercise the spatial algorithm, not real-world timezone accuracy.

```sh
pnpm exec tsc --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --skipLibCheck --target es2022 --module commonjs --rootDir src --outDir /tmp/salahaxis-phase4 src/engines/geography/index.ts
python3 tests/accuracy/phase04-reference.py /tmp/phase04-reference.json
node tests/accuracy/phase04-geography.mjs /tmp/salahaxis-phase4 /tmp/phase04-reference.json /tmp/phase04-evidence.json
node tests/accuracy/phase04-boundary.mjs /tmp/salahaxis-phase4 /tmp/phase04-boundary-evidence.json
```

Observed local candidate evidence (Node 22.16.0, TypeScript 5.8.3, ICU 77.1,
Node and system tzdb 2025b): strict engine-subtree compilation passed; 16 civil
day cases, 120 integrated schedules, 2,640 raw/rounded event checks (136 unavailable
entries preserved), 640 independent runtime timezone comparisons, 14,379
assertions; 5,451 additional boundary assertions including 5,429 synthetic grid
points. No real-world boundary dataset has been tested. Existing native source
files used for the tests were verified against their Git blob SHA identifiers.

## Release gate

Before main/production: apply candidate to the verified base; run Prettier on
added files and the complete existing `pnpm check`, native accuracy workflow,
security audit and dependency/license checks using Node 24 and pinned pnpm;
review the target tzdb and approved dataset; confirm the owner-approved scope.
The full Next.js build, Vitest suite, browser suite, formatter, audit and Vercel
verification for this candidate were not executed locally. Do not change the
public health phase or enable calculations until all mandatory gates pass.

## Option 2 follow-up

See [Phase 04 data pipeline](phase-04-data.md) for the selected open-data
processing candidate, pinned upstream release, and remaining release gates.

## Owner-approved hosting scope and acceptance follow-up

The owner selected GitHub main and the existing Vercel project as the only
production deployment path. Cloudflare Workers is neither configured nor
required. The previous successful main quality workflow was 46573896521;
Vercel reported success for d63cddd. The data-only prerelease is published and
checksum-verified. Phase 04 remains an internal engineering foundation, not
public automatic geocoding or a religious timetable service.

Expanded geographic acceptance compares every packed polygon against its
source geometry, then checks deterministic worldwide grid, city and boundary
samples using an independently implemented winding-number reference. Source
city/zone disagreements are reported rather than silently resolved. An upstream
source is not independent evidence of legal geographic boundary accuracy.
The runtime tzdb version and its known version differences must remain explicit.

The Vercel build now stages the immutable licensed data archives using exact
SHA-256 and manifest roots; every decompressed shard is verified before being
included in the existing health route trace. This is a fixed engineering probe,
not an arbitrary public geocoding or religious calculation API. Runtime rules
and a known 2026f change (Cuba) are reported explicitly. The public Phase 03
marker is retained until the release gates are passed. The build audit records
traced file sizes and flagged server dependencies; public asset inspection is
not an exhaustive license audit of minified bundled JS.

### Pinned civil-rule correction (candidate)

IANA 2026f changes Cuba's 2026–2027 offsets and historical Brazilian rules.
Node 24.22.3 reports tzdb 2026e, so runtime version identity is not enough to
claim current civil-rule correctness. The candidate compiles official IANA
2026f source archives with published SHA-512 checksums using the official zic
compiler at build time, extracts exact bounded TZif transitions (1800–2100),
and verifies them against independent Python zoneinfo reading untruncated
files. The original TypeScript engine gains an explicitly supplied immutable
rule provider, avoiding hourly-probe assumptions for this data source. The
runtime fallback remains for research compatibility; the new rule root must
be reviewed and pinned before production. No hardcoded offset corrections,
additional hosting platform or runtime dependency is introduced.

## Release acceptance evidence

The validated IANA rule table is pinned in phase-04-rule-release.json. Run
46577374519 generated 598 identifiers, 343 distinct transition tables and
36,303 stored offset changes, and passed 2,351,820 Python reference comparisons
and 128,272 TypeScript rule checks. The production build trace contained
65,760,554 bytes and 1,479 geographic/rule files; no flagged LGPL/MPL path or
named native public asset was identified in that trace. This is a bounded
engineering review, not a legal opinion about every minified dependency.

The production engine uses the reviewed IANA table for its internal civil-time
probe, independent of the installed ICU timezone version. The city/boundary
cross-check returns an explicit unavailable result on conflicts (including the
Mongolian disagreement observed during sampling). Independent geometry checks
passed all 1,043 sampled points; all 1,217 polygons and 7,757,906 original
coordinate positions were preserved. No claim of perfect upstream geographic
coverage is made. The known coverage limits and religious authority requirements
remain in force for future public calculation services.
