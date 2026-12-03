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

## Owner-directed frontend reset

The owner rejected the assembled Phase 09 homepage and requested a
design-system-first rebuild. The root temporarily redirects to
`/design-system`. Retire the homepage-only React components, styles,
artwork and obsolete assembled-page browser tests. Keep the existing
design tokens, brand assets, reusable components, component specimens,
motion infrastructure and canonical religious notice.

Retain the API viewer, API status, data and licensing notices, and their
regression coverage as technical infrastructure. The API viewer retains
its original implementation and a reduced stylesheet containing only its
required presentation rules. Do not change native API routes, calculation
engines, server contracts, datasets, release restrictions or dependencies.

Future frontend work proceeds from tokens to reusable primitives, composed
components, sections and only then complete pages. Require component
acceptance, responsive and accessibility checks, screenshot inspection and
explicit owner authorization before releasing a new assembled homepage.
Historical Phase 09 evidence above describes retired implementations, not
the current root route.

## Milestone A — owner-selected second homepage reference

Owner selected the compact emerald-and-ivory reference with an architectural
Kaaba hero, separate live countdown, overlapping six-cell prayer row, unified
Qibla/Solar/utility grid, integrated brand and methodology band, dual request
and JSON response windows, single-column FAQ, closing landscape and footer.
This candidate creates a new scoped landing directory, not the rejected old
page. Reuses the previously authored native request parser, design tokens,
button, input, icon, countdown, solar and reveal components. No API changes.
No unverified trust statistics, frozen dates or fabricated prayer times.
Existing viewer destinations bridge features until dedicated Phase 09 pages.
Unapproved content remains hidden and indexing remains blocked.

Art provenance: previous repository-owned generated hero WebP (1648 x 927)
and original scalable Qibla, solar and trust SVGs are restored under the
landing namespace. Closing landscape is original SVG. These are interim
art assets, not proof of native 4K or pixel-perfect fidelity to the reference.
The new generated photographic assets need a binary upload to replace them.
Desktop/mobile light and dark screenshots, actual browser tests, visual
inspection and owner approval remain mandatory before production release.

### Render-led refinement

Inspected actual desktop light and dark screenshots from workflow 46912481341.
Tightened desktop geometry and replaced decorative instruments with new
scalable brass compass, astrolabe and solar artwork plus a footer arch.
Four dedicated 24-unit outline glyphs complement the shared icon set.
The newly generated Kaaba hero is available separately as a 3840 pixel-wide
upscaled WebP; the archival mosque hero remains an interim fallback until
binary upload. Visual acceptance is not yet achieved. The dark-theme audit
runs both independently loaded system themes with explicit computed color
and background assertions before the full WCAG scan. Manual theme toggle
coverage is retained. No server or API changes.

### Kaaba artwork transfer

The new generated hero has been uploaded as a verified binary Git blob.
Original source: 1774 × 887. Optimized high-resolution WebP export:
3840 × 1920, 795058 bytes, Lanczos resampling and mild sharpening.
SHA-256: 86bd076b1012a55f92b8cda16d6ec1d7f16b0924711d420d3e8cc8771411b94d.
Git blob: c3dd0e058273c7185eede31eb7dad5ede4630c6a.
This is an upscaled original illustration, not native 4K photography.
Next.js serves responsive optimized derivatives; no remote image host.
Previous temporary archival hero is superseded. Visual and engineering
acceptance must be re-established against the new exact revision.

### Approved reference and navigation acceptance

Preserved the owner-approved source image under docs/design-reference as
an exact binary Git blob (1024 × 1536, SHA-256
cf3d4604053b7c8bcfa8d2760cbf4803ddd8d6bc86d4ec1e6deda75b59b1f354).
It is not a rendered page asset. Reused the approved brand mark with
reference-led serif wordmark presentation. Added native keyboard navigation
dropdowns, visible mobile prayer CTA, grouped FAQ, readable actual request
parameters, canonical and Open Graph metadata, and JSON-LD derived from the
same visible FAQ content. Static sections do not rerender every clock tick.
The global noindex/nofollow gate stays active. No ranking guarantee, no
Lighthouse score, and no visual completion claim without evidence.

### Owner-requested location and artwork refinement

The owner rated the released homepage 5/10 and requested a genuine city and
country picker and replacement of decorative SVG illustrations. The new
build-only country index derives from the existing checksum-pinned
GeoNames CC-BY-4.0 city release, deduplicates aliases by source ID, validates
country and coordinates, sorts by population, and ships one JSON file per
represented country. No runtime third-party requests or new API routes.
The dialog shows full country names, searchable cities, explicit regional
codes and coordinates for duplicate names, and no-result/loading/error
states. Selected coordinates use existing calculation endpoints; names are
presentation only. GeoNames attribution is visible in the dialog and index.
The directory is generated, ignored by Git/formatting, bounded by size,
and does not change any pinned data or calculation logic.

Four generated photographic-style WebP assets replace decorative SVGs:
compass, sunrise, astrolabe, and mosque landscape. Original contact-sheet
crop resolution 768 × 512; 1536 × 1024 upscaled exports, not native 4K.
The footer uses the same landscape framed in CSS. Interface icons and
approved brand marks remain SVG. Compact header actions, rebalanced
headings, integrated imagery and a next-day prayer label preserve the
approved reference. Actual visual and engineering acceptance is required.

### Editorial section redesign and tactile FAQ

The owner requested the four marked Tools, Methodology, Developers and FAQ
sections be redesigned and the previous layout changes implemented. This
revision moves the native countdown into the prayer panel, uses an inline
location disclosure and inline search, removes the decorative footer image,
adds a lightly translucent prayer surface and increases responsive section
spacing. The tools now have two large editorial cards and three secondary
tiles; methodology has an image-led introduction and three separate pillars;
the developer workspace exposes the real request and response with copy
controls. Existing data and links are preserved.

The supplied tactile FAQ drawer concept is adapted as a typed React
component in src/components/ui/faq-drawer.tsx with a scoped stylesheet.
It uses the existing FAQ content shared with JSON-LD, native named details,
unique React IDs, CSS theme tokens, staggered paper tabs and motion gating.
No fictional Lode data, embedded fonts, imperative HTML insertion, new
packages, or unapproved support claims. TypeScript and Tailwind 4 already
exist; the alias @/ resolves to src/. The conventional components/ui folder
supports reuse and future shadcn source components without replacing the
existing design system. If a future shadcn component requires registry
configuration, initialize with pnpm dlx shadcn@latest init in a reviewed
change and preserve existing tokens and styles. Not required by this drawer.

The closing photo remains the existing generated source, not native 4K.
A taller composition exposes more of the scene; native higher-resolution
artwork and visual acceptance remain separate from engineering validation.

### Editorial restraint and FAQ restoration

The owner rejected the tactile FAQ and requested a more polished editorial
layout. Restore native grouped FAQ disclosures with the first answer open;
remove the decorative drawer and retain the canonical FAQ content and schema.
Use an asymmetric image-led tools grid with text on readable solid surfaces,
a flat utility directory, and a single emerald methodology section with an
uncropped astrolabe composition and three ruled, evidence-linked principles.
Simplify the live API workspace to one frame without changing request or
response handling. Retain the existing photograph-style assets; the newly
supplied 640 × 427 reference is not a native high-resolution replacement.
StageShow craft and bento guidance inform restraint and proportions; no faux
UI runtime is installed. Require actual screenshots and complete CI before
owner-authorized production promotion.

## Milestone B — dedicated Prayer Times candidate

The owner selected the full-bleed sunset mosque courtyard reference and
authorized implementation. Introduce /prayer-times with independent sections,
a typographic next-prayer instrument and vertical daily schedule, location
selection, native period timetable, Gregorian/Hijri month and year selection,
custom ranges, CSV export and browser print/PDF, configurable native method,
Asr, high-latitude, calendar, Ramadan, custom angles and minute offsets,
explicit local preference save/load, an illustrative daylight journey,
additional native events, educational material, linked API and FAQ. Location
coordinates are not persisted. No mock times, no external geocoding, no new
backend endpoints, dependencies or infrastructure. Keep the homepage intact
apart from a dedicated planner navigation link.

Artwork: crop the right-hand image region of the owner-selected 1024 x 1536
mockup (not UI text) and encode a 438 x 220 WebP for the initial candidate.
Git blob 0b5d4b072ad99d92414c66effb3ccd9ca93b0b26, SHA-256
65fe38b416da3c66d4ffe778685fef159d4e1278b1d62bb6822f4d12a796ae6e.
This is low-resolution concept artwork, not a native high-resolution final
asset; a dedicated high-resolution source is required for visual closure.
Qur'anic excerpts use original English paraphrases, not an approved external
translation dataset. Religious authority and calendar confirmation gates
remain. Shareable URL settings and further visual polish remain deferred.
Require exact CI, actual screenshots at desktop/mobile, accessibility review,
owner visual approval and separate production authorization. No completion
claim is made for this unvalidated candidate.

## Post-foundation page refinement — first increment

Keep the owner-selected independent hero compositions, shared Horizon header,
and paper footer. Use the canonical Container and Section components in the
remaining equivalent page wrappers without changing their visual classes.
The homepage distinguishes the dedicated Prayer Times planner from the raw
monthly timetable JSON for its current calculation settings. The planner
opens with its own existing defaults; this increment does not transfer or
persist location coordinates across routes. Sunrise is explicitly a solar
event, not an obligatory prayer. The dedicated daily schedule labels the
next-day prayer separately from today's elapsed event. Native calculation
logic, API requests and religious release boundaries are unchanged.

Run exact candidate validation and inspect rendered pages before promotion.
Further visual refinements, including any new hero artwork, require a
separate reference-led acceptance step.
