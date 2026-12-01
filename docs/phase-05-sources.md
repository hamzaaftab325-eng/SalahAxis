# Phase 05 Part 5.02 — Calendar source review

Reviewed 2026-12-01. The master plan requires acquisition, date-range and
licensing review of UAQ, HJCoSA and DIYANET before implementation. This is
research evidence; the owner subsequently authorized the ICU-derived UAQ
candidate for internal engineering, not a public production release.

## Mathematical milestone

Part 5.01 candidate 8935c9d passed all three jobs in
https://github.com/hamzaaftab325-eng/SalahAxis/actions/runs/46599995873.
Node 24.22.3 / ICU 78.3: 109,938 supported Gregorian days, 109,938 forward
and 109,938 reverse matches, 3,722 month transitions, 113 leap-year
transitions, zero mismatches. No moon-sighting or authority validation claim.

## UAQ — approved internal dataset candidate

- Source: https://github.com/unicode-org/icu/tree/release-78.3
- Calendar source: https://github.com/unicode-org/icu/blob/release-78.3/icu4c/source/i18n/islamcal.cpp
- Calendar Git blob: e847ac28c894cca1ba0ef3e14765d5f8edb7666a.
- Node v24.22.3 vendors the identical calendar source blob:
  https://github.com/nodejs/node/blob/v24.22.3/deps/icu-small/source/i18n/islamcal.cpp
- License: https://github.com/unicode-org/icu/blob/release-78.3/LICENSE
  (blob 5a2eda629500c36c75377c1d693d8b584fcf40e6), Unicode-3.0,
  with historical IBM/ICU notices. Preserve applicable copyright and
  permission notices with any future distributed table; do not imply endorsement.
- Source-defined table years: 1300–1600 AH. The source uses civil arithmetic
  outside those years; fallback must never be presented as UAQ table data.
- The research script extracts month starts from the pinned runtime only,
  checks daily progression and 29/30-day month lengths and reports coverage
  and a content hash. It does not ship or publish the full table.
- Official authority: https://www.ummulqura.org.sa/ . ICU data is not a
  verified direct KACST release, and parity with the official site is not
  established by extracting ICU's own output. Compare permitted samples and
  restrict product coverage to approved dates before release.
- Owner authorized proceeding with the ICU-derived candidate. The exact
  snapshot is pinned in phase-05-uaq-release.json; independent authority
  comparison remains pending. No new package or runtime service.

## HJCoSA — blocked pending source and rights

The reference library describes an adjusted UAQ calendar, incorporating
reported Saudi authority decisions for Muharram, Ramadan, Shawwal and Dhu
al-Hijjah: https://1x.ax/islamic-network/libraries/calendar .
The historical compilation at
https://webspace.science.uu.nl/~gent0113/islam/ummalqura_adjust.htm
documents some announced dates and missing entries. It is not a complete,
verified, licensed month-start snapshot. The reference library's Apache
software license does not by itself establish rights to third-party source
data. Do not copy its implementation or extract its tables. Obtain a
licensed compilation and validate actual contiguous coverage, or an approved
authority announcement dataset with explicit gaps. Future unannounced
adjustments cannot be known. No HJCoSA date-range claim or fallback.

## DIYANET — blocked pending source and rights

- Official reference: https://vakithesaplama.diyanet.gov.tr/
- Historical research converter:
  https://webspace.science.uu.nl/~gent0113/islam/diyanetcalendar_converter.htm
  explicitly documents 1900-05-01 through 2028-01-26 (1 Muharram 1318 AH
  through 29 Shaban 1449 AH). That is the reference's advertised range,
  not an acquired and verified SalahAxis dataset.
- The research converter identifies Diyanet as its source and carries a
  copyright notice. An explicit right to redistribute its underlying data
  has not been established.
- Official data contact:
  https://vakithesaplama.diyanet.gov.tr/geribildirim.php
  (vakithesaplama@diyanet.gov.tr / vakit@diyanet.gov.tr).
  Ask for month-start data, version, supported dates, updates and permission
  for redistribution, adaptation, and commercial/noncommercial use.
- A third-party CC BY 4.0 Diyanet-aligned candidate is advertised at
  https://time.bumba.tr/en/developers/ . Its authority provenance, full
  coverage and exact agreement with official month starts are not verified.
  It must not silently replace the official method.
- No Diyanet table acquired for production; no fallback under the name.

## Release controls

Keep each source separate, preserve hashes, version, license and date
bounds. Part 5.02 remains open for the two blocked methods until eligible sources
or explicit method exclusions are approved. All unapproved methods remain unavailable;
no bulk AlAdhan or government-site requests, no paid service, no new hosting,
no production push. Part 5.03 may implement bounded generic table conversion
only after the relevant source decision; test fixtures must be synthetic
or permitted and labeled. No future calculated date is an official
moon-sighting announcement.

## Further source checks

Diyanet's official 2026 calendar (https://vakithesaplama.diyanet.gov.tr/dinigunler.php?yil=2026)
shows a distinct Ramadan start from the UAQ civil calendar and explicitly
reserves rights. Saat Tarih advertises CC BY 4.0 on its own Diyanet-aligned
data at https://time.bumba.tr/en/developers/ but the JSON endpoint could not
be retrieved during this review. The claimed alignment is not proof of
source equivalence or authority provenance. No data were imported.

## Owner-approved Option 2

The owner approved the two-method engineering scope and production integration.
The Unicode ICU month-length data and full associated license are retained in
this repository; the generated month table must reproduce the previously
audited checksum. HJCoSA and DIYANET are explicitly deferred. Public
calculation availability and authoritative religious certification remain gated.
