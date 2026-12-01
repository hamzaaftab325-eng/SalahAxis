// Isolated media research; never upload the derived recording as an artifact.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dir = process.argv[2];
const input = join(dir, "adhan.ogg");
const source = await readFile(input);
const original = JSON.parse(await readFile(join(dir, "report.json"), "utf8"));
assert.equal(
  createHash("sha256").update(source).digest("hex"),
  "35fe06b08fe80505c550c33fed8a783fa9901ddc81ac884958b4be048f5b2a79",
);
const streams = new Map();
let offset = 0;
while (offset < source.length) {
  assert.equal(source.subarray(offset, offset + 4).toString("ascii"), "OggS");
  assert.equal(source[offset + 4], 0);
  assert.ok(offset + 27 <= source.length);
  const flags = source[offset + 5];
  const granule = source.readBigInt64LE(offset + 6);
  const serial = source.readUInt32LE(offset + 14);
  const sequence = source.readUInt32LE(offset + 18);
  const segments = source[offset + 26];
  const headerEnd = offset + 27 + segments;
  assert.ok(headerEnd <= source.length);
  let length = 0;
  for (const size of source.subarray(offset + 27, headerEnd)) length += size;
  assert.ok(headerEnd + length <= source.length);
  const entry = streams.get(serial) ?? {
    serial,
    pages: 0,
    firstSequence: sequence,
    bos: false,
    eos: false,
    finalGranule: null,
  };
  assert.equal(sequence, entry.firstSequence + entry.pages);
  entry.pages++;
  if (flags & 2) entry.bos = true;
  if (flags & 4) {
    entry.eos = true;
    entry.finalGranule = granule.toString();
  }
  streams.set(serial, entry);
  offset = headerEnd + length;
}
assert.equal(offset, source.length);
assert.ok([...streams.values()].every((stream) => stream.bos && stream.eos));
const sampleRate = 44100;
const channels = 2;
const pcm = join(dir, "adhan.pcm");
const ffmpeg = (...args) =>
  execFileSync(
    "ffmpeg",
    ["-nostdin", "-v", "error", "-xerror", "-y", ...args],
    {
      stdio: "pipe",
      timeout: 60000,
    },
  );
// Decode the entire source in order, not a duration-limited excerpt.
ffmpeg(
  "-i",
  input,
  "-map",
  "0:a:0",
  "-ac",
  String(channels),
  "-ar",
  String(sampleRate),
  "-f",
  "s16le",
  pcm,
);
const decoded = await readFile(pcm);
assert.equal(decoded.length % (channels * 2), 0);
const decodedSeconds = decoded.length / (sampleRate * channels * 2);
const reportedSeconds = original.audio.durationSeconds;
assert.ok(
  Math.abs(decodedSeconds - reportedSeconds) < 0.5,
  "Decoded sample duration disagrees with pinned source duration",
);
const normalized = join(dir, "adhan-normalized.mp3");
ffmpeg(
  "-f",
  "s16le",
  "-ar",
  String(sampleRate),
  "-ac",
  String(channels),
  "-i",
  pcm,
  "-map_metadata",
  "-1",
  "-c:a",
  "libmp3lame",
  "-b:a",
  "128k",
  normalized,
);
const bytes = await readFile(normalized);
assert.ok(bytes.length > 0 && bytes.length < 4 * 1024 * 1024);
const roundtrip = join(dir, "normalized.pcm");
ffmpeg(
  "-i",
  normalized,
  "-ac",
  String(channels),
  "-ar",
  String(sampleRate),
  "-f",
  "s16le",
  roundtrip,
);
const normalizedSeconds =
  (await readFile(roundtrip)).length / (sampleRate * channels * 2);
assert.ok(Math.abs(normalizedSeconds - decodedSeconds) < 0.15);
const report = {
  originalSha256: original.audio.sha256,
  originalReportedSeconds: reportedSeconds,
  originalOggStreams: [...streams.values()],
  decodedSeconds,
  normalizedSeconds,
  normalizedBytes: bytes.length,
  normalizedSha256: createHash("sha256").update(bytes).digest("hex"),
  encoding: "MP3 128 kbps from full decoded PCM; no trimming",
  license: "CC0-1.0",
  review: "pending-qualified-listening-and-performer-review",
};
console.log(JSON.stringify(report, null, 2));
await writeFile(
  join(dir, "normalization.json"),
  JSON.stringify(report, null, 2) + "\n",
);
