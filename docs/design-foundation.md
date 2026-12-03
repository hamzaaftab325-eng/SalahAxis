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
