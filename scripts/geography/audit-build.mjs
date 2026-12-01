// Build trace review: inspect actual generated server file lists and public assets.
import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";

async function walk(dir) {
  const result = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) result.push(...(await walk(path)));
    else if (item.isFile()) result.push(resolve(path));
  }
  return result;
}
const root = resolve(".");
const data = [
  ...(await walk("generated/geography")),
  ...(await walk("generated/calendar")),
];
const healthTrace = resolve(".next/server/app/api/health/route.js.nft.json");
const trace = JSON.parse(await readFile(healthTrace, "utf8"));
const traced = new Set(
  trace.files.map((file) => resolve(dirname(healthTrace), file)),
);
for (const file of data)
  assert.ok(
    traced.has(file),
    "Missing traced data file: " + relative(root, file),
  );
let traceBytes = 0;
for (const file of traced) traceBytes += (await stat(file)).size;
assert.ok(
  traceBytes <= 200 * 1024 * 1024,
  "Health route trace exceeds conservative 200 MiB budget",
);
const allTraces = (await walk(".next/server")).filter((file) =>
  file.endsWith(".nft.json"),
);
// Check each calculation route, not only the health handler.
const prayerRoutes = [
  "timings/[date]",
  "timingsByCity/[date]",
  "nextPrayer",
  "nextPrayer/[date]",
  "nextPrayerByCity",
  "nextPrayerByCity/[date]",
  "calendar/[...period]",
  "calendarByCity/[...period]",
  "hijriCalendar/[...period]",
  "hijriCalendarByCity/[...period]",
  "timingsByAddress/[date]",
  "calendarByAddress/[...period]",
  "hijriCalendarByAddress/[...period]",
  "nextPrayerByAddress",
  "nextPrayerByAddress/[date]",
];
const prayerTraces = [];
// Phase 06 production has no v1 routes. Phase 07 candidates must have every listed calculation route.
if (
  allTraces.some((file) =>
    relative(root, file).startsWith(".next/server/app/v1/"),
  )
) {
  for (const route of prayerRoutes) {
    const file = resolve(".next/server/app/v1", route, "route.js.nft.json");
    const info = JSON.parse(await readFile(file, "utf8"));
    const entries = new Set(
      info.files.map((entry) => resolve(dirname(file), entry)),
    );
    for (const source of data)
      assert.ok(
        entries.has(source),
        "Missing prayer trace data: " + route + " " + relative(root, source),
      );
    let bytes = 0;
    for (const entry of entries) bytes += (await stat(entry)).size;
    assert.ok(
      bytes <= 200 * 1024 * 1024,
      "Prayer route exceeds 200 MiB: " + route,
    );
    prayerTraces.push({ route, bytes, files: entries.size });
  }
}
const flagged = new Set();
for (const file of allTraces) {
  const info = JSON.parse(await readFile(file, "utf8"));
  for (const entry of info.files) {
    const match = entry.match(
      /(?:@img[+/]sharp[^/]*|axe-core|lightningcss[^/]*)/u,
    );
    if (match) flagged.add(match[0]);
  }
}
const publicFiles = await walk(".next/static");
const flaggedPublic = publicFiles.filter((file) =>
  /(?:\.node$|\.wasm$|sharp|libvips|axe-core|lightningcss)/iu.test(
    relative(root, file),
  ),
);
assert.equal(
  flaggedPublic.length,
  0,
  "Unexpected public native or flagged dependency file",
);
// No reviewed candidate binaries or religious text snapshots may ship in Phase 06.
const contentAssets = [
  ...publicFiles,
  ...(await walk(".next/server")),
  ...(await walk("public").catch((error) => {
    if (error.code === "ENOENT") return [];
    throw error;
  })),
].filter((file) =>
  /(?:\.(?:ogg|mp3|wav|m4a|aac|flac)$|(?:numroq-names|esmaul-husna|99_names_of_allah|adhan-normalized)\.json$)/iu.test(
    file,
  ),
);
assert.equal(
  contentAssets.length,
  0,
  "Unapproved content asset in production output",
);
const report = {
  unapprovedContentAssets: contentAssets.length,
  scope:
    "Next.js output traces and named public assets, not an inventory of minified JS contents or legal certification",
  dataFiles: data.length,
  healthTraceFiles: traced.size,
  healthTraceBytes: traceBytes,
  prayerTraces,
  serverTraces: allTraces.length,
  flaggedServerDependencies: [...flagged].sort(),
  flaggedPublicFiles: flaggedPublic.map((file) => relative(root, file)),
  publicFiles: publicFiles.length,
};
console.log(JSON.stringify(report, null, 2));
