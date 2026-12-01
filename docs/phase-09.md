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

## Reference-led visual rebuild

The owner rejected the first visual rendition and explicitly requested a
closer recreation of the approved "The rhythm of your day" desktop/mobile
reference. The candidate replaces the 30 KB screenshot crop with an original
1648 × 927 WebP architectural illustration (345860 bytes, SHA-256
4936ac1049fa0e3eb7da485ba020c505c7de3a99f980dca8ddb31fb946e1ec12).
The scene is generated artwork, not documentary photography. Compass,
landscape, sunset and medallion artwork are original scalable SVGs. The
Qur'an 4:103 excerpt follows the approved design and its English line is
explicitly an original paraphrase, not a sourced translation dataset.
Rebuilt the glass dashboard, gold-lit countdown ring, location popover,
prayer tiles, landscape, compact essential tools row, navigation menus,
search dialog, mobile bottom navigation and trust band. Real native
calculation data and source/authority notices remain intact. Search only
navigates existing public tools. No new font dependency, third-party
geocoder or data release. The mobile layout prioritizes legibility at 320
pixels instead of forcing five narrow prayer tiles. The prior homepage
screenshots are not acceptance evidence for this revision. Require new
desktop/mobile screenshots and owner visual acceptance before promotion.
