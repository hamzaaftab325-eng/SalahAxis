// Expand the licensed, reviewed month-length data independently of host ICU.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const pin = JSON.parse(
  await readFile("docs/phase-05-uaq-release.json", "utf8"),
);
const data = JSON.parse(
  await readFile("data/calendar/uaq-month-lengths.json", "utf8"),
);
assert.equal(data.sourceBlob, pin.sourceBlob);
assert.equal(data.firstYear, 1300);
assert.equal(data.firstDate, pin.firstDate);
assert.match(data.yearMasksHex, /^[0-9a-f]{903}$/u);
const records = [];
const dayMs = 86_400_000;
let instant = Date.parse(data.firstDate + "T00:00:00Z");
const start = instant;
for (let year = 1300; year <= 1600; year++) {
  const mask = Number.parseInt(
    data.yearMasksHex.slice((year - 1300) * 3, (year - 1299) * 3),
    16,
  );
  for (let month = 1; month <= 12; month++) {
    const length = 29 + ((mask >> (12 - month)) & 1);
    records.push({
      year,
      month,
      start: new Date(instant).toISOString().slice(0, 10),
      length,
    });
    instant += length * dayMs;
  }
}
const payload = JSON.stringify(records) + "\n";
assert.equal(records.length, pin.months);
assert.equal((instant - start) / dayMs, pin.days);
assert.equal(
  new Date(instant - dayMs).toISOString().slice(0, 10),
  pin.lastDate,
);
assert.equal(Buffer.byteLength(payload), pin.bytes);
assert.equal(createHash("sha256").update(payload).digest("hex"), pin.sha256);
await mkdir("generated/calendar", { recursive: true });
await writeFile("generated/calendar/uaq.json", payload);
await writeFile(
  "generated/calendar/LICENSE.txt",
  await readFile("licenses/icu-calendar.txt"),
);
console.log(
  JSON.stringify({
    status: "verified",
    source: pin.version,
    months: pin.months,
    days: pin.days,
    sha256: pin.sha256,
  }),
);
