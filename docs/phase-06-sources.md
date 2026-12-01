# Phase 06 — API contract and Islamic content source review

Reviewed 2026-12-01. Research only: no reference calculation or content API
requests, copied implementation, unapproved text, or audio distribution.

## Part 6.03 — reference inventory

The official Qibla documentation at https://aladhan.com/qibla-api describes
two GET routes relative to /v1:

- /qibla/{latitude}/{longitude}: numeric coordinates and direction in a JSON
  response containing code, status and data.
- /qibla/{latitude}/{longitude}/compass: image/png response marking the Qibla.
- The documentation mentions gzip and zstd response compression negotiation.

The official Asma al-Husna documentation page
https://aladhan.com/asma-al-husna-api was reachable, but its embedded
documentation did not expose operation details in the retrieved page.
The OpenAPI YAML documentation URLs could not be retrieved during this review.
Previously identified collection and single-name routes /asmaAlHusna and
/asmaAlHusna/{number} remain provisional until the exact official schema
is retrieved. Secondary corroboration:
https://documenter.getpostman.com/view/9793048/2sB3BEoqSD.

### Native contract proposal (Phase 07 decision, not public endpoints)

Preserve the coordinate and direction fields for successful Qibla results.
Report true-north reference, spherical model and engine provenance in our
native contract. Validate finite coordinates; reject malformed parameters
with a client error. Undefined bearings must be explicit unavailable
results, not a numeric zero. A compass image is a static representation
of the numeric true bearing, not a device orientation reading; generate
it independently with bounded dimensions and no remote images or fonts.
The reference uses PNG; an SVG alternative would be a separate contract
decision, not silently equivalent.

Asma records: integer number 1–99, Arabic name, transliteration, and an
approved English meaning. Include the source/version in native metadata.
Collection and single-name retrieval use identical immutable records.
Reject malformed numbers and do not silently substitute missing content.
Exact reference JSON envelope, translation nesting and error responses
remain to be confirmed. Public API routing belongs to Phase 07.

## Part 6.04 — content sources

1. NumroQ: https://numroq.com/reference/99-names-of-allah
   Search-index evidence advertises its table as CC BY 4.0, including Arabic,
   transliteration and English meanings. Direct retrieval failed. Verify
   the complete original table, license scope, attribution and translation
   provenance before importing. Do not import its numerology fields.
2. Muslim Data for Flutter:
   https://github.com/my-prayers/muslim-data-flutter
   README explicitly advertises the 99 names with translations; repository
   LICENSE is Apache-2.0 (blob ee03e3ba6fcf2aa9f93e3271546b94dc204a0c72).
   Database asset assets/db/muslim_db_v2.7.0.db, blob
   19fd1e4a407a2820d946d45a8fce9336e92326ed, 28,770,304 bytes.
   Do not ship or depend on this database. A downstream attribution document
   https://github.com/UmmahLibrary/ummah-library/blob/main/packages/data/ATTRIBUTION.md
   describes extracting name and name_translation records from it, but notes
   English wording review remains pending. Verify primary translation source
   and data-specific rights before extracting. A repository software license
   alone does not prove permission for inherited translations.
3. House of Islam: https://developers.thehouseofislam.com/downloads and
   https://developers.thehouseofislam.com/terms advertise free datasets and
   personal/commercial use with attribution. Direct terms retrieval failed.
   Verify redistribution (including serving via our own API) and upstream
   translation rights before using.
4. Islamic Relief: https://islamic-relief.org/99-names-of-allah-al-asma-ul-husna/
   is a useful independent comparison reference; not an approved source for
   bulk redistribution.
5. Exclude https://github.com/uthumany/asma-al-husna-api because its README
   identifies AlAdhan API extraction as the data source.

Traditional lists and translations may differ. Numbering identifies the
chosen reviewed edition, not a universal canonical ordering. Review all
entries with qualified religious/language expertise; do not describe a
structural validation as religious certification.

A content loader is introduced independently of any dataset. It accepts
only bytes matching a caller-supplied SHA-256 and explicit approved-source
metadata. A missing approved snapshot reports unavailable. Checks validate
99 sequential numbers, NFC Arabic, absence of control/bidi override
characters, nonblank translations and transliterations, and duplicate
Arabic labels after removing combining marks. The synthetic fixtures
are test-only and are not religious content. A hash and approval flag
are integrity/configuration controls, not proof of rights or expert review.
No actual religious names are shipped by this candidate.

## Part 6.05 — preliminary audio candidates

Wikimedia Commons describes Beautiful adhan.ogg as own work, CC0:
https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg
and AzaanMaahur.ogg as own work, CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:AzaanMaahur.ogg.
These are leads only, not approved assets. Inspect original file pages,
performer/recordist authority, actual recording content, license and
attribution, media integrity, browser compatibility and hosting limits.
Do not use recordings merely copied from YouTube or assume the traditional
Adhan wording makes modern recordings public domain.

## Additional pinned candidate research (2026-12-01)

- Suleeyman/api-esmaul-husna has a 99-record JSON dataset in commit
  00b26f0a79498e74882853ee2090d745839290f5; MIT license copyright 2026
  Suleyman. The file contains Arabic, diacritics, transliterations and
  English meanings. Translation authorship and upstream rights are not
  independently verified. The source's own README invites corrections.
  Audit only; no extraction into production until provenance and qualified
  content review are approved.
- Exclude muntasimulhaque/ninetynine: its README explicitly excludes
  religious text from its MIT code grant. OpenArabic.org applies CC
  BY-NC-SA 4.0; not selected for a potentially commercial platform.
- Beautiful adhan.ogg: Wikimedia file page revision 819725347 records
  uploader Adam-synagda, own work, CC0, 29 April 2022, Ogg Vorbis,
  1,229,032 bytes, 154.018 seconds, SHA-1 a1fa4fd942401922c5c3301816384aae86956522.
  This is specific recorded-media permission evidence, not verified
  reciter identity or a qualified listening review. Retain credit even
  though CC0 does not require attribution. Do not infer a mosque, reciter
  or Fajr variant. Audio remains a candidate.
- The manifest in phase-06-content-candidates.json pins the research
  inputs. The isolated CI audit downloads them into temporary storage,
  checks source identities, reports data issues, decodes audio and tests
  user-initiated playback in Chromium. Only aggregate reports are retained;
  no source content is published or incorporated into the runtime.

Direct inspection of the pinned names blob found 99 numbered records, 96
missing English meanings, six missing vocalized Arabic labels and four
Arabic normalization/control-character issues. This candidate is rejected;
no missing content is invented. In research run 46627308119, the downloads
and source identity assertions succeeded, but the runner lacked ffprobe.
The subsequent workflow installs FFmpeg solely in the research runner.
No FFmpeg dependency is added to the application or production host.

## Duration discrepancy and content follow-up

Successful research run 46627599729 preserved aggregate evidence only.
The source Ogg SHA-256 is
35fe06b08fe80505c550c33fed8a783fa9901ddc81ac884958b4be048f5b2a79.
FFmpeg reported 154.017959 seconds; both Chromium viewport tests reported
87.502358 seconds. The prior test only proved playback started; it did
not prove full duration. The revised research gate inventories logical
Ogg stream serials, decodes all PCM samples, checks the decoded duration
against the pinned source, encodes a continuous MP3 without trimming,
and checks decoded output duration. Browser tests use local HTTP byte
ranges and play from start to ended at 4x, with a strict duration check.
Do not infer the cause before actual evidence. No derived media is shipped.
CC0 permits adaptation; retain creator credit and disclose conversion.
Qualified listening, reciter/rights confirmation and physical-device
coverage are separate gates.

A further names candidate, anno143/99-Names-of-Allah-Asma-ul-Husna-JSON-Dataset
(commit 565c131f8d5f578185e86afa6bed58e642c8c221, file blob
3253110b619fb2deb0e0808fbbd2c41a5fa35ccf), passed direct inspection of
99 sequential records, unique Arabic labels and nonblank normalized Arabic,
transliteration and English meaning fields. The README permits personal
and commercial project use with links, and documents revised English
meanings. However its upstream KabDeveloper/99-Names-Of-Allah has no
explicit license and lists multiple modern websites as references.
The derivative's grant cannot independently establish rights to inherited
wording. Do not import until the selected fields' provenance and permission
are clarified. Exclude unrelated French/Urdu text and descriptions from
initial scope. Qualified review remains mandatory for disputed content.

The secondary Postman documentation confirms both Asma routes, and the
Aladhan.py documentation describes name, transliteration, number and
English meaning; its data class documents the en.meaning nesting. These
corroborate the native contract proposal. Exact official OpenAPI envelope
and error responses remain unverified; record as Phase 07 compatibility
review rather than claiming exact parity. No reference API calls made.

Next external evidence: a source-specific redistribution grant for the
99 names' selected fields (or a newly authored/licensed edition with
qualified review), and a qualified reviewer for both names and audio.
No approval or public production release is implied by a green research job.

## Verified audio resolution

Research run 46629374129, exact commit 1d96437890af3341ef580680ed72606b21f285ca,
passed all research steps. The original contains one Ogg logical stream,
153 pages, final granule 6792192. Full original and MP3 decoded PCM durations
are both 154.01795918367347 seconds. The original HTTP byte-range response
also reports 154.017959 seconds in Chromium, unlike the earlier mocked
response. Both viewport tests play the MP3 from zero to ended at 4x with
no reported audio errors. Normalized MP3: 2,465,166 bytes, SHA-256
5fe730297099bc6d27b2a2ebee6ba4e02ef63e328e133533add2815d26ca75cc.
This is a technical resolution, not a listening review or a real-device
certification. No binary is distributed.

## Open-content alternatives

NumroQ's table explicitly advertises CC BY 4.0 reuse with credit and link.
The pinned Wikipedia article revision 1364101871 explicitly displays
CC BY-SA 4.0 in the article footer. Review only the numbered Arabic,
romanization and English meaning columns of the traditional list;
exclude external media, other fields and any numerological claims.
Wikipedia is a secondary compilation, not a religious authority.
Retain its permanent revision, contributors/history link, applicable
license, and modification notices if later approved. Any derived
share-alike dataset must remain separately licensed. This does not
license SalahAxis's independent engine under the content license.
The research workflow records fetch failures explicitly, source hashes,
structural issues and candidate hashes only; it does not approve or
publish either dataset. Qualified review and source selection remain
required. A green workflow means evidence was produced, not that a
source was necessarily reachable or valid.

## Preferred names candidate retrieved

Run 46629982829 retrieved the NumroQ table with a visible license marker,
99 sequential records, 99 unique normalized Arabic labels and no detected
missing/unsafe fields. The exact 10,137-byte text-only candidate is pinned
in phase-06-content-evidence.json. The next validation exercises the actual
engine's structural validator without marking the data approved, and checks
all 99 Arabic rows in a research-only Chromium RTL layout. The Wikipedia
source was retrieved but ambiguous table selection failed; do not select
it automatically. The NumroQ table contains numerological material outside
our scope; none of those fields are used. Obtain qualified approval of the
chosen list and each Arabic spelling, transliteration and English gloss;
verify translator provenance, confirm the source-specific grant and retain
CC BY 4.0 attribution with the exact approved snapshot. If corrections are
required, pin and re-review the modified edition. Audio requires a qualified
full listening review and creator/performer authority confirmation. These
are real external review gates, not automated approvals.
