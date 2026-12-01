# Phase 04 data pipeline — option 2, unapproved development candidate

SalahAxis owns its TypeScript lookup, processing format and calculations. The
underlying geographic data is not exclusively owned by SalahAxis. The two
source databases remain separate. No third-party calls occur in lookup; the
build-time acquisition and release check require network access.

## Inputs and licenses

- Timezone Boundary Builder 2026f, full timezone identities, land-oriented
  `timezones.geojson.zip` variant (no synthetic ocean zones). Upstream published
  archive length 52,008,272 bytes and SHA-256 are pinned in `sources.json`.
  Attribution: Timezone Boundary Builder, derived from © OpenStreetMap
  contributors, ODbL 1.0. Preserve the upstream notices and license text, add
  public attribution to the application and geographic outputs, and offer a
  machine-readable copy of the adapted boundary database under ODbL before
  public use. https://github.com/evansiroky/timezone-boundary-builder/releases/tag/2026f
  https://www.openstreetmap.org/copyright
  https://opendatacommons.org/licenses/odbl/1-0/
- GeoNames cities500, CC BY 4.0, https://www.geonames.org/export/ and
  https://creativecommons.org/licenses/by/4.0/. The daily URL is mutable, so
  capture date and actual archive checksum must be reviewed and pinned. Preserve
  attribution, identify transformations (selected fields and normalized name
  index), and retain the snapshot for repeatability. The snapshot has now been captured and pinned; a changed upstream archive
  must fail checksum verification.
- IANA civil-time rules are obtained from the Node/ICU runtime. Record and
  validate runtime tzdb compatibility against the selected boundary release.
- No Natural Earth dataset is needed for the initial coordinate/city scope.
  It is not a street-address database. Country codes come from GeoNames records.

These are implementation-level compliance measures, not a legal opinion. Do
not expose data or claim compliance until notices, license texts, public
machine-readable redistribution and hosting arrangements are reviewed.

## Candidate format

The build validates archive digest, extracted input digest and geometry, then
creates a 5-degree bounding-cell index with lossless gzip polygon shards.
Every polygon is retained without coordinate rounding or simplification. Each
query loads only candidate shards sequentially and verifies uncompressed byte
length and SHA-256. No nearest-zone guess is made for oceans or uncovered
points. Exact poles and shared/overlapping boundaries remain explicit.

The city index uses deterministic buckets keyed by normalized primary and ASCII
names. Results are sorted by population, with stable ID tie-breaking. Country
filtering is exact; duplicate names are not silently resolved. No fuzzy search,
full alternate-name corpus, arbitrary street addresses, historical geographic
jurisdiction or complete small-village coverage is claimed. City timezone
fields are source-reported; cross-check with boundary results before using a
city as a geographically verified calculation location.

Each license has its own manifest and shards. Root hashes must be reviewed and
pinned outside the generated data directory. The candidate report is not a
trust anchor. Build outputs are staged, never automatically copied to production.
The proposed disk cap is 150 MiB and single-shard uncompressed cap 64 MiB; these
are conservative local design gates, not proof of Vercel compatibility. Actual
file counts, cold-start latency, memory and deployment bundle size require tests.

## Reproduce

Run the existing full quality gate separately. Compile the engine using the
existing locked TypeScript version. The testing-branch Actions workflow runs pinned acquisition, build, audit,
smoke tests and licensing packaging. Scheduled updates remain deferred.

```sh
pnpm exec tsc --strict --noUncheckedIndexedAccess --exactOptionalPropertyTypes --skipLibCheck --target es2022 --module commonjs --rootDir src --outDir /tmp/geography-js src/engines/geography/index.ts
node tests/accuracy/phase04-datasets.mjs /tmp/geography-js /tmp/fixture-evidence.json
python3 scripts/geography/acquire.py /tmp/geography-input
node --max-old-space-size=4096 scripts/geography/pack.mjs /tmp/geography-js /tmp/geography-input /tmp/geography-output
node scripts/geography/verify-real.mjs /tmp/geography-js /tmp/geography-output
```

After first capture, review source hashes and license notices, store immutable
source snapshots, and update the lock. Re-run without `--capture-unpinned` to
require pinned archive checksums. A mutable city URL can change; reproduce
from the reviewed archived bytes rather than substituting another snapshot.
Never treat a failed acquisition or incomplete build as a valid dataset.

## Release boundary

Real-world dataset acquisition and tests passed on run 46561353237.
The testing workflow is active; the production release remains gated. The exact original
Phase 04 roadmap is unavailable. The owner approved option 2, not a public
release of unverified datasets. Keep existing public Phase 03 health response
until full quality, geographic validation, licensing, Vercel eligibility and
resource gates are passed. No new production endpoints or database.

## Immutable replay and validation isolation

The acquisition script accepts `--archives DIRECTORY --lock REVIEWED.json`
for network-free replay of `boundaries.zip` and `cities.zip`. The reviewed lock
must include both checksums and the snapshot version. Acquisition and extracted
bytes are bounded, and an unsuccessful capture is removed rather than retained
as a valid input. The owner authorized the temporary `phase-4-testing` branch
for isolated validation. The workflow runs on this branch without a production
deployment step. Automated scheduled updates remain deferred until release.
The archive evidence remains local/CI-only until redistribution arrangements
are reviewed. Do not merge or change the production health response on the
basis of fixture tests or an initial smoke test.

## Initial real-source capture (2026-12-01)

Testing run 46557403195 successfully acquired both archives. The observed
GeoNames snapshot checksum is pinned in sources.json. This is an integrity
pin, not a guarantee that the mutable upstream URL retains the same snapshot.
The first packing run failed on an antimeridian edge; the strict geometry gate
remains active while the source geometry is diagnosed. Formatting also failed.
The Node 24 fixture and civil-time checks passed. No public release is approved.

Run 46557709696 isolated the rejected edge to Antarctica/McMurdo, where
[180, -90] and [-180, -90] coincide at the South Pole. The parser now
accepts exact opposite-antimeridian endpoints only when they share the exact
geographic pole. Ordinary uncut antimeridian edges remain rejected and exact
pole lookups remain unavailable. Seven additional synthetic assertions passed
locally. All 11 CI formatting changes were applied with verified Git blob hashes.

## City lookup correction

Run 46558017584 passed the general quality job and packed 1,217 polygons and
237,527 cities into 63,412,620 bytes, but the runtime smoke test rejected a city
record. The former normalization was demonstrably non-idempotent for some
Unicode sequences (for example capital J plus combining caron). The revision
normalizes again after case conversion, applies the runtime validator during
packing, records observed legacy-key inconsistencies, and audits every city
shard using the same reader before smoke tests. This is a candidate correction;
actual global audit and smoke results must be checked in CI.

## Licensing review and packaging

See [Phase 04 licensing policy](phase-04-licensing.md). CI now prepares
separate licensed candidate archives for the adapted datasets and preserves the
mutable GeoNames source snapshot for candidate replay. Public release is not
performed by this regular workflow. A separate release workflow has published
and anonymously verified the pinned data archives; see the licensing policy.
Public geographic services remain gated.

## Reproducible release replay

The mutable GeoNames download changed after the reviewed capture. CI now
replays the version-specific public GeoNames source archive and the pinned
upstream boundary release. Both original archive lengths and SHA-256 digests
remain mandatory. This does not change the dataset version or provenance.
