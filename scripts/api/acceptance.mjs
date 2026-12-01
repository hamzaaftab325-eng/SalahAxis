import assert from "node:assert/strict";
import { validateResponse } from "./schema-check.mjs";
import { readFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const live = process.argv.includes("--live");
const spec = JSON.parse(await readFile("docs/openapi.json", "utf8"));
const base = live ? "https://salahaxis.vercel.app" : "http://127.0.0.1:3102";
const cases = JSON.parse(await readFile("docs/backend-api-cases.json", "utf8"));
const manifest = JSON.parse(
  await readFile("docs/phase-07-endpoints.json", "utf8"),
);
assert.deepEqual(
  cases.map((c) => c.method.toLowerCase() + " " + c.operation).sort(),
  manifest.inventory.map((c) => c.method + " " + c.path).sort(),
);
const server = live
  ? null
  : spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3102",
      ],
      { stdio: "ignore", env: { ...process.env, VERCEL_ENV: "production" } },
    );
const results = [];
const timings = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Sunset",
  "Maghrib",
  "Isha",
  "Imsak",
  "Midnight",
  "Firstthird",
  "Lastthird",
];
function event(value) {
  assert.ok(value && ["calculated", "unavailable"].includes(value.status));
  if (value.status === "calculated") {
    assert.ok(Number.isSafeInteger(value.epochMs));
    assert.equal(value.epochMs, value.local.epochMs);
    assert.equal(Date.parse(value.local.utc), value.epochMs);
    assert.equal(typeof value.local.timeZone, "string");
    assert.ok(Number.isInteger(value.local.offsetSeconds));
    assert.ok(value.local.wall && Number.isInteger(value.local.wall.day));
  } else assert.equal(typeof value.reason, "string");
}
function schedule(row) {
  assert.equal(row.status, "calculated");
  assert.ok(row.date && row.hijri);
  for (const field of timings) event(row.timings[field]);
}
async function call(path, options = {}) {
  const response = await fetch(base + path, {
    ...options,
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.text();
  return { response, body, bytes: Buffer.byteLength(body) };
}
try {
  let ready = false;
  for (let attempt = 0; attempt < (live ? 3 : 100); attempt++) {
    try {
      const { response, body } = await call("/api/health");
      const health = JSON.parse(body);
      if (response.ok && health.phase === 7 && health.status === "ok") {
        assert.equal(health.authorityConfirmed, false);
        assert.equal(health.addressGeocoding, "production-gated");
        ready = true;
        break;
      }
    } catch {}
    await sleep(250);
  }
  assert.ok(ready, "Phase 7 health not ready");
  for (const item of cases) {
    const privateRoute = item.expected === 428;
    const options = {
      method: item.method,
      headers: {
        ...(item.body ? { "Content-Type": "application/json" } : {}),
        ...(!privateRoute ? { Origin: "https://integration.example" } : {}),
      },
      ...(item.body ? { body: JSON.stringify(item.body) } : {}),
    };
    try {
      const { response, body, bytes } = await call(item.path, options);
      assert.equal(response.status, item.expected, item.operation);
      validateResponse(
        spec,
        item.operation,
        item.method,
        response.status,
        response.headers.get("content-type") ?? "",
        body,
      );
      assert.equal(
        response.headers.get("x-salahaxis-contract"),
        "1.0.0-candidate.1",
      );
      assert.equal(response.headers.get("cache-control"), "no-store");
      assert.equal(
        response.headers.get("access-control-allow-origin"),
        privateRoute ? null : "*",
      );
      assert.ok(bytes <= 3 * 1024 * 1024);
      if (item.expected !== 200)
        assert.equal(JSON.parse(body).reason, item.reason);
      else if (item.operation.includes("/compass")) {
        assert.match(response.headers.get("content-type"), /image\/svg\+xml/);
        assert.match(body, /rotate\(255\.912200 128 128\)/);
      } else {
        const data = JSON.parse(body);
        assert.ok(["calculated", "available"].includes(data.status));
        if (item.operation.startsWith("/timings")) schedule(data);
        if (/^\/(calendar|hijriCalendar)/.test(item.operation)) {
          assert.ok(data.rows.length >= 1 && data.rows.length <= 366);
          for (const row of data.rows) schedule(row);
          assert.equal(data.metadata.authorityConfirmed, false);
        }
        if (item.operation.startsWith("/nextPrayer")) {
          event(data.event);
          assert.ok(data.event.epochMs > Date.parse(data.asOf));
        }
        if (item.operation === "/qibla/{latitude}/{longitude}") {
          assert.ok(Math.abs(data.direction - 255.9122004612) < 1e-8);
          assert.equal(data.northReference, "true");
        }
        if (item.operation === "/methods") assert.equal(data.data.length, 24);
        if (item.operation === "/islamicCalendar/methods")
          assert.equal(data.data.length, 4);
      }
      const invalid = privateRoute
        ? await call(item.path, {
            ...options,
            headers: {
              ...options.headers,
              Origin: "https://integration.example",
            },
          })
        : await call(
            item.path +
              (item.path.includes("?") ? "&" : "?") +
              "unexpected_test_parameter=1",
            options,
          );
      assert.equal(invalid.response.status, privateRoute ? 403 : 400);
      validateResponse(
        spec,
        item.operation,
        item.method,
        invalid.response.status,
        invalid.response.headers.get("content-type") ?? "",
        invalid.body,
      );
      if (
        !privateRoute &&
        item.expected === 200 &&
        /^\/(timings|calendar|hijriCalendar)/.test(item.operation)
      ) {
        const projected = await call(
          item.path + "&format=compat&iso8601=true",
          options,
        );
        assert.equal(projected.response.status, 200);
        validateResponse(
          spec,
          item.operation,
          item.method,
          200,
          projected.response.headers.get("content-type") ?? "",
          projected.body,
        );
      }
      results.push({
        operation: item.operation,
        expected: item.expected,
        status: response.status,
        bytes,
        passed: true,
        gated: item.expected !== 200,
      });
    } catch (error) {
      results.push({
        operation: item.operation,
        passed: false,
        error: String(error),
      });
    }
  }
  for (const path of ["/v1/gToH/2174-11-25", "/v1/gToH/1882-11-12"]) {
    if (live && !process.argv.includes("--revised")) continue;
    try {
      const { response, body } = await call(path);
      assert.equal(response.status, 200, path);
      assert.equal(JSON.parse(body).status, "calculated");
      validateResponse(
        spec,
        "/gToH/{date}",
        "GET",
        200,
        response.headers.get("content-type") ?? "",
        body,
      );
      results.push({ operation: path, passed: true, boundary: true });
    } catch (error) {
      results.push({
        operation: path,
        passed: false,
        boundary: true,
        error: String(error),
      });
    }
  }
  console.log(
    JSON.stringify(
      {
        scope: live ? "live deployed API" : "local production build",
        operations: cases.length,
        passed: results.filter((r) => r.passed).length,
        gated: results.filter((r) => r.gated).length,
        results,
      },
      null,
      2,
    ),
  );
  assert.ok(
    results.every((r) => r.passed),
    "One or more acceptance cases failed",
  );
} finally {
  server?.kill("SIGTERM");
}
