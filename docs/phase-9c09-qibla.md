# Phase 9C.09 — Qibla Finder

The owner approved the emerald, ivory and gold Qibla composition with the
instrument, location card, Kaaba art, feature strip, explanatory globe, and
two educational cards. The dedicated route uses the established shared
navigation/footer, theme, motion, container, buttons, fields and location
picker. Keep existing Home and Prayer Times functionality intact.

The compass is a real SVG instrument with a layered metallic rim, relief
shading, cardinal ticks and an independently calculated needle. It is a
3D-styled presentation, not a WebGL scene. Needle animation uses SVG
transform attributes and shortest-arc interpolation, and respects both
system and site reduced-motion preferences. The optional manual rotation
rotates the reference view without changing the calculated bearing; it is
not a device heading. No unverified magnetic-to-true-north correction,
sensor certification or live device compass claim.

Use the existing native calculateQibla engine locally; device coordinates
are not transmitted for the calculation. The initial city is the existing
Islamabad default, resolved from the reviewed static city directory, and
explicitly labeled not detected. Undefined bearings are unavailable.
The decorative globe is not a map or a computed path.

Three separate optimized AVIF crops are extracted from the owner-approved
original generated 1536 x 1024 visual, with no UI text baked in. The source
crop dimensions are limited; these are not native 4K photographic masters.
The design reference also depicted an inconsistent bearing and needle;
the implemented mathematical bearing takes precedence. No authored inline
CSS in the new route. Preserve indexing restrictions.

Candidate branch only. The local environment cannot resolve GitHub or
install/run the project dependencies, so the exact CI preflight, full
browser suite and screenshot review are required before production.
