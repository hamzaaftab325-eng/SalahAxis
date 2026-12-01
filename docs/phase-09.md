# Phase 09 — Functional homepage candidate

Owner selected the generated emerald, ivory and gold desktop/mobile reference
on 2026-12-01. The homepage uses the existing approved vector brand, a live
prayer dashboard and separate interactive HTML components. Four WebP crops
from the selected original AI-generated concept are artwork only; no UI or
sample times are flattened into the page. Git blob digests: hero
69d5f67ffc7e6968fce4d603ceae1c54d4242496, Qibla
fea68eb16585e4224ac8945b9612490391230bf3, solar
b64d14591c8b30baa387efd40728141d28762cd0, trust
457f0353a3eadd580d32890e2440acceca2c5179. These crops have limited source
resolution; do not claim pixel-perfect high-resolution reproduction.
System Georgia is used for editorial headings, Manrope for UI. No new font
package or dependencies. Existing GSAP and Lenis provide progressive scroll
motion and reduced-motion handling.

The live dashboard requests native next-prayer and daily responses, uses the
resolved timezone to derive today's civil date, shows unavailable states, and
updates the countdown locally. Initial city is explicitly Islamabad; manual
city/country input and opt-in browser coordinates are supported. No shared
external geocoding key or automatic permission prompt. The daylight path is
illustrative and interpolates elapsed daylight, not a true solar elevation.
The calendar preview displays the real local month. A separate read-only
API viewer uses allowlisted public same-origin endpoints and preserves native
JSON. Dedicated device compass, full calendar exports, complete preference
persistence and approved names/audio delivery are later Phase 09 tasks.
The old design-system route remains. No claim of 100% Phase 09 completion.

Acceptance: exact formatting, lint/typecheck, native regression suite,
responsive homepage, live calculation and API viewer tests, visual review
and production authorization. The existing content/provider gates remain.
