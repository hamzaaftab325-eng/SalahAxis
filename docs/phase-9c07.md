# Phase 9C.07 — Prayer Times presentation replacement

Base: 4ea88d5 (validated and live). Owner approved the desktop/mobile visual
and SEO copy on 2026-12-04. Replace the presentation at /prayer-times, not
the native planner. No parallel route, new dependencies, external prayer API,
homepage/shared footer changes or production indexing changes.

Candidate: editorial hero, desktop six-card and mobile row schedule, native
countdown with interval-derived ring (neutral if previous prayer is unknown),
explicit loading state, applied preference shortcuts, Solar Journey with actual
sunrise/sunset and daylight duration, timetable before advanced settings,
editorial content and expanded FAQ. Preserve existing controls, mobile day
pagination, date-range limits, native exports, handoff, source and religious
notices. No notifications, unsupported destinations or invented data.

The supplied design reference is a visual target, not an image background.
Existing repository-owned WebP assets are interim artwork. The current
courtyard source is 438 x 220; dedicated original high-resolution Madinah and
interior WebP assets remain required before visual acceptance. Do not describe
an upscale as native 4K. The Solar Journey reuses existing landscape artwork.
The arc is schematic, not a measurement of solar altitude or a time-scaled plot.

SEO description and content hierarchy refined; existing noindex/follow
restrictions remain pending an explicit SEO launch decision. Existing tests and
new presentation tests must pass. Verify real screenshots at 1440, 768, 390 and
320 px, in both themes, before accepting visual fidelity. Preserve existing
performance regression budgets and first-viewport accessibility requirements.

Remote connector changes cannot execute local preflight. Only the existing
testing branch may be updated; no production promotion without passing checks
and owner authorization.

The presentation tests cover real-event-field arithmetic with synthetic unit
fixtures, next-day Fajr, missing intervals, and native browser loading and
ring clearance. Existing first-viewport and screenshot tests remain intact.

## Workflow 193 follow-up

The browser suite passed 156/158 tests. Both failures were the same
first-viewport countdown assertion; the calculation and performance checks
passed. Move the redundant settings shortcut after the applied-settings
summary and compact the narrow phone layout. Keep location controls side by
side when closed and stack them when the city chooser is open. Preserve the
44px control minimum, ring clearance assertion, original viewport matrix,
hero CTA, and full settings access. The corrected layout requires exact
candidate browser validation; no full-page rendering is claimed locally.

## Workflow 194 follow-up

The quality job passed all 119 unit tests and 156 of 158 browser tests.
Both failing browser projects identified the 320 x 720 first-viewport
countdown assertion. The narrow side-by-side location controls squeezed the
city name between the action label and icons. An isolated Chromium fixture
using the relevant markup and reconstructed CSS with system fallback fonts
reproduced the excess wrapping: the city button was 371 px high at 320 px.
A full-width two-row grid for the button reduced its height to about 55 px
and moved the countdown digits from y=876–900 to y=612–636. These are
component reproduction measurements, not measurements of the full site.
The same fixture placed the digits within the 390 x 844 and 412 x 839
viewports. Keep the original countdown size, location actions, accessible
name, loading stability and ring-clearance checks. Add a default-city
control height regression assertion at narrow widths. The earlier
side-by-side phone control layout is superseded by this correction.
Exact candidate CI and full-page review remain mandatory.

## Workflow 195 follow-up

The first-screen test advanced through 320, 390 and 768 px, then failed at
1440 x 900 in both browser projects. The desktop correction widens the
hero headline, places dashboard heading and location controls in one row,
and makes countdown height independent of adjacent schedule content.
Expanded location selection retains a full-width row. All changes are
scoped to the existing desktop breakpoint. The first-screen test now
explicitly resets to scroll position zero after resizing and waits for
fonts, then records actual element bounds at each required width. All
existing viewport, ring clearance, keyboard, location and navigation
assertions remain. Exact candidate validation is required; no full-page
local reproduction is claimed for this desktop failure.

## Workflow 197: full loading-stability audit

Workflow 197 passes every first-viewport and ring-clearance assertion,
119 unit tests and 157 of 158 browser tests. The sole failing assertion is
the desktop Prayer Times layout-shift total of 0.10335351443290709 against
0.10 at 1280 x 720. Mobile records zero. The earlier viewport defect is
therefore distinct from the present failure.

Source inspection identifies several potential contributors: wrapping
clock and timezone rows, a flexible date row, changing time and status
heights, and removal of the loading feedback panel on success. Preserve
space for these states and render useful success feedback with the same
component. Keep the original CLS, LCP, bundle, viewport and accessibility
thresholds. Extend performance evidence with source element names and
previous/current rectangles. Add a deterministic delayed-native-response
browser check for desktop countdown, schedule, settings and notice
positions before and after loading. No fake timings or API changes.
The existing log did not attribute the shift to specific elements; these
source-based corrections require exact candidate browser verification.

## Premium redesign review candidate — no branch update

Base: 410be7c, verified live and successful main workflow 69. Owner requested
an in-place redesign and explicitly prohibited push/deployment. Compare the
owner-provided desktop capture against the latest approved desktop/mobile
reference, not a generated screenshot. Current defects: blurred 438 x 220
hero, awkward forced headline wrap, undersized timing typography, empty
schedule space, identical education artwork, and overly spaced editorial
sections. The candidate uses a compact two-column planner with horizontal
countdown interior, clearer event states, native date/time for the next
prayer, compact section token, schematic layered solar graphic, original
sunlit arcade illustration, concise methodology band and hierarchical
connected tools. Preserve native endpoints, settings, exports, existing
indexing policy, shared navigation and footer.

Restore the original repository-owned 1648 x 927 generated Madinah hero
from commit 4d78078, blob 36024a5845cc38f726fbe996acc7acaa5827bc8d.
This is the actual candidate hero, not native 4K or documentary photography.
A separate newly generated wide hero WebP can be installed locally after
review; it is not represented as committed binary data in this candidate.
Education art is an original scalable architectural illustration. Solar arc
is schematic, not measured solar elevation.

Fix after-Isha presentation: today's Fajr remains the elapsed event with
its own time; tomorrow's native Fajr is shown only in the countdown, with
its date and time. Sunrise stays a solar event. Keep native calculation
and refresh logic intact. Extend unit and native-response browser tests
and assert the first mobile row starts above 818 px at 390. The compact
rhythm is intentional; shared geometry tests retain other assertions and
exact spacing checks. No checks are disabled or budgets increased.

The local environment could not resolve GitHub or the public Vercel domain,
and has no installed project dependency tree. Fresh before/after captures,
local pnpm format/preflight/build, browser acceptance, manual footer review
and pixel-level fidelity are not certified. Generated comparison graphics
are not test evidence. Review the candidate in a full local checkout and
run all existing quality gates before any branch update.

Additional browser scenarios are prepared for Islamabad to Lahore, Hanafi
and 24-hour display, native monthly Hijri CSV contents, and complete page
and arrived-footer screenshot capture at all four requested widths in both
themes. These scenarios are not executed on this unpublished candidate.

## Final consolidation candidate

Owner requested the full review candidate and removal of unnecessary sections.
Move unique Imsak, Islamic midnight and night-third times into an accessible
Additional time markers disclosure inside Solar Journey; retain the additional
anchor and avoid repeating Sunrise and Sunset. Remove the redundant timetable
and Solar Journey self-links from Connected Tools; retain Qibla and Hijri
conversion destinations. Simplify the closing section while preserving its
Qur'anic excerpt, paraphrase, attribution and return-to-today action. Remove the
extra calculation-settings shortcut because the applied settings links already
provide access to the same controls. Keep the full preferences, native planner,
SEO FAQ, methodology, educational material, header and approved footer.

The candidate includes the sharper verified 1648 x 927 repository WebP and
separate original scalable interior illustration. The separately prepared
3840 x 1280 WebP is not installed: no binary handoff from local storage to
this connector has been established. No claim of native 4K. The existing
first-viewport, ring clearance, native data, shared-shell, accessibility and
performance assertions remain required. Verify the exact candidate through
preflight and full CI; visual acceptance requires actual rendered evidence.

## Workflow 201: browser admission-budget isolation

Preflight, candidate and 119 unit tests passed; 164 of 166 browser tests
passed. Desktop Lahore acceptance received a native 429 on its initial
weekly calendar request. The subsequent screenshot test timed out with
unresolved timings; its HTTP status was not captured in that failure log.
The mobile project passed both tests. The existing per-instance policy
allows 600 weighted units per minute and charges eight units per calendar
request, including requests served from cache. Keep all production limits
and all existing assertions intact. Extract the shared native schedule
assertions and run the two additional premium scenarios on dedicated local
server instances for desktop and mobile. Existing projects exclude only
that new spec; the premium projects include only that spec. The expected
total remains 166 browser tests. No production server or deployment is
added. Exact candidate CI remains necessary.

## Mobile-first visual polish

Owner requests a taller mobile hero and full-page visual refinement. Use
280–380px responsive minimum hero height at up to 760px, bottom-aligned
copy and a vertical emerald overlay to reveal more of the architecture.
Use a compact accessible Detect button alongside the city trigger on narrow
screens; expand the location picker to full width when opened. Keep all
existing countdown, first prayer row, loading geometry and performance
assertions. Add an explicit mobile hero height and Detect visibility check.
The Prayer Times section rhythm is now 16–28px per side (32–56px combined),
while homepage spacing and shared shell geometry remain unchanged. Refine
prayer rows, applied settings, Solar Journey, timetable controls, settings
buttons, education artwork proportions, methodology, connected tools, FAQ
and closing CTA through page-scoped CSS. No native calculation changes, new
libraries or image substitutions. Existing original 1648 x 927 WebP remains
in use; separate higher-resolution artwork is still not integrated.

Local full-project preflight and live screenshot rendering remain blocked
by missing dependencies and network resolution. Verify the exact candidate
in CI before any production promotion; visual approval remains separate.

### Workflow 204: narrow-screen spacing correction

All preflight and candidate checks, 119 unit tests, and 164 of 166 browser
tests passed. Both failed viewport tests measured the first prayer row at
820.40625px at 390px width, exceeding the unchanged 818px threshold by
2.40625px. Desktop and mobile performance checks passed. Retain the taller
hero, full-size location controls, countdown ring, typography and all
existing assertions. At widths up to 480px, reduce the dashboard grid gap
from 12px to 8px, countdown vertical padding from 12px to 8px per side,
and date bottom margin from 8px to 4px. These changes recover an expected
16px without affecting desktop or the hero. Actual geometry must be verified
by the new exact candidate CI; no threshold relaxation or production push.

### Mobile screenshot follow-up

The supplied phone screenshot has the old stacked location buttons and
short hero. Confirmed production c33d349 is READY and its live HTML and
CSS include the newer compact Detect button and 280–380px hero. Owner
requests a further height and padding improvement. Target mobile hero
minimum height 292–420px with 86vw interpolation, a 4px extra inline inset,
more breathing room above the CTA and a stronger lower text gradient.
The overlapping dashboard has a 16px overlap at narrow widths. Place the
next-prayer name, Arabic label and native event/date/zone in a left column,
with the existing full-size ring spanning the adjacent rows. This uses
otherwise empty countdown space and preserves actual timing data. Add
aria-busy to the countdown and assert it on arrival of native data. Keep
the existing first-row, ring clearance, viewport, stability and performance
assertions; strengthen minimum hero height acceptance. No calculation
changes, homepage edits, or new assets. Actual rendered geometry requires
CI confirmation; production API probing through the connected fetcher
was blocked by its injected share parameter, not evidence of an app error.

### Five owner-approved mobile refinements

Workflow 206 passed all four gates on bd94b8c. Preserve that taller hero
and the existing countdown geometry. Replace the misleading schematic arc
with a native local-clock daylight strip and five obligatory milestones;
retain separate sunrise and sunset labels, elapsed daylight duration, and
additional time markers. Use existing landscape art. Opt Prayer Times into
radio-based city search results using the reviewed directory; homepage keeps
its existing select. Move calculation preferences into a default-collapsed
panel directly inside the daily dashboard with two segmented choices and
separate saved/reset disclosure. Preserve all advanced controls and native
settings, explicit storage consent, and local religious caveats. Use compact
methodology cards and expandable technical links. Provide four honest tool
cards: Qibla, Hijri timetable (existing calendar controls), Hijri conversion
(API preview), API viewer. Remove the narrow FAQ heading restriction on
mobile without changing shared shell components. Existing regression tests
exercise new controls and retain native-response, rollover, geometry and
performance assertions. No new dependencies, services or images. Run exact
candidate preflight and full CI before production; no visual certification
until genuine rendering is inspected.
