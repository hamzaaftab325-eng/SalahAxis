import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
const require = createRequire(import.meta.url);
const { PinnedCivilRules, CivilTimeZone, calculateCivilPrayerDay } = require(
  join(resolve(process.argv[2]), "engines/geography/index.js"),
);
const bytes = await readFile("generated/geography/civil-rules.json");
const hash = createHash("sha256").update(bytes).digest("hex");
const source = JSON.parse(bytes);
const rules = await PinnedCivilRules.open(bytes, hash);
assert.equal(rules.version, "2026f");
await assert.rejects(() => PinnedCivilRules.open(bytes, "0".repeat(64)));
let checks = 0;
for (const [name, id] of Object.entries(source.zones)) {
  const table = source.tables[id];
  const zone = new CivilTimeZone(name, rules);
  let previous = table[0];
  for (let i = 1; i < table.length; i += 2) {
    const instant = table[i] * 1000;
    assert.equal(zone.localize(instant - 1).offsetSeconds, previous, name);
    assert.equal(zone.localize(instant).offsetSeconds, table[i + 1], name);
    previous = table[i + 1];
    checks += 2;
  }
  assert.equal(zone.localize(Date.UTC(1801, 0, 2)).timeZone, name);
  checks++;
}
const cuba = new CivilTimeZone("America/Havana", rules);
assert.equal(cuba.localize(Date.UTC(2026, 11, 1, 12)).offsetSeconds, -14400);
const ny = new CivilTimeZone("America/New_York", rules);
assert.equal(
  ny.civilDay({ year: 2026, month: 3, day: 8 }).durationMs,
  23 * 3600000,
);
assert.equal(
  ny.civilDay({ year: 2026, month: 11, day: 1 }).durationMs,
  25 * 3600000,
);
assert.equal(
  ny.resolveWallTime({
    year: 2026,
    month: 3,
    day: 8,
    hour: 2,
    minute: 30,
    second: 0,
    millisecond: 0,
  }).status,
  "unavailable",
);
assert.equal(
  ny.resolveWallTime({
    year: 2026,
    month: 11,
    day: 1,
    hour: 1,
    minute: 30,
    second: 0,
    millisecond: 0,
  }).status,
  "ambiguous",
);
assert.equal(
  new CivilTimeZone("Pacific/Apia", rules).civilDay({
    year: 2011,
    month: 12,
    day: 30,
  }).status,
  "unavailable",
);
checks += 6;
const schedule = calculateCivilPrayerDay(
  { year: 2026, month: 12, day: 1 },
  {
    coordinates: { latitude: 23.1136, longitude: -82.3666 },
    timeZone: "America/Havana",
  },
  { method: 1 },
  undefined,
  rules,
);
assert.equal(schedule.status, "calculated");
assert.equal(schedule.timeZoneRuleVersion, "2026f");
for (const event of Object.values(schedule.timings)) {
  if (event.status === "calculated") {
    assert.equal(event.local.offsetSeconds, -14400);
    checks++;
  }
}
checks += 2;
console.log(
  JSON.stringify(
    {
      version: rules.version,
      sha256: hash,
      checks,
      scope:
        "actual TypeScript pinned rule engine; transition edges and DST regressions",
    },
    null,
    2,
  ),
);
