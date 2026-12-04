# Phase 9C.06 — Homepage refinement candidate

Approved reference: owner-provided full-page homepage image and section-by-section
Codex brief dated 2026-12-04. Base a6ff623 (validated Phase 9C.05).

- Header and hero markup, artwork, typography rules, shared design files,
  metadata, native API and dedicated Prayer Times page remain protected.
- Align six event cards; only the ring shows the running countdown. Pending
  and error have neutral placeholders, and actual unavailable events are
  explicitly labeled. Next-day Fajr retains today's displayed time.
- Retain four existing controls, existing city selection, native requests,
  timetable destinations, and local-masjid guidance.
- Keep the asymmetric Qibla and Solar Journey cards and three compact links.
- Use a restrained decorative astronomical SVG, not a scientific chart.
  Retain the three methodology principles and the actual source/status links.
- Replace the homepage JSON console with the real GET /v1/methods endpoint
  and a deep link to the existing API Explorer. No fabricated response.
- Keep the five FAQs and shared footer. Use a single closing CTA.
- Use the compact existing section-density token on the homepage only;
  protect shared geometry and preserve default spacing on Prayer Times.

Validation: existing tests plus presentation-state unit tests, browser
alignment, loading/failure/retry and 1440/768/390 screenshot checks.
Native city switching remains covered by the existing homepage test.
Next-day Fajr is covered by a deterministic presentation unit test and a
browser test that requests a genuine native calculation at an explicit UTC
instant after Isha.

Approval boundary: candidate changes are prepared for review only. Do not
update any branch or deploy until owner approval. Required format, lint,
strict typecheck, unit, browser, performance and screenshot comparisons
remain to be executed against this exact candidate. Do not present historical
9C.05 results as evidence of this refinement.
