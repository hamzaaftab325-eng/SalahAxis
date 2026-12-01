# Phase 00–07 consolidated engineering acceptance register

Baseline: original master plan v1.0 (2026-11-30), Phase 00 Research and Scope
Baseline v0.1, deployed d1a86c3, and the owner decisions recorded in AGENTS.md.
This register reconciles scope; it does not certify a test that has not run.
The existing frontend preview commit 2b93405 is retained in Git history but
its tree is excluded from this backend-only candidate, per owner deferral.

| Part | Revised engineering scope                   | Evidence / disposition                                                    |
| ---- | ------------------------------------------- | ------------------------------------------------------------------------- |
| 0.01 | Functional page families                    | Research dossier; detailed responsive controls at 08–09                   |
| 0.02 | Native API operation inventory              | phase-07-endpoints.json and openapi.json; schema audit required           |
| 0.03 | Published mathematics and presets           | phase-02.md, phase-03.md                                                  |
| 0.04 | Data/source/license risk register           | phase-04-licensing.md, phase-05-sources.md, phase-06-sources.md           |
| 0.05 | Independent reproducible fixtures           | tests/accuracy and pinned release manifests; no live reference equality   |
| 0.06 | Scope and risk decisions                    | AGENTS.md and this register; unresolved gates below                       |
| 1.01 | Pinned toolchain                            | package.json, lockfile, .node-version                                     |
| 1.02 | One strict TypeScript repo                  | architecture.md, quality CI                                               |
| 1.03 | Domain/engine/API separation                | src/domain, src/engines, src/server                                       |
| 1.04 | Docs, rules, CI, license inventory          | AGENTS.md, quality.yml                                                    |
| 1.05 | Local and production environment tests      | candidate and main workflows; latest main CI infrastructure failure       |
| 2.01 | Formula conventions                         | phase-02.md                                                               |
| 2.02 | Solar coordinates                           | astronomy engine and unit tests                                           |
| 2.03 | Transit and events                          | astronomy engine, native-accuracy.mjs                                     |
| 2.04 | UTC/polar/invalid events                    | astronomy and prayer tests                                                |
| 2.05 | Independent comparisons                     | phase-02.md and native-accuracy.mjs                                       |
| 3.01 | Eleven timing fields                        | prayer engine, API acceptance                                             |
| 3.02 | Named and custom settings                   | explicit method required; no automatic regional guess                     |
| 3.03 | School, twilight, high latitude and Ramadan | native policies, synthetic and independent checks                         |
| 3.04 | Tune, rounding, rollover                    | native policy tests and API projection                                    |
| 3.05 | Offline independent comparison              | native-accuracy.mjs; original live equality superseded                    |
| 4.01 | Pinned geography data and rights            | GeoNames cities500, ODbL boundary release                                 |
| 4.02 | Bounded city index                          | exact normalized primary/ASCII search, explicit ambiguity                 |
| 4.03 | Coordinate-to-zone                          | boundary regression; no nearest-zone guess                                |
| 4.04 | Pinned civil offsets                        | IANA 2026f, Python and TypeScript comparisons                             |
| 4.05 | Hybrid address adapters                     | synthetic only; all external providers production gated                   |
| 5.01 | Mathematical Hijri                          | phase05-mathematical.mjs                                                  |
| 5.02 | UAQ pinned data                             | HJCoSA and Diyanet explicitly deferred                                    |
| 5.03 | Conversion and adjustments                  | phase05-calendar.mjs; Gregorian utility range correction candidate        |
| 5.04 | Calendar/holiday/Ramadan                    | native schedule engine, period APIs                                       |
| 5.05 | Calculated vs confirmed                     | canonical notice and explicit authority status                            |
| 6.01 | Initial true-north bearing                  | phase06-qibla.mjs                                                         |
| 6.02 | Undefined geometry and north reference      | unit tests; physical sensor UX at 09                                      |
| 6.03 | Native utility endpoints                    | static SVG; no claim of PNG parity                                        |
| 6.04 | Names engine                                | 99-record research candidate, public content blocked                      |
| 6.05 | Audio source research                       | technical evidence only; no distribution approval                         |
| 7.01 | Coordinate/city daily, next and periods     | 44-operation acceptance matrix; address gate                              |
| 7.02 | Date, method, holiday and Qibla routes      | acceptance matrix; names gate                                             |
| 7.03 | Native response contract                    | field schemas expanded; full schema validation pending                    |
| 7.04 | Bounded local policies                      | CORS, input, cache, timeout, admission tests; distributed protection open |
| 7.05 | Reproducible API tests and benchmark        | acceptance matrix plus local benchmark; live evidence required            |

## Accepted changes and remaining gates

The Phase 03 change replaces exact live AlAdhan equality with deterministic
native calculations and independent benchmarks. Explicit method selection is
implemented; automatic regional selection is not claimed. Original reference
website UI interaction research belongs to frontend acceptance. This register
does not unilaterally waive any original feature or third-party obligation.

The owner approved Phase 04 single-host deployment, Phase 05 two-method
scope, Phase 06 engineering-only content scope and Phase 07 hybrid address
architecture/limited production release. Real-time Qibla is deferred to
frontend. Full multilingual aliases, village and street coverage, external
provider rights/live tests, names/translation and audio rights and religious
authority review remain explicit non-shipped or outstanding features.
No false dates, names, coordinates or authority claims.

Local admission and cache limits are implemented, not distributed limits.
The original Appendix A p95 performance, branch coverage, full endpoint
schema/edge coverage and final deployment capacity targets are not certified.
Final large-scale QA and operational review belong to Phases 11–12, but
unresolved backend defects remain blocking. No new paid service is authorized.

## Evidence procedure

Run the candidate workflow on the exact commit. It must pass all existing
numerical, data, lint, type, build, security, browser and contract gates plus
the new all-operation smoke/negative matrix. The matrix uses actual Next
production responses, not mocks; a gated expected response is reported as
gated rather than functional success. The read-only live workflow checks
the existing deployed revision separately. After explicit owner promotion
authorization, run the revised live check against the new deployed commit
including both UAQ range endpoints. No automated promotion.

No 100% claim is made by this register until the remaining in-scope gates
are actually satisfied. The scoring unit is each numbered part (41 total),
with deferred requirements separately disclosed rather than silently passed.

## Final engineering acceptance hardening

Baseline 8cec86b passed all three candidate jobs (46672433982). Earlier
live workflow 46672237708 verified 44 cases: 33 operational and 11 gated.
This revision adds executable response-schema validation for every matrix
case and negative response, plus compatibility responses and UAQ boundaries.
The evaluator deliberately supports only the response vocabulary used in our
contract; it is not a general OpenAPI validator. Gated success schemas are
not certified by unavailable responses. Added weighted admission, LRU and
credential isolation regression tests, and 20-sample local warm p95 evidence.
No formula, source snapshot or frontend changes. No distributed protection,
production SLA or religious authority claim. All new checks require actual CI.

## Verified production release — 2026-12-01

Deployed a3437d6: candidate workflow 46673707652 and main workflow
46674491017 passed all applicable jobs. 107 unit tests passed in both
normal and Vercel production environments; 34 browser/API tests passed.
No known dependency vulnerabilities reported. 450 locked package license
declarations were inventoried; 27 flagged entries retain the documented
redistribution conditions. Vercel commit status is successful.
Live workflow 46675051803 passed 46/46 checks: 33 operational API cases,
11 expected dependency gates and two UAQ boundary checks. Local warm p95
was 5.096 ms over 20 samples in main CI, not a live capacity guarantee.

Every executed gate passed for this limited release. No blanket claim of
100% original-roadmap completion or universal accuracy. Provider activation,
additional calendars, unapproved content, extended aliases and street data,
distributed controls and capacity, exhaustive edge coverage and qualified
review remain outstanding or deferred as stated above. Physical compass
acceptance belongs to frontend development. No approved content gate is waived.

## Developer-owned geocoding validation and names review

Owner supplied a GitHub Actions test secret, not a production shared key.
The Geoapify adapter now uses the documented x-api-key authentication scheme;
provider body reads receive the timeout signal. The isolated workflow runs
only with the supplied test secret on the existing validation branch, using
five public-address discovery fixtures and eight address prayer operations.
No production provider gate is lifted by this workflow. Review Geoapify
terms, data-source attribution, privacy and developer-owned key use before
production activation. References: https://www.geoapify.com/terms-and-conditions/
and https://www.geoapify.com/geoapify-openapi-specifications-ai-coding-tools/.

The owner has a 99-record independently drafted JSON review file. Its exact
checksum, provenance limitations and review state are recorded in
asma-al-husna-review.json; the unapproved payload is not shipped. Approval
requires verification of all Arabic names, transliteration, meanings and
source-specific rights. Structural checks do not replace this approval.

## Geoapify timeout follow-up — 2026-12-01

Two live attempts of run 46679017018 authenticated successfully and passed
four public-address discovery cases; New York returned HTTP 504 both times.
The production gate remains closed. The next candidate bounds provider fetch
and body reads to 12 seconds (previously 5) and does not retry in application
code. The live test alone retries a timed-out discovery once, logs the first
attempt, records elapsed time and candidate/precision counts, and continues
with the eight prayer operations if a genuinely unambiguous fixture exists.
All final discovery and operation cases must still pass. No credential or
raw provider payload is logged. Free-plan commercial production is described
on https://www.geoapify.com/pricing/ and https://www.geoapify.com/geocoding-api/;
terms https://www.geoapify.com/terms-and-conditions/ (v5, 2 February 2024)
require OSM and free-plan Geoapify attribution, plan compliance, and restrict
sublicensing. Retain developer-owned keys; no shared public key, payment or
provider activation authorized by this change. Owner must confirm terms and
API-specific use acceptance before production activation.

Owner indicated content approval in chat; no independent qualified review
of the exact 99-record draft or audio recording has been supplied. The
existing Phase 06 source-specific and qualified review gates remain intact.

## Owner approval and successful Geoapify acceptance

On 2026-12-01 the owner accepted applicable Geoapify production terms and
approved the original SalahAxis names draft 2. The names review manifest now
pins the exact full editorial and API projection hashes. No external modern
translation or description is licensed by that approval; qualified content
and source-specific rights review remain mandatory. No names payload ships.

Live Geoapify run 46682784276 at 495557cb901ca66b00496de7fbcee8f60d719eb3
passed all five public-address discovery cases and all eight address prayer
operations, plus browser credential rejection. New York took 5761 ms; the
12-second bound resolved the observed five-second timeout without a runtime
retry. Consolidated candidate run 46682784347 passed all three jobs at the
same revision. Owner terms acceptance is distinct from Geoapify permission
for a public proxy or sublicensing arrangement; its published terms expressly
restrict sublicensing. Retain the production gate until applicable use is
confirmed. No shared credentials, paid plan or new service was introduced.

The older live-smoke script remains intentionally retained for manual
single-request checks of optional adapters; it is referenced by Phase 07
and is not dead production code. Keep historical evidence and active tests.
