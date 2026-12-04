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
