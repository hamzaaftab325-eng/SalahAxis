import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

// Independent Meeus/NOAA model, used only by this offline test.
// https://gml.noaa.gov/grad/solcalc/calcdetails.html
const require = createRequire(import.meta.url);
const { calculatePrayerDay } = require(process.argv[2]);
const rad = Math.PI / 180;
const dayMs = 86_400_000;
const minuteMs = 60_000;
const sin = (x) => Math.sin(x * rad);
const cos = (x) => Math.cos(x * rad);

function sun(ms) {
  const t = (ms / dayMs + 2440587.5 - 2451545) / 36525;
  const l = (280.46646 + t * (36000.76983 + 0.0003032 * t)) % 360;
  const g = 357.52911 + t * (35999.05029 - 0.0001537 * t);
  const e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
  const omega = 125.04 - 1934.136 * t;
  const seconds = 21.448 - t * (46.815 + t * (0.00059 - 0.001813 * t));
  const ob = 23 + (26 + seconds / 60) / 60;
  const tilt = ob + 0.00256 * cos(omega);
  const center =
    (1.914602 - t * (0.004817 + 0.000014 * t)) * sin(g) +
    (0.019993 - 0.000101 * t) * sin(2 * g) +
    0.000289 * sin(3 * g);
  const apparent = l + center - 0.00569 - 0.00478 * sin(omega);
  const declination = Math.asin(sin(tilt) * sin(apparent)) / rad;
  const y = Math.tan((tilt * rad) / 2) ** 2;
  const equation =
    y * sin(2 * l) -
    2 * e * sin(g) +
    4 * e * y * sin(g) * cos(2 * l) -
    0.5 * y * y * sin(4 * l) -
    1.25 * e * e * sin(2 * g);
  return { declination, equation: (4 * equation) / rad };
}

function reference(date, point, fajr, isha, school) {
  const midnight = Date.UTC(date.year, date.month - 1, date.day);
  const base = midnight - point.longitude * 4 * minuteMs;
  const lat = point.latitude;
  const event = (direction, altitude) => {
    let ms = base + (12 + direction * 5) * 60 * minuteMs;
    for (let i = 0; i < 12; i++) {
      const s = sun(ms);
      const numerator = sin(altitude) - sin(lat) * sin(s.declination);
      const ratio = numerator / (cos(lat) * cos(s.declination));
      const hour = direction === 0 ? 0 : Math.acos(ratio) / rad;
      assert(Number.isFinite(hour), "Unexpected missing reference crossing");
      ms = base + (720 - s.equation + direction * 4 * hour) * minuteMs;
    }
    return ms;
  };
  const noon = event(0, 0);
  const zenith = Math.abs(lat - sun(noon).declination) * rad;
  const shadow = Math.tan(zenith) + school + 1;
  const asrAngle = Math.atan(1 / shadow) / rad;
  const set = event(1, -0.833);
  return {
    Fajr: event(-1, -fajr),
    Sunrise: event(-1, -0.833),
    Dhuhr: noon,
    Asr: event(1, asrAngle),
    Sunset: set,
    Maghrib: set,
    Isha: event(1, -isha),
  };
}

const locations = [
  [33.6844, 73.0479],
  [24.86, 67.01],
  [21.4225, 39.8262],
  [1.35, 103.82],
  [-33.8688, 151.2093],
  [-33.45, -70.67],
  [-13.83, -171.75],
  [0, 179.9],
];
const dates = [
  { year: 2024, month: 2, day: 29 },
  { year: 2026, month: 3, day: 20 },
  { year: 2026, month: 6, day: 21 },
  { year: 2027, month: 9, day: 22 },
  { year: 2027, month: 12, day: 21 },
];
const presets = [
  [1, 18, 18],
  [2, 15, 15],
  [3, 18, 17],
];
const errors = [];
let schedules = 0;
let maxSeconds = 0;
const toleranceSeconds = 30;
for (const [latitude, longitude] of locations) {
  const point = { latitude, longitude };
  for (const date of dates) {
    for (const [method, fajr, isha] of presets) {
      for (const school of [0, 1]) {
        const options = { method, school, rounding: "none" };
        const actual = calculatePrayerDay(date, point, options);
        const expected = reference(date, point, fajr, isha, school);
        assert.deepEqual(actual, calculatePrayerDay(date, point, options));
        schedules++;
        for (const [field, ms] of Object.entries(expected)) {
          const event = actual.raw[field];
          assert.equal(event.status, "calculated", field);
          const error = Math.abs(event.epochMs - ms) / 1000;
          maxSeconds = Math.max(maxSeconds, error);
          errors.push({ point, date, method, school, field, error });
        }
      }
    }
  }
}
const failures = errors.filter((x) => x.error > toleranceSeconds);
const report = {
  model: "Independent Meeus/NOAA solar-coordinate approximation",
  schedules,
  comparisons: errors.length,
  toleranceSeconds,
  maxSeconds,
  failures,
};
writeFileSync(process.argv[3], JSON.stringify(report, null, 2) + "\n");
console.log("NATIVE_ACCURACY", JSON.stringify(report));
assert.equal(schedules, 240);
assert.equal(errors.length, 1680);
assert.equal(failures.length, 0);
