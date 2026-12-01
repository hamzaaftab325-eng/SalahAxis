# Phase 06 — Qibla & Islamic content

Original scope: AlAdhan Alternative Master Development Plan v1.0 (30 November
2026), page 10. This is a candidate, not a public service release.

## Execution checklist

- [x] 6.01: Independent initial great-circle bearing; validate documented
      Kaaba coordinate and numerical tolerance.
- [x] 6.02: Coincident/antipodal/polar cases, true vs magnetic north,
      device compass limitations and numerical reference checks.
- [ ] 6.03: Capture Qibla and Asma al-Husna reference routes and schemas.
- [ ] 6.04: Approve Arabic names, numbering, translations and content rights;
      implement all/single-name retrieval and test RTL rendering.
- [ ] 6.05: Approve recordings and redistribution rights; metadata,
      attribution, integrity and browser playback.
- [ ] Exit: All distributed content licensed, numerical/content checks pass,
      qualified review of disputed content, owner release approval.

## Qibla engineering candidate (6.01–6.02)

Use latitude 21.4225 degrees north and longitude 39.8262 degrees east as an
approximate documented Kaaba reference point. Saudi AIP ENR 5.1 OEP01 Makkah
identifies a nearby airspace center at 21°25′21″ N, 39°49′34″ E
(https://aimss.sans.com.sa/assets/FileManagerFiles/AIP%20AMDT%2010_26_2026_09_17/eAIP/ENR%205.1-en-US.html).
That is corroborating evidence, not a survey of the Kaaba itself. The
published coordinate convention is also described at
https://www.qibladaily.com/qibla/how-it-is-calculated (slightly finer
coordinates). Do not imply sub-metre physical accuracy.

The engine projects the target into the observer's local east/north tangent
plane and takes atan2(east, north) in degrees. Normalize clockwise from true
north into [0, 360). The spherical shortest-path convention is not an
ellipsoidal geodesic or magnetic compass reading. See
https://www.movable-type.co.uk/scripts/latlong.html and
https://www.movable-type.co.uk/scripts/latlong-vectors.html for the underlying
mathematical methods. No external source code or live API is used.

Reference checks use independent three-dimensional cross-product normals
to the two great circles. Proposed numerical acceptance tolerance is 1e-7
degrees for the sampled nondegenerate points in the same spherical model,
not a guarantee of real-world compass accuracy. A 1e-10 angular-component
threshold rejects ill-conditioned coincident, antipodal and polar cases.
Latitude and longitude are finite and limited to ±90 and ±180 respectively.
Exact geographic poles have no unique local true-north heading.

Device heading is a separate input. Do not treat relative orientation
or magnetic heading as true north. Magnetic declination depends on location
and date; no magnetic model or live sensor integration is introduced here.
Browser permissions, screen orientation, calibration and sensor interference
must be handled before any live compass is released. See
https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent
and https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static.
A numeric true bearing remains available without sensor permission.

## Part 6.03 — preliminary reference contract inventory

Documentation only; never invoke AlAdhan calculation/content endpoints.
Official documentation pages:
https://aladhan.com/qibla-api and https://aladhan.com/asma-al-husna-api.
Reference route inventory also corroborated by
https://documenter.getpostman.com/view/9793048/2sB3BEoqSD.

- GET /v1/qibla/{latitude}/{longitude}: numeric direction in degrees.
- GET /v1/asmaAlHusna: complete names collection.
- GET /v1/asmaAlHusna/{number}: specific name number (1–99).

Proposed native Qibla contract: explicit calculated/unavailable discriminant,
true-north reference, spherical model and engine version. Invalid coordinates
are input errors; undefined bearings are unavailable rather than 0. Name
records require number, Arabic name, transliteration, approved translations,
source version and provenance. Full official response schema verification
remains open; the public routes belong to Phase 07.

## Parts 6.04–6.05 source gates

Do not acquire or distribute religious translations or audio solely because
they are accessible on the web. Require verified rights, named sources,
versions and attribution. Obtain qualified content review. No names dataset,
audio recordings, sensor permissions or public routes are introduced by
this commit.

## Phase 05 audit follow-up

Strictly validate announcement timestamps by round-tripping their canonical
UTC ISO representation. This validates evidence shape only, not the authority
or announcement itself. Ramadan first/last evening religious policy remains
an explicit review item: existing timetable rows represent fasting civil
days and currently pass the Ramadan flag for each such day. Do not infer
confirmed evening dates or change that policy without qualified review.

No new dependencies, hosting, database or production push.

## Validated geometry and source review

Candidate df54564 passed all three validation jobs in run 46625168096:
64,637 independent spherical comparisons, maximum angular difference
4.547473508864641e-13 degrees, 51 unit tests and 10 browser tests passed.
The timestamp regression also passed. See [source review and API contract
inventory](phase-06-sources.md) for Parts 6.03–6.05. Names retrieval and
integrity validation are implemented with synthetic tests only; approved
religious data and audio remain unavailable. No production release.

## Owner-approved Option 2 release scope (2026-12-01)

The owner approved release of the engineering foundation and explicit deferral
of public names/audio and exact reference API compatibility. The original
checklist above remains the full scope, including its unchecked external
gates. Under the revised scope, the following engineering acceptance items
were validated before integration: independent Qibla geometry (64,637
comparisons), edge cases, API route inventory and native contract proposal,
names loader and retrieval, complete pinned candidate and RTL layout, CC0
recording checksum, duration and full accelerated Chromium playback. Exact
revision 6349a50 passed the regression and both content research workflows
46630448141, 46630448149 and 46630448201. Evidence and source links are in
[phase-06-content-evidence.json](phase-06-content-evidence.json) and
[phase-06-sources.md](phase-06-sources.md).

The final integration uses fixed Qibla and synthetic names validation probes.
Historical candidate evidence is labeled as such; names/audio are not staged
or distributed. No default names dataset is enabled. Full religious review,
translation provenance, performer authority and rights, actual device testing,
and exact API response compatibility remain deferred. Ramadan evening policy
remains under qualified review. No public calculation or content routes.
Phase 06 health is contingent on geographic, calendar, Qibla and names probes.
Promotion requires the exact integrated revision to pass all quality gates.
