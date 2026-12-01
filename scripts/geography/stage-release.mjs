// Build-only staging of the immutable, independently reviewed geographic release.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  lstat,
  writeFile,
  rm,
  rename,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";

const root = resolve("generated");
const target = join(root, "geography");
const release = JSON.parse(
  await readFile("docs/phase-04-release.json", "utf8"),
);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const cap = 64 * 1024 * 1024;
const specs = [
  [
    "boundaries",
    "salahaxis-boundaries-odbl.zip",
    "592fb39487a15228437eccea1eb18644e7f312a9b3e249c2d18f17bb1b6f2878",
    51715225,
    "5e8316d403df83a6869291d53d59163c5ea7b07baffa85e7beb3ca74f97e5776",
    /^[0-9]{6}$/u,
    1217,
  ],
  [
    "cities",
    "salahaxis-cities-cc-by.zip",
    "1e85d1d1ac86e93dd27a62018d074eaa8848c3e11933a8a698c0c60ed4bab078",
    11755873,
    "e00d461e39b8f8cfbc64c115731b35c0fae8bb7ab3a4dd91bb65a8e259739686",
    /^[a-f0-9]{2}$/u,
    256,
  ],
];
await mkdir(root, { recursive: true });
const scratch = await mkdtemp(join(root, ".geo-stage-"));
const output = join(scratch, "data");
await mkdir(output);
let totalBytes = 0;
const results = [];
try {
  for (const [
    kind,
    filename,
    digest,
    length,
    manifestHash,
    pattern,
    count,
  ] of specs) {
    const asset = release.assets.find((x) => x.file === filename);
    assert.equal(asset.sha256, digest);
    const url = new URL(asset.url);
    assert.equal(url.origin, "https://github.com");
    assert.equal(
      url.pathname,
      "/hamzaaftab325-eng/SalahAxis/releases/download/geography-data-2026f-20261201/" +
        filename,
    );
    const response = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!response.ok || !response.body)
      throw new Error("Cannot fetch reviewed " + filename);
    const chunks = [];
    let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.byteLength;
      if (bytes > length) throw new Error("Unexpected archive size");
      chunks.push(chunk);
    }
    const archive = Buffer.concat(chunks);
    assert.equal(archive.length, length);
    assert.equal(sha(archive), digest);
    const path = join(scratch, filename);
    await writeFile(path, archive, { flag: "wx" });
    const entries = execFileSync("unzip", ["-Z1", path], {
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    })
      .trimEnd()
      .split("\n");
    const dataEntries = entries.filter((x) => x.startsWith(kind + "/"));
    assert.equal(new Set(entries).size, entries.length);
    for (const name of entries) {
      assert.ok(
        name === "NOTICE.md" ||
          name === "source.json" ||
          name === "upstream-notices.json" ||
          (name.startsWith(kind + "/") &&
            (name === kind + "/manifest.json" ||
              (name.endsWith(".json.gz") &&
                pattern.test(name.slice(kind.length + 1, -8))))),
        "Unexpected archive entry: " + name,
      );
    }
    assert.equal(dataEntries.length, count + 1);
    execFileSync("unzip", ["-q", path, kind + "/*", "-d", output]);
    const dir = join(output, kind);
    const manifestBytes = await readFile(join(dir, "manifest.json"));
    assert.equal(sha(manifestBytes), manifestHash);
    const manifest = JSON.parse(manifestBytes);
    assert.equal(manifest.kind, kind);
    assert.equal(Object.keys(manifest.shards).length, count);
    const expected = [
      "manifest.json",
      ...Object.keys(manifest.shards).map((id) => id + ".json.gz"),
    ].sort();
    assert.deepEqual((await readdir(dir)).sort(), expected);
    for (const name of expected) {
      const file = join(dir, name);
      const info = await lstat(file);
      assert.ok(info.isFile() && info.size <= cap);
      totalBytes += info.size;
      if (name !== "manifest.json") {
        const metadata = manifest.shards[name.slice(0, -8)];
        const raw = gunzipSync(await readFile(file), { maxOutputLength: cap });
        assert.equal(raw.length, metadata.bytes);
        assert.equal(sha(raw), metadata.sha256);
      }
    }
    const notice = execFileSync("unzip", ["-p", path, "NOTICE.md"], {
      maxBuffer: 1024 * 1024,
    });
    assert.ok(notice.length);
    await writeFile(join(dir, "NOTICE.md"), notice, { flag: "wx" });
    totalBytes += notice.length;
    results.push({ kind, manifestHash, shards: count, archiveSha256: digest });
  }
  assert.ok(totalBytes <= 150 * 1024 * 1024);
  await rm(target, { recursive: true, force: true });
  await rename(output, target);
  console.log(
    JSON.stringify(
      { status: "verified-build-data", totalBytes, results },
      null,
      2,
    ),
  );
} finally {
  await rm(scratch, { recursive: true, force: true });
}
