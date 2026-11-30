# Phase 03 — Prayer times engine candidate

## Scope and status

This is a local candidate, not a deployed or AlAdhan-validated prayer timetable. It uses the existing Phase 02 engine (candidate.2), independent TypeScript calculation logic and existing timing-field contract. No production dependency, database or PHP is added. All 23 named method IDs and custom ID 99 are represented, not certified. Explicit method selection is required; geography-based default selection and civil timezone mapping belong to Phase 04.

## Methodology and decisions

- Angle presets, Jafari/Tehran Maghrib and midnight, Portugal/Jordan Maghrib and fixed Isha intervals follow the published AlAdhan method registry: https://api.aladhan.com/v1/methods (reference observed in browser results; no runtime request).
- Solar events, Asr shadow factor, night fractions: https://praytimes.org/docs/calculation . The Asr altitude uses noon declination and the object's noon shadow. Standard shadow factor 1, Hanafi factor 2. Dhuhr uses transit except seasonal method's documented five-minute margin. Regional extra offsets not in the method registry are not assumed.
- Seasonal candidate uses published empirical numbers with table-based interpolation and a cap at 60 degrees for the coefficient evaluation. General/dawn reference: https://gist.github.com/z3bi/638c76b69582d4f3bf89 ; Ahmer/Abyad coefficients cross-checked from published Batoul Apps mathematical implementation (numerical constants only, no copied source): https://app.unpkg.com/adhan@4.4.3/files/lib/cjs/Astronomical.js.map . Authority discussion: https://www.moonsighting.com/how-we.html . Seasonal rule is still provisional, especially above 55 degrees, seasonal leap-day indexing and polar fallback. No closest-city or closest-latitude timetable is synthesized automatically.
- Fixed interval begins at untuned Maghrib; Umm al-Qura uses explicit Ramadan flag (90/120 minutes). Missing Ramadan flag yields a warning. This is a native policy, reference behavior still to be verified. No inferred Hijri dates.
- Imsak defaults to ten minutes before untuned Fajr. Standard midnight uses sunset to actual next sunrise; Jafari midnight uses sunset to actual next Fajr. Firstthird/Lastthird use sunset to actual next Fajr. These night-third conventions are explicitly selected for the candidate, not verified AlAdhan semantics. No tuning cascades.
- Candidate default high-latitude rule 3, native setting limits, nearest-minute rounding, raw UTC timestamps, and longitude-based date semantics are not guarantees of reference API defaults. Civil dates at dateline and DST require Phase 04. Date support 1800-01-02 to 2100-12-30 due to adjacent day requirements.
- Missing astronomical events produce explicit unavailable statuses. A fixed Isha after the next sunrise is rejected. At poles, meridian transit is a model convention; no claim of a usable prayer schedule. Actual masjid timings can differ; follow local authority. Experimental methods 13/16 remain flagged.

## Actual local validation

Strict standalone TypeScript compilation passed. `phase-03-local-results.json`: 3,840 method/school/location/date combinations, 42,240 fields inspected, 5,668 explicitly unavailable fields, 3,360 Asr altitude checks, all local structural assertions passed. All nine tuning fields were checked independently. These are not reference matches.

`phase-03-benchmark.json`: 320 schedules across eight moderate-latitude cities, four seasons, five angular methods, two schools; 960 independent Fajr/Asr/Isha comparisons against Swiss Ephemeris 2.10.03 Moshier; maximum 2.004 seconds, all within 30 seconds. The independent comparison uses matched native conventions, not AlAdhan. Raw third-party ephemeris output is not included. Research generator uses separately installed licensed tooling only.

## Remaining mandatory gates

Live AlAdhan timing retrieval failed in web and local DNS. The opt-in rate-limited comparison script has been syntax-checked only, not live-executed. It will report differences, not silently accept them. Initial matrix is 33 requests and excludes custom, extra settings, full years and polar references; expand after base results. Live reference capture/provenance, method-specific offsets, seasonal and polar parity, fixed interval origin, midnight/third semantics, custom validation and rounding must be resolved before Phase 03 closure. Compare exact minutes under identical inputs and document differences rather than hardcode one-off corrections. Independent religious methodology review remains required before release. Full repository lint, formatting, unit/CI, Vercel and user verification are pending. Owner authorized this engineering candidate push. The public calculation services remain disabled until the numerical gate passes.
 
The initial CI matrix includes 43 cases, covering all named methods plus custom, multiple locations, high-latitude rules, seasonal Shafaq choices and explicit Ramadan comparison. Raw response bodies are not retained in the public artifact; request metadata, checksums and differences are retained.
