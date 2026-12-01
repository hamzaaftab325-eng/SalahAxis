// Generate and verify the reviewed ICU month-start snapshot at build time.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

assert.equal(process.version, "v24.22.3");
assert.equal(process.versions.icu, "78.3");

const formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
assert.equal(formatter.resolvedOptions().calendar, "islamic-umalqura");

const dayMs = 86_400_000;
const records = [];
let previous;
let days = 0;
for (
  let instant = Date.UTC(1880, 0, 1);
  instant <= Date.UTC(2180, 11, 31);
  instant += dayMs
) {
  const date = new Date(instant);
  const fields = Object.fromEntries(
    formatter
      .formatToParts(date)
      .filter(({ type }) => ["year", "month", "day"].includes(type))
      .map(({ type, value }) => [type, Number(value)]),
  );
  // The reviewed ICU source falls back to tabular arithmetic outside these years.
  if (fields.year < 1300 || fields.year > 1600) continue;
  assert.ok(Number.isInteger(fields.day) && fields.day >= 1);
  assert.ok(fields.month >= 1 && fields.month <= 12);
  if (
    !previous ||
    previous.year !== fields.year ||
    previous.month !== fields.month
  ) {
    assert.equal(fields.day, 1);
    if (previous) {
      const last = records.at(-1);
      assert.ok(last);
      assert.ok(last.length === 29 || last.length === 30);
      assert.equal(instant, previous.instant + dayMs);
      assert.equal(
        fields.year * 12 + fields.month,
        previous.year * 12 + previous.month + 1,
      );
    }
    records.push({
      year: fields.year,
      month: fields.month,
      start: date.toISOString().slice(0, 10),
      length: 1,
    });
  } else {
    assert.equal(instant, previous.instant + dayMs);
    assert.equal(fields.day, previous.day + 1);
    records.at(-1).length++;
  }
  days++;
  previous = { ...fields, instant };
}
assert.equal(records.length, 301 * 12);
assert.equal(records[0].year, 1300);
assert.equal(records[0].month, 1);
const last = records.at(-1);
assert.equal(last.year, 1600);
assert.equal(last.month, 12);
assert.ok(last.length === 29 || last.length === 30);
const payload = JSON.stringify(records) + "\n";
const firstDate = records[0].start;
const lastDate = new Date(previous.instant).toISOString().slice(0, 10);
const report = {
  status: "verified-source-snapshot",
  method: "UAQ",
  source: "Unicode ICU 78.3 islamic-umalqura",
  sourceBlob: "e847ac28c894cca1ba0ef3e14765d5f8edb7666a",
  license: "Unicode-3.0",
  node: process.version,
  icu: process.versions.icu,
  firstDate,
  lastDate,
  firstHijri: "1300-01-01",
  lastHijri: "1600-12-" + last.length,
  months: records.length,
  days,
  candidateBytes: Buffer.byteLength(payload),
  candidateSha256: createHash("sha256").update(payload).digest("hex"),
  scope:
    "ICU-derived month starts; continuity and month-length audit only, not official Saudi confirmation or independent authority validation",
};
console.log(JSON.stringify(report, null, 2));
if (process.argv[2])
  await writeFile(process.argv[2], JSON.stringify(report, null, 2) + "\n");
const reviewed = JSON.parse(
  await readFile("docs/phase-05-uaq-release.json", "utf8"),
);
assert.equal(report.candidateSha256, reviewed.sha256);
assert.equal(report.candidateBytes, reviewed.bytes);
assert.equal(report.months, reviewed.months);
assert.equal(report.days, reviewed.days);
assert.equal(report.firstDate, reviewed.firstDate);
assert.equal(report.lastDate, reviewed.lastDate);
await mkdir("generated/calendar", { recursive: true });
await writeFile("generated/calendar/uaq.json", payload);
await writeFile(
  "generated/calendar/LICENSE.txt",
  await readFile("licenses/icu-calendar.txt"),
);
