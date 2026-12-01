# Phase 04 — Data licensing and release policy

Engineering compliance review dated 2026-12-01. This is not a legal opinion.

## Sources and license scope

The pinned releases and SHA-256 values are in
[sources.json](../scripts/geography/sources.json). The sources were verified
against their original publishers:

- [Timezone Boundary Builder release](https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f)
  and [upstream data license](https://github.com/evansiroky/timezone-boundary-builder/blob/2026f/DATA_LICENSE).
  Apply ODbL 1.0 to the entire adapted boundary database.
- [ODbL 1.0 legal text](https://opendatacommons.org/licenses/odbl/1-0/),
  especially sections 2.3 and 4.2–4.7. The database share-alike obligation does
  not itself license independent computer programs. The two source databases
  remain separate; do not merge them into a combined derived database without
  a further license review.
- [OSM attribution](https://www.openstreetmap.org/copyright) and
  [OSMF attribution guidelines](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines).
  Credit both OSM contributors and Timezone Boundary Builder.
- [GeoNames export terms](https://www.geonames.org/export/) and
  [CC BY 4.0 legal text](https://creativecommons.org/licenses/by/4.0/legalcode.en).
  Credit GeoNames, link the license and identify changes. Preserve all
  applicable source notices. Do not impose additional downstream restrictions.
- [IANA tzdb notice](https://data.iana.org/time-zones/tzdb-2026e/LICENSE).
  Civil time uses the installed runtime. Preserve its applicable notices if
  distributing that runtime. The observed tzdb version was 2026e while the
  boundary release is 2026f; license review does not establish rule equivalence.

No source subscription fee is necessary. Hosting and service terms are separate.
The project does not assert exclusive ownership of third-party data.

## Candidate redistribution packaging

The CI packaging step creates separate machine-readable archives containing
all adapted shards and manifests, relevant attribution, exact source identity,
and license URLs. It verifies every shard's hash and decompressed size against
its manifest and the manifest roots against the successful build report. It
retains any license or attribution text present in the source ZIPs. It also
creates an evidence report containing hashes and sizes of the two archives.

The source GeoNames URL is mutable. Retain the exact reviewed archive in
durable storage; a temporary CI artifact is not sufficient permanent retention.
The regular candidate CI does not publish data. The separately authorized,
one-shot data-release workflow publishes only pinned, reviewed archives.

## Mandatory public-use gate

For each data release:

1. Verify the candidate CI results, source notices, archive checksums and
   geographic and runtime compatibility evidence.
2. Publish the complete adapted boundary archive under ODbL 1.0 as a
   version-specific, anonymously accessible, no-charge download. A public
   release asset in the existing GitHub repository is the proposed mechanism.
   Keep the adapted city archive separately available under CC BY 4.0.
3. Verify public download accessibility and downloaded SHA-256 values from an
   unauthenticated client. Store a reviewed release record with the URLs and
   digests, separate from the generated data. Do not treat CI artifact links
   or a mutable upstream city URL as public distribution.
4. Expose the attribution and actual download links on the application data
   notices page and associate source/license notices with geographic outputs,
   including future API metadata. Preserve all source and license notices.
5. Keep data rights unrestricted. Do not apply application terms, paywalls or
   technical controls that prohibit exercising the open-data license rights.
   Do not enable public geography services until these steps and other release
   gates pass.

The repository remains on the owner-authorized testing branch for this work.
No public download URL is invented, and no new service or account is required.

## Software dependency review

The successful Phase 03 workflow 46548257521, job 142304608115, inventoried
450 exact locked npm packages. Phase 04 adds no npm dependency and leaves
package.json and pnpm-lock.yaml unchanged. Registry declarations are not a
complete audit of the contents of distributed binaries.

The inventory flagged 27 entries for manual review:

- 10 platform variants of @img/sharp-libvips 1.3.5 (LGPL-3.0-or-later);
  four sharp Windows/WASM binary variants 0.35.6 with compound Apache,
  LGPL and, for WASM, MIT obligations.
- axe-core 4.14.1 and 12 lightningcss packages/platform variants 1.33.0
  (MPL-2.0).

These are preexisting dependencies, not geographic code. LGPL and MPL are not
blanket prohibitions on use or on separately authored application code.
Retain applicable license texts and copyright notices. If conveying these
binaries or covered source, review the exact distribution scope and fulfill
the relevant source availability, modification and relinking obligations.
Do not claim a registry inventory alone discharges these obligations. Confirm
actual production bundle contents and any applicable third-party runtime
notices before public distribution.

References: [LGPL 3.0](https://www.gnu.org/licenses/lgpl-3.0.html),
[MPL 2.0](https://www.mozilla.org/MPL/2.0/),
[sharp licensing](https://sharp.pixelplumbing.com/),
[Lightning CSS](https://github.com/parcel-bundler/lightningcss),
[axe-core](https://github.com/dequelabs/axe-core).

## Evidence and status

Run 46561353237 on e144d7e passed all three jobs, including the complete city
audit (237,527 unique IDs, 286,314 aliases, 256 city shards) and ten interior
city checks. That is engineering evidence, not legal certification.
The data-only prerelease was published and anonymous SHA-256 verification
passed in [run 46564059136](https://github.com/hamzaaftab325-eng/SalahAxis/actions/runs/46564059136).
The exact URLs and digests are recorded in [the release record](phase-04-release.json).
Production bundle review, expanded geographic acceptance, runtime tzdb
compatibility and target platform deployment validation remain release gates.
Neither main nor the production phase marker is advanced by the data release.

## Vercel-only deployment review

The owner removed Cloudflare from scope. The actual Next.js build trace review
in run 46577374519 found no flagged LGPL/MPL package paths or named public
native/flagged assets. The server trace contains the separately licensed data
and notices, including the IANA LICENSE copied from the checksum-verified
2026f source archive. Public data archive downloads remain separate from
application code and the public calculation interface remains disabled.
This review covers the observed build artifacts, not a formal legal opinion
or an exhaustive audit of minified client code. Any future redistribution of
native binaries or public calculation output requires a scope-specific review.

## Phase 07 production evidence

Production a3437d6 passed candidate 46673707652, main 46674491017 and
live acceptance 46675051803. Pinned IANA 2026f rules, not runtime 2026e,
are used for native civil-time calculations. The data-only release remains
separately downloadable. Public coordinate and supported city calculations
are enabled under the limited engineering release; address geocoding is
gated. Build trace checks passed again; the 27 manually flagged package
entries retain their documented redistribution conditions. This is not legal
certification or a waiver of any distribution obligation.
