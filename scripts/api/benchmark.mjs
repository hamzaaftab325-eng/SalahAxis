import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3101",
  ],
  { stdio: "ignore" },
);
const base = "http://127.0.0.1:3101";
const samples = [];
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      const response = await fetch(base + "/v1/methods", {
        signal: AbortSignal.timeout(1000),
      });
      if (response.ok) {
        await response.arrayBuffer();
        ready = true;
        break;
      }
    } catch {}
    await sleep(250);
  }
  assert.ok(ready, "Benchmark server did not start");
  const query = "?latitude=24.86&longitude=67.01&method=1";
  for (const [name, path] of [
    ["daily", "/v1/timings/01-12-2026" + query],
    ["annual-gregorian", "/v1/calendar/2024" + query],
    ["annual-hijri", "/v1/hijriCalendar/1445" + query],
  ]) {
    for (const sample of ["first", "repeat"]) {
      const start = performance.now();
      const response = await fetch(base + path, {
        signal: AbortSignal.timeout(20000),
      });
      const body = await response.text();
      const durationMs = performance.now() - start;
      const bytes = Buffer.byteLength(body);
      assert.equal(response.status, 200);
      assert.ok(bytes <= 3 * 1024 * 1024);
      assert.ok(durationMs < 20000);
      const data = JSON.parse(body);
      if (name === "annual-gregorian") assert.equal(data.rows.length, 366);
      if (name === "annual-hijri")
        assert.ok([354, 355].includes(data.rows.length));
      samples.push({
        name,
        sample,
        durationMs,
        bytes,
        cache: response.headers.get("x-salahaxis-cache"),
      });
    }
  }
  // Bounded local-only warm sample; never run a load test against production.
  const warm = [];
  for (let i = 0; i < 20; i++) {
    const start = performance.now();
    const response = await fetch(base + "/v1/timings/01-12-2026" + query, {
      signal: AbortSignal.timeout(20000),
    });
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.status, "calculated");
    warm.push(performance.now() - start);
  }
  warm.sort((a, b) => a - b);
  const warmP95Ms = warm[Math.ceil(warm.length * 0.95) - 1];
  let rssKiB = null;
  try {
    const status = await readFile("/proc/" + server.pid + "/status", "utf8");
    rssKiB = Number(/VmRSS:\s+(\d+)/.exec(status)?.[1]) || null;
  } catch {}
  console.log(
    JSON.stringify(
      {
        scope:
          "Local production Next.js process, not Vercel cold start or total worker peak",
        node: process.version,
        rssKiB,
        samples,
        warmSampleCount: warm.length,
        warmP95Ms,
      },
      null,
      2,
    ),
  );
} finally {
  server.kill("SIGTERM");
}
