# Homepage final polish — review candidate

Base ee3d7a4 is the verified live Phase 9C.06 revision. The approved scope
protects the header, hero and entire shared footer, including the decorative
paper, pin, artwork, wordmark, replay and reduced-motion behavior.

Only the countdown caption and interior typography change. The circle now
accepts an optional caption; the homepage selects "Time remaining". Other
callers retain the existing default. Tighten line height and name sizing,
with compact interior typography for the narrower desktop grid. Preserve
the ring diameter, native time data, six event cards and controls.

Evidence: isolated Chromium reproduction of the existing ring markup and
CSS used the system font fallback and synthetic display labels only. It
reproduced caption overlap. The shortened caption and adjusted spacing
cleared the ring at 1440, 768 and 390 pixels, including Maghrib and loading
or unavailable labels. This is not a full live-site rendering or native
calculation test. The current environment could not resolve the live domain
or install the authenticated project's dependencies. No new footer
reference image was available in this turn; do not change footer artwork
based on an assumed reference. No other visual defect was reproduced.

The new browser tests request genuine native Maghrib data and measure text
clearance against the inner circle. They capture countdown and footer
screenshots in both themes at the requested widths and verify reduced-motion
pin behavior and legal text/wordmark bounds. Existing city switching,
keyboard, loading/error/retry, accessibility and performance tests remain
mandatory. The existing workflow 183 quality artifact contains the earlier
full-page screenshots; full browser verification and screenshot comparison
of this candidate are pending.

No branch update or deployment before explicit owner approval. This
candidate is not production certified.
