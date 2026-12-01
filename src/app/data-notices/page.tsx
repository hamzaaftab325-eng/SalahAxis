import Link from "next/link";

const dataRelease =
  "https://github.com/hamzaaftab325-eng/SalahAxis/releases/tag/geography-data-2026f-20261201";

export default function DataNotices() {
  return (
    <main className="foundation">
      <section className="intro" aria-labelledby="data-title">
        <h1 id="data-title">Geographic and calendar data notices</h1>
        <p>
          SalahAxis uses independently developed calculation software. The
          following third-party data is available as a data-only prerelease;
          public geographic calculation services are not yet available.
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
          <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a>.
          SalahAxis partitions and compresses the data without simplifying the
          coordinates.
        </p>
        <h2>City data</h2>
        <p>
          <a href="https://www.geonames.org/export/">GeoNames</a>, cities500
          snapshot dated December 1, 2026, under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
          SalahAxis selects fields and normalizes names for an offline index.
        </p>
        <h2>Civil time</h2>
        <p>
          <a href="https://www.iana.org/time-zones">IANA timezone data</a> is
          provided by the pinned 2026f rules and the runtime. Geographic data is
          provided without warranty.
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
          apply. The internal static snapshot covers 1300–1600 AH. This does not
          constitute Saudi authority certification. HJCoSA and Diyanet are
          deferred; no data for those methods is distributed.
        </p>
        <p>
          <a href={dataRelease}>Download licensed geographic datasets</a>. The
          separate boundary and city archives include attribution and SHA-256
          checksums. This is not a production calculation release.
          <br />
          <Link href="/">Return to SalahAxis</Link>
        </p>
      </section>
    </main>
  );
}
