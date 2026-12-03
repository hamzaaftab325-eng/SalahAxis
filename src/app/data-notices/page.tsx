import Link from "next/link";
import { Container, Section } from "@/design/layouts";
import { TechnicalShell } from "@/design/technical-shell";

const dataRelease =
  "https://github.com/hamzaaftab325-eng/SalahAxis/releases/tag/geography-data-2026f-20261201";

export default function DataNotices() {
  return (
    <TechnicalShell
      activePath="/data-notices"
      titleId="data-title"
      year={new Date().getUTCFullYear()}
    >
      <Container width="narrow">
        <Section aria-labelledby="data-title">
          <div className="sa-technical-heading">
            <p className="lp-eyebrow">Transparency / Sources and licensing</p>
            <h1 id="data-title" tabIndex={-1}>
              Data and content notices
            </h1>
          </div>
          <div className="sa-prose sa-notices">
            <p>
              SalahAxis uses independently developed calculation software. The
              following third-party data is available as a data-only prerelease.
              Public coordinate and supported city calculations are enabled in
              the limited engineering release; external address geocoding
              remains gated.
            </p>
            <h2>Timezone boundaries</h2>
            <p>
              <a href="https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f">
                Timezone Boundary Builder 2026f
              </a>
              , derived from{" "}
              <a href="https://www.openstreetmap.org/copyright">
                © OpenStreetMap contributors
              </a>
              . The adapted boundary database is licensed under{" "}
              <a href="https://opendatacommons.org/licenses/odbl/1-0/">
                ODbL 1.0
              </a>
              . SalahAxis partitions and compresses the data without simplifying
              the coordinates.
            </p>
            <h2>City data</h2>
            <p>
              <a href="https://www.geonames.org/export/">GeoNames</a>, cities500
              snapshot dated December 1, 2026, under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              . SalahAxis selects fields and normalizes names for an offline
              index.
            </p>
            <h2>Civil time</h2>
            <p>
              <a href="https://www.iana.org/time-zones">IANA timezone data</a>{" "}
              is provided by the pinned 2026f rules and the runtime. Geographic
              data is provided without warranty.
            </p>
            <h2>Calendar data</h2>
            <p>
              The Umm al-Qura candidate is derived from{" "}
              <a href="https://github.com/unicode-org/icu/tree/release-78.3">
                Unicode ICU 78.3
              </a>{" "}
              under the{" "}
              <a href="https://github.com/unicode-org/icu/blob/release-78.3/LICENSE">
                Unicode-3.0 license and applicable notices
              </a>
              . Copyright © 2016–2025 Unicode, Inc.; historical IBM/ICU notices
              apply. The internal static snapshot covers 1300–1600 AH. This does
              not constitute Saudi authority certification. HJCoSA and Diyanet
              are deferred; no data for those methods is distributed.
            </p>
            <h2>Islamic content research</h2>
            <p>
              The names candidate is based on the table at{" "}
              <a href="https://numroq.com/reference/99-names-of-allah">
                NumroQ
              </a>
              , advertised under{" "}
              <a href="https://creativecommons.org/licenses/by/4.0/">
                CC BY 4.0
              </a>
              . Only the name, number, transliteration and English meaning
              fields were assessed. Numerology fields are excluded.
            </p>
            <p>
              The Adhan candidate is{" "}
              <a href="https://commons.wikimedia.org/w/index.php?title=File:Beautiful_adhan.ogg&oldid=819725347">
                Beautiful adhan.ogg
              </a>
              , credited to Adam-synagda, with a{" "}
              <a href="https://creativecommons.org/publicdomain/zero/1.0/">
                CC0 1.0
              </a>{" "}
              dedication. Research tested a converted MP3 without trimming.
              Neither names nor audio assets are distributed by this release.
              Source provenance, recording rights and qualified religious review
              remain required.
            </p>
            <h2>Design system software</h2>
            <p>
              Self-hosted fonts retain their original licenses:{" "}
              <a href="/licenses/manrope.txt">Manrope</a>,{" "}
              <a href="/licenses/noto-sans-arabic.txt">Noto Sans Arabic</a>. The
              original animation uses{" "}
              <a href="/licenses/lottie-web.txt">Lottie Web</a>; GSAP and Lenis
              retain their upstream terms.
            </p>
            <p>
              <a href={dataRelease}>Download licensed geographic datasets</a>.
              The separate boundary and city archives include attribution and
              SHA-256 checksums. The linked archives are a separate data-only
              release.
              <br />
              <Link href="/">Return to SalahAxis</Link>
            </p>
          </div>
        </Section>
      </Container>
    </TechnicalShell>
  );
}
