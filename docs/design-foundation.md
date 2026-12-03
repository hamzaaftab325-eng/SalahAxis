# Shared product foundation

Home and Prayer Times consume the same site shell. Future product pages should
import the shared SiteHeader, SiteFooter and ProductShell from
`@/design/site-shell`, theme state from `@/design/site-theme`, and fields,
buttons and selects from `@/design/components`. Use DateInput, Surface,
SectionHeading and Feedback from `@/design/site-primitives`. The root layout
imports the global foundation stylesheet; do not import another route's CSS.

The site navigation is configured in `site-navigation.ts`. The surface and
navy header variants are intentional. Home discovery, artwork, API data state,
Prayer Times calculation preferences and timetable exports remain route-owned.

The location picker resides at `@/product/location-picker`. Location is not
persisted by the shared shell. The shared theme only persists explicit light or
dark preference; "Use system appearance" removes it. Countdown presentation
uses `@/design/product` and `@/product/countdown`.

Example:

```tsx
import { Field } from "@/design/components";
import { DateInput } from "@/design/site-primitives";

export function CalendarDateField() {
  return (
    <Field label="Gregorian date" id="calendar-date">
      <DateInput id="calendar-date" name="calendar-date" />
    </Field>
  );
}
```

Mobile day cards read the same native rows as the desktop and print timetable.
Only one presentation is visible at each screen width. Long schedules are
paginated in groups of fourteen days; CSV export retains all requested rows.

## Cross-route consistency

Production product routes use the same surface header, canonical navigation,
green footer and preference controls. Header variants remain available for
the design catalog. The shared gutter, section rhythm, heading scale, panel
padding and FAQ rows are defined in the design foundation. Hero artwork,
schedule density and editorial layouts remain route-specific.

Motion and theme preferences are shared across routes; the operating system's
reduced-motion preference is still respected. Authored JSX inline styles and
direct DOM style mutations are prohibited by lint. Framework-generated image
layout attributes and design-library animation internals are not authored
inline styles.

## Section geometry

Use `sa-page-section` on every ordinary content section. The shared section
padding is responsive (40–72px); do not add route-local outer section padding
or margins. Schedule panels retain their independent shared card padding.
Feature artwork and internal layout remain page-specific.

Use `FaqSection` from `@/design/site-shell` for the complete FAQ section, not
just the disclosure rows. Pass page-specific content and a methodology link.
Both production routes use the same width, grid columns, gaps, heading
treatment and mobile stacking. The cross-route browser test compares the FAQ
geometry and the padding of every ordinary section, with dedicated screenshots.

## Phase 9C: shared navigation and footer reference candidate

Adapt the Thatch navigation reference into the existing SiteHeader: compact
brand, five navigation items, a single primary action, two grouped image-led
mega menus, native disclosure and mobile stacking. Existing local artwork
is reused. Keep keyboard, Escape, search and theme behavior.

Adapt the supplied pushpin tear footer concept with the existing SiteFooter:
flow-based navigation and preferences above a CSS torn-paper edge, a
keyboard-operable decorative gold pin with two deterministic edge states,
and the large SalahAxis wordmark and existing legal notice below. No
canvas, animation loop, runtime CSS injection, fake subscription, social or
email details, or additional dependencies. Reduced-motion and site motion
settings govern transitions. All links remain available on mobile.

Both references are adapted, not pixel-for-pixel reproductions. Visual
approval and the exact candidate quality workflow are required before
production promotion. Existing shared design modules are retained rather
than introducing a parallel shadcn component library.

### Footer animation refinement

Keep the approved footer layout and navigation intact. A one-shot intersection
observer starts the upper content assembly and, when the paper enters view,
the pin drop, centre-out tear, fibre edge, flap reveal and wordmark print.
Each pin activation lifts and reseats the pin while interpolating between
the two existing deterministic tear shapes. The animation is a bounded CSS
adaptation of the reference, not its random canvas and pointer-driven engine.
The footer remains readable without JavaScript or motion, and the existing
site motion preference and operating-system reduced motion disable animation.
No new dependencies, inline style attributes or perpetual animation loops.

### Full-sheet tear correction

The previous 26px edge animation did not conceal the underlying footer.
Replace it with a full lower-poster overlay in the same ink as the upper
footer. The intact overlay covers the paper and wordmark, then a 35-point
ridge moves from the centre outward to uncover the paper after the pin
lands. A fibre rim, shaded flaps and a pin shadow add depth. Preserve the
existing flow-based links and preferences; decorative layers do not receive
pointer events. Without JavaScript or with motion disabled the final footer
is immediately visible. Browser evidence includes the intact, tearing and
revealed states. Two deterministic ridges replace the reference's random
geometry; no canvas, dependencies or authored inline styles are introduced.

### Approved compact poster footer

Use the approved compact HTML composition: brand column, four navigation
columns, legal notice above the paper, a large gold pin and a wordmark with
an arch and crescent. Remove both curled flaps and decorative bottom text.
The paper ends at the footer boundary. Reuse the existing site landscape
asset and semantic emerald token rather than embedding unverified raster
images from the prototype. A local original geometric SVG pattern supplies
the emerald sheet texture. Existing links and preference controls are
preserved; no fake social accounts, preview toolbar, or newsletter.

### Approved poster asset and curve fidelity

The approved SalahAxis-Footer-Compact.html prototype is now the source of
the footer's original 101-point ridge, intact sheet and centre-out keyframe.
Use the two embedded WebP artworks byte-for-byte, stored locally under
public/brand. They are the approved prototype's decorative concept-art
crops, not a photograph or a location claim. The shared landscape used by
the closing CTA is no longer used in the footer. The artwork is anchored
to the bottom corners, with a soft top mask to hide the pre-existing
paper-edge fragments in the crops. Keep the centre cream, add subtle
paper grain, and increase the lower panel to 320-510px on desktop,
310px on tablet and 270px on small mobile. No curls or extra bottom spacer.
Replay retains the exact approved ridge rather than changing the silhouette.
The original screenshot is the visual reference, not a pixel-identical
acceptance claim after the requested height change.

Prototype asset Git blob hashes:

- footer-mosque.webp: 7253141d4f1360143f7cad1f5a2f17761486d0ca
- footer-mountains.webp: 60cd9a871198098152e7e6523586735cd939c298

### Horizon navigation (approved prototype 05)

The shared SiteHeader now uses the approved Horizon layout: a 78px cream
masthead, separated navigation, squared gold action and three disclosure
groups (Tools, For developers, About & help). The full-width mega panel
places a contextual art card on the left and descriptive rows on the
right. Pointer entry and keyboard focus update the preview and Explore
destination. Existing local artwork and a reusable inline SVG instrument
replace the prototype's embedded image crops. Native details preserve
keyboard access and Escape dismissal; mobile uses the same navigation
tree and hides the decorative preview. Search and theme controls retain
their existing behavior. No additional packages, authored inline styles,
new routes or footer changes. Catalog and production pages share the
implementation. Verify both page routes, all groups and reduced motion
before production promotion.

## Phase 9C.04 — Layout and visual hierarchy

Page-specific heroes remain independent. Begin with a value-preserving
token migration, not a visual redesign. Use `sa-container` in new content
and retain the shared header/footer container selector. The existing Grid
and Stack components in layouts.tsx remain canonical. Reuse the existing
section and surface primitives; consolidate further only after checking
their consumers and visual contracts.

First increment: combine the root token declarations; use relative text
roles for equivalent pixel font sizes and the existing four-point spacing
tokens for matching single-value declarations. Preserve nonmatching
dimensions, hero display sizes, print typography, navigation and footer
animation geometry. The common card and schedule panel surface rules
are grouped while their individual padding remains independent.

The home and prayer pages use the canonical container class, with the
closing and print exceptions retained. Extend cross-route geometry
coverage to 1920px as well as 320, 390, 768 and 1440px. This increment is
not a full 9C.04 completion claim: semantic section variants, further
primitive consolidation, technical-page migration, accessibility and
rendered visual comparison remain separate acceptance tasks.

### Phase 9C.04 — Shared layout primitives

Production and studio headings and surfaces share their implementations in
layouts.tsx. The heading retains its studio label and description placement
and its product eyebrow, description and action placement. Product surfaces
retain their div and card styling; studio surfaces retain semantic articles
and tone variants. site-primitives.tsx re-exports the shared components.
The approved header, footer and hero composition remain unchanged.

Eight earlier identical declarations are removed because their exact
selector and property/value repeat later at the same top-level cascade
scope. Differing values, media queries, animation rules and intentional
layout overrides remain separate pending computed-style evidence.

### Phase 9C.04 — Typography, layout variants and cascade cleanup

Use shared relative type roles for body, labels, UI, lead and card text.
Existing fluid type keeps its viewport coefficient and relative min/max
bounds. Print timetable typography remains an explicit exception. The
catalog's smallest labels now use the 12px-equivalent role. Existing
header, footer and page hero compositions remain distinct.

Container (standard/narrow), Section (compact/standard/spacious), Cluster,
Split, Grid and Stack are defined in layouts.tsx. Narrow reading width
is capped at 760px. Use these components rather than creating independent
wrappers. Shared type utilities and prose measure are available in
product-shell.css. The catalog demonstrates actual variants and the
browser test checks their spacing, desktop/mobile column counts and
relative type at a doubled root font size.

Homepage cleanup removes 64 earlier declarations superseded by later
unconditional declarations with the exact same selector/property and
normal priority. Empty rules left by the cleanup are removed. Do not
remove media-specific, print, animation, artwork or hero composition
rules based on line counts alone. The new static test parses shared and
product stylesheets and rejects fixed-pixel screen font sizes.

Scope: shared foundation, Homepage, Prayer Times and catalog primitives.
Technical page styles and the final rendered visual/accessibility audit
remain later milestones. Validation of the exact revision is required
before marking these tasks complete.

### Phase 9C.04 — Technical route migration

API Explorer, Service Status and Data Notices use TechnicalShell,
which composes the existing ProductShell, Horizon header, animated
footer and shared appearance/motion preferences. Keep independent
page introductions and the API viewer's suspense boundary. Reuse
Container, Section, Stack, Cluster, Grid, Surface and shared controls.
Both technical JSON presentations use sa-code-panel. The legal
reading route uses the narrow container and readable prose.

Replace the retired standalone viewer shell and status presentation
with route-only composition rules. Preserve the native request
allowlist, response parsing, refresh and clipboard logic, all status
provenance fields, legal notice text, URLs and release restrictions.
Extend the typography test to both technical stylesheets and add
responsive/theme regression coverage for all three routes. Verify
the exact candidate before production authorization; no visual or
accessibility certification is implied by this migration.

Retire six unprefixed legacy layout selectors from globals.css after
checking the frontend JSX and stylesheet consumers. Keep the calendar
notice, global focus and document defaults. The technical typography
and JSON rules belong to the shared product foundation.

### Phase 9C.04 — Complete foundation reference

The catalog exposes all fourteen typography roles (including the product
heading), all eleven four-point spacing tokens, standard and narrow reading
containers, compact/standard/spacious sections, two/three/four-column grids,
stack and cluster gaps, split layouts, product surfaces and section headings.
The grid collapses to two columns at 850px where applicable, and to one at
640px. Use the theme controls to inspect the same components in both themes.

Use the actual shared components rather than copying catalog markup. The
technical reference includes a read-only example endpoint, focusable JSON
region and textual status badges. The example JSON and status states are
explicitly illustrative. Production requests, health parsing and legal notices
remain owned by their routes.

Typography is relative to root text size; fluid display sizes retain relative
bounds. Use heading elements according to document hierarchy, not visual size.
Keep keyboard focus visible, associate fields with labels and error text, and
preserve reduced-motion behavior. Never rely on color alone for status.

| Token family                                    | Role                                       |
| ----------------------------------------------- | ------------------------------------------ |
| text-label, text-xs, text-sm, text-ui           | Labels, metadata, secondary and UI         |
| text-base, text-lead, text-lg                   | Body, lead and emphasis                    |
| text-xl, text-card, text-subheading, text-title | Small heading and title roles              |
| text-heading, text-display, site-heading        | Fluid headings; route heroes stay distinct |
| space-1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24       | 4–96px spacing                             |

All tokens use the `--sa-` prefix. The shared source of truth is tokens.css;
layouts.tsx supplies the components, and foundation.css imports their styles.
Studio-only specimens belong in studio.css, not a production route stylesheet.
