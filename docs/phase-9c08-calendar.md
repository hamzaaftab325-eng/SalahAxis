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
