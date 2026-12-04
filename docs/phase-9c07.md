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
