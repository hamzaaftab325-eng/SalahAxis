# Phase 9C.10 — Dedicated Hijri Date Converter candidate

Owner-approved lunar-inspired design is implemented at /hijri-converter.
The existing Islamic Calendar embedded converter remains unchanged. The
shared navigation, search resources and footer include the new page.

The dedicated workspace uses existing native gToH and hToG API endpoints
and the shared response adapter. Only reviewed Umm al-Qura (ICU-derived
1300–1600 AH table) and Mathematical Hijri are exposed. No fallback
convention, invented dates or claims of local confirmation. Today uses
the visitor's Gregorian civil date. Reverse conversion fills the input
from the actual result; changing direction, date or method aborts the
in-flight request and clears stale results. No new calculation logic.
Canonical local masjid guidance and noindex remain in place.

Three original generated editorial artworks, 1672 x 941 source
resolution, were exported at 3840 x 2160 via Lanczos and optimized AVIF.
These are upscaled exports, not native 4K renders or live observations.
All three Git blob hashes are verified. Total asset bytes: 651731.
No externally hosted runtime artwork or new dependencies.

Acceptance requires exact CI format, lint, strict typecheck, build,
unit and browser checks. New browser coverage includes reverse conversion,
method changes, out-of-range dates, errors and responsive screenshots
at 320, 390, 768 and 1440 pixels in light and dark appearances. Physical
visual acceptance remains separate. Production promotion requires the
validated revision and owner approval.
