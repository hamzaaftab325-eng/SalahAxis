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

## Part 2 — owner-approved simplified visual redesign

Replace the crowded hero instrument with a dark green introduction and
separate architectural artwork. The second section explains Qibla in
search-friendly language; the third section contains the functional SVG
compass, shared location picker and calculated metrics. Follow with steps,
benefits, global illustration, methodology and FAQs. The approved hero
artwork is cropped from the 1024 x 1536 generated design (349 x 321 AVIF);
existing educational assets are retained. No compass imagery, 3D renderer,
new library or unverified device sensor claim. Retain true-north manual
orientation and reduced-motion behavior. Approximate distance uses the
mean Earth radius (6371.0088 km) and the native Kaaba reference. Correct
sample design figures rather than hardcoding them. SEO copy and metadata
are improved; the existing noindex release gate is unchanged.

Validate the precise branch revision, semantic section order, working
anchor, native bearing, geographic distance, location selection, responsive
screenshots and existing regressions before production approval.

## Part 3 — modern navigation compass workspace

Owner approved an ivory, forest-green navigation-style instrument with
a Kaaba marker, central location pin, live bearing and light metric cards.
Replace only the compass workspace. Reuse native location and distance
calculations; do not embed compass artwork or add WebGL. Use SVG geometry
and transform attributes, no inline CSS. Keep manual drag and keyboard
slider as fallback. Opt-in experimental sensor mode accepts only finite
absolute orientation or usable WebKit compass readings with near-flat
natural screen orientation. Relative-only alpha is not north. Calibration
requires the user to confirm an independent true-north reference and is
cleared on invalidation, timeout, screen orientation or source changes.
Alignment is an estimate only, not a certified compass. See
https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent
and https://www.w3.org/TR/orientation-event/ for browser behavior.
Synthetic browser tests are not physical hardware validation. Separate
high-resolution artwork replacement is not included in this section task.

### Part 3 follow-up — unsupported device interaction

Owner reported a desktop stuck in north-up fallback with selected SVG
labels. A null-only absolute event is not evidence of device tilt. Retain
the sensor timeout and do not claim a physical heading on unsupported
hardware. Manual pointer or slider input can exit a pending or unavailable
live session immediately. Disable dial text selection and allow direct
touch dragging while in manual mode. Browser automation covers no-sensor
fallback and actual pointer movement; physical hardware remains unverified.

### Handheld absolute orientation candidate — 2026-12-08

Owner confirmed real Android flat-phone motion works on the preceding
production revision. Preserve flat absolute headings. Replace the 20-degree
absolute tilt cutoff with W3C Z-X-Y rotation and horizontal projection of
the displayed top-edge vector, or the negative device z axis in the explicit
Point phone forward mode. A projection length below 0.2 is ill-conditioned.
Do not infer north from relative orientation. Legacy scalar WebKit headings
retain their original flat-use envelope and accuracy gate only.
Reference: https://www.w3.org/TR/orientation-event/ and
https://www.w3.org/TR/screen-orientation/.

When no valid heading is available, render a fixed north-up azimuthal
equidistant geographic grid centred at the selected coordinates, with the
calculated Qibla arrow and projected Kaaba marker. No map tile service,
invented roads or coastlines, no mock live needle or manual dial rotation.
Mode changes clear calibration. No camera or additional permissions.
Sensor simulation tests check screen angle changes while the geographic
bearing stays invariant; real Android handheld, forward, and laptop
acceptance remain open until physical device evidence is recorded.
Owner explicitly requires testing branch only until production approval.

### Live rendering consistency correction — 2026-12-08

Owner screenshots show a geographic bearing of 255.8 degrees and device
heading of 324 degrees while the needle appears near screen north. The
correct relative direction is approximately 291.8 degrees. The previous
needle mount animation started at zero and independently modified its SVG
transform after render; this can produce misleading transient directions
during sensor recovery. The candidate renders the exact geographic angle
on every paint and leaves smoothing solely to the heading hook. A transient
invalid sample removes the needle and numeric heading immediately but
keeps the dial shell for up to 350 ms; persistent invalid input switches to
the north-up map. Relative-only data remains rejected. Explicit mode,
visibility and orientation changes still invalidate calibration.
Physical verification of the correction remains pending.

### Compass-led editorial redesign — 2026-12-08

Owner approved the dedicated emerald-and-gold compass-led hero and companion
illustrations. The testing candidate restructures the hero, three-step guide,
live workspace, pointing-mode guidance, geographic illustration, educational
content and related-tool cards. Live heading, calibration, needle mathematics,
location selection and north-up fallback logic remain unchanged. The live
dial is still SVG rather than a raster illustration. No AR, offline guarantee,
or interactive route claim is introduced.

Four approved artwork replacements are locally upscaled 3840 x 2160
AVIF exports from 1672 x 941 generated originals. The existing
public/qibla-finder asset names remain in place. All four binary Git
blob hashes match the prepared archive. Total image bytes: 1323272.
The final visual and quality gates remain required before promotion.
The images are editorial illustrations, not navigational maps.

### Royal emerald compass refinement — 2026-12-08

The approved reference is implemented as a shared SVG instrument with a
metallic gold bezel, ivory inlay, emerald face, engraved geometry, gold
needle and Kaaba medallion. Both static and live modes use the shared
visual primitives. The static map retains its actual azimuthal
equidistant projection with a smaller display radius inside the bezel.
The fixed arrow remains a geographic bearing, while the marker retains
its projected position. The live marker counter-rotates to stay upright;
the bearing and parent heading transforms remain exact. The dial has
one authoritative bearing reading. The workspace uses the emerald
palette in both themes, with responsive controls and visible mode status.

Calculation and sensor modules, calibration and location selection are
unchanged. No raster needle, new dependencies or external map services.
Physical sensor accuracy is not certified. Automated checks and manual
visual comparison remain required before release.
