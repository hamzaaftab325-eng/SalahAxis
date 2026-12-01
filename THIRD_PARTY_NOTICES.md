# Third-party notices

## Geographic data (Phase 04)

The following notices apply to the geographic data, not to SalahAxis's original
calculation software. The limited Phase 07 production release enables independent geographic and
calculated calendar services; religious authority confirmation is not claimed.

### Timezone boundaries

Source: [Timezone Boundary Builder 2026f](https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f).
Contains data from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
The boundary database and the SalahAxis adapted boundary database are available
under the [Open Database License (ODbL) 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
SalahAxis splits polygons into lossless compressed files, builds a spatial cell
index and generates a checksum manifest. No coordinate simplification is used.
The upstream generator code is MIT-licensed; it is not incorporated here.

### Cities

Source: [GeoNames](https://www.geonames.org/export/), cities500 snapshot
2026-12-01, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
SalahAxis selects fields, normalizes primary and ASCII names, creates a name
index and compresses its own derived city database. The source and adapted city
data are provided without warranty. The source data license remains CC BY 4.0.

### Civil time

SalahAxis uses checksum-pinned IANA 2026f civil rules independently of the
Node.js/ICU runtime tzdb. The
[IANA tzdb license](https://data.iana.org/time-zones/tzdb-2026f/LICENSE)
places most tz code and data in the public domain, with specified BSD exceptions.
The runtime's own Node.js, ICU and other third-party notices apply to its
distribution. The pinned 2026f rule data and applicable license are staged
together; see [the rule release record](docs/phase-04-rule-release.json).

## Software dependencies

Next.js, React, TypeScript and other packages retain their original licenses.
See [dependency and data licensing review](docs/phase-04-licensing.md).
Keep all applicable copyright, license and notice files with redistributed
software. No dependency is relicensed by this notice.

Published mathematical references and AlAdhan API documentation are research
references only; no AlAdhan source code or runtime dependency is included.
No third-party religious content or audio recordings are distributed.

## Access and release

See [data licensing and release policy](docs/phase-04-licensing.md).
Before enabling any public geographic output, the exact adapted boundary database
must be offered free of charge in machine-readable form, with an unrestricted,
version-specific download link and these notices. The [verified data-only prerelease](https://github.com/hamzaaftab325-eng/SalahAxis/releases/tag/geography-data-2026f-20261201) offers both adapted archives and the original GeoNames snapshot at no charge.
The release was anonymously downloaded and checksum-verified in workflow 46564059136. No additional restrictions may override recipients' data license rights.
Public coordinate and supported city calculations are enabled; external
address geocoding remains production gated.

## Calendar data (Phase 05)

The approved internal calendar source is derived from Unicode ICU 78.3 islamic-umalqura
calendar data, not an independently certified Saudi authority release. See the
[ICU license and applicable notices](licenses/icu-calendar.txt) and
[calendar source review](docs/phase-05-sources.md). The original month-length values are retained in data/calendar/uaq-month-lengths.json;
the generated snapshot and full license are staged together. Unicode-3.0 and
applicable historical ICU notices are retained. HJCoSA and Diyanet data are not distributed. Mathematical Hijri and Umm al-Qura calculated services are enabled;
confirmed religious dates and other methods remain gated.

## Islamic content research (Phase 06)

No religious names dataset or audio binary is shipped. The research candidate
from NumroQ is advertised as CC BY 4.0; attribution: NumroQ, The 99 Names of
Allah (2026), https://numroq.com/reference/99-names-of-allah. Research selected
four text fields and normalized Unicode; no numerology. Audio candidate:
Beautiful adhan.ogg, Adam-synagda, CC0 1.0, source revision 819725347 at
https://commons.wikimedia.org/w/index.php?title=File:Beautiful_adhan.ogg&oldid=819725347.
Research converted full decoded PCM to MP3 without trimming. See the pinned
[content research evidence](docs/phase-06-content-evidence.json) and
[source review](docs/phase-06-sources.md). Neither declared license nor green
structural tests constitute qualified religious review or proof of upstream
rights. Public release remains gated. No FFmpeg runtime dependency.

## Phase 08 design dependencies

The original SVG identity and locally authored Lottie JSON are SalahAxis
artwork. Manrope and Noto Sans Arabic use OFL; GSAP uses its own standard
license, not MIT. Lenis, Lottie and Tailwind retain their upstream licenses.
Exact installed package declarations and available notice files are captured
by scripts/design/license-evidence.mjs. Review that evidence before release;
do not imply that free use eliminates license obligations. Axe is a test-only
accessibility tool, not a public application dependency.
