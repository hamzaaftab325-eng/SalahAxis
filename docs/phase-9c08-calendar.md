# Islamic Calendar — dedicated presentation candidate

The existing repository has native calendar utilities and a Hijri prayer
timetable and conversion preview on the homepage, but no dedicated Islamic
Calendar route. Owner requested a calendar-first implementation. Add
/islamic-calendar without replacing the existing prayer timetable, conversion
preview or calculation APIs. The existing testing branch is the only candidate
branch; production promotion requires separate approval.

The month grid uses the native Hijri month API and its event records. Today
is the visitor's Gregorian civil date, converted using the selected convention.
Month/year navigation and date conversion use the same method. No new
calendar logic, source, authority claim or live moon-sighting data. Calculated
dates are not confirmations. Preserve the canonical masjid guidance and
the existing indexing restriction.

Reuse the ProductShell, ProductHeader, SiteFooter, preferences, Container,
Section, Surface, Field, Select, TextInput, DateInput, Feedback and Button.
New calendar-specific modules are the month grid, month navigation, converter
and native response adapter. Styles are scoped to the calendar shell.
Original lightweight SVG artwork is decorative, not astronomical evidence.
The lunar panel is hidden at narrow widths; the calendar remains usable.

The local environment cannot resolve GitHub and lacks the installed project
dependencies. Exact candidate preflight, production build, browser checks and
rendered screenshots must be obtained through CI. Before screenshots of a
dedicated calendar cannot exist because the route was absent. Existing
homepage and Prayer Times regression suites remain unchanged.

Browser acceptance covers the requested four widths in both appearances,
real native dates and events, year/month rollover, Today, keyboard movement,
bidirectional conversion and explicit loading/empty/unavailable UI. The
existing CI uploads screenshots in test-results. Test-only responses exercise
failure states; no fixture dates are rendered by production code.

## Calendar artwork and mobile viewport refinement

Owner requested original generated artwork and a calendar-first mobile view.
The two new original generated source images were 1672 × 941; offline
Lanczos 3840 × 2161 masters are upscaled, not native 4K. Web delivery uses
separately optimized 640 × 360 and 768 × 432 AVIF assets with Next Image
responsive sizing. The original lunar SVG remains in the existing shared
navigation preview so that Home and Prayer Times artwork is unchanged.
No production calendar arithmetic, data sources or authority claims change.

Collapse month/year and method controls by default at 540px and below.
Show the active convention in the toggle and keep the navigation visible.
Retain the 56px mobile day minimum height and readable Hijri/Gregorian
labels; add a check mark for selection and an underlined numeral for Today
alongside the existing event marker. Keep selected-day details directly
after the grid and hide the separate empty events card on narrow screens.
A reserved crescent accent appears beside the intro only at 360–540px.
The education illustration uses a distinct lazy-loaded image and retains
its visible non-sighting disclaimer. No new packages or shared styles.

Production returned HTTP 200 before editing; the local container cannot
resolve the live host or run the full browser suite. Previous candidate
CI passed 170 browser tests. New tests freeze a browser civil date to the
last day returned by the native month endpoint, then assert initial viewport
geometry and collapsed/expanded filters at 390 × 844 and 320 × 720 in
both appearances. The existing four-width screenshot matrix and functional
tests remain mandatory. Do not claim rendered acceptance before exact CI.
