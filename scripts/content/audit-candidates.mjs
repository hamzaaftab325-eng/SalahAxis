// Non-distributing source research. Only aggregate evidence is written.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

const dir = process.argv[2];
const pin = JSON.parse(
  await readFile("docs/phase-06-content-candidates.json", "utf8"),
);
const hash = (algorithm, bytes) =>
  createHash(algorithm).update(bytes).digest("hex");
const gitBlob = (bytes) =>
  hash(
    "sha1",
    Buffer.concat([Buffer.from("blob " + bytes.length + "\0"), bytes]),
  );
const data = await readFile(join(dir, "names.json"));
const license = await readFile(join(dir, "names-LICENSE"));
assert.equal(data.length, pin.names.bytes);
assert.equal(gitBlob(data), pin.names.gitBlob);
assert.equal(gitBlob(license), pin.names.licenseBlob);
assert.match(license.toString("utf8"), /MIT License/);
const names = JSON.parse(
  new TextDecoder("utf-8", { fatal: true }).decode(data),
);
assert.equal(names.length, 99);
const issues = [];
const seen = new Map();
for (const [index, row] of names.entries()) {
  const number = index + 1;
  if (row.id !== number) issues.push({ number, issue: "numbering" });
  for (const [field, value] of [
    ["arabic", row["ar-enhanced"]],
    ["transliteration", row.transliteration?.iso],
    ["meaningEn", row.name?.en],
  ]) {
    if (typeof value !== "string" || !value.trim()) {
      issues.push({ number, field, issue: "missing-text" });
      continue;
    }
    if (
      value !== value.trim() ||
      value !== value.normalize("NFC") ||
      /[\p{Cc}\p{Cf}]/u.test(value)
    )
      issues.push({
        number,
        field,
        issue: "normalization-or-control-character",
      });
    if (field === "arabic") {
      if (
        !/\p{Script=Arabic}/u.test(value) ||
        !/^[\p{Script=Arabic}\p{M} ]+$/u.test(value)
      )
        issues.push({ number, field, issue: "unexpected-script" });
      const key = value
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .trim()
        .replace(/ +/g, " ");
      if (seen.has(key))
        issues.push({
          number,
          field,
          issue: "duplicate",
          other: seen.get(key),
        });
      seen.set(key, number);
    }
  }
}
const audioPath = join(dir, "adhan.ogg");
const audio = await readFile(audioPath);
assert.equal(audio.length, pin.audio.bytes);
assert.equal(hash("sha1", audio), pin.audio.sha1);
assert.equal(audio.subarray(0, 4).toString("ascii"), "OggS");
const media = JSON.parse(
  execFileSync(
    "ffprobe",
    ["-v", "error", "-show_format", "-show_streams", "-of", "json", audioPath],
    { encoding: "utf8" },
  ),
);
assert.equal(media.streams.length, 1);
assert.equal(media.streams[0].codec_type, "audio");
assert.equal(media.streams[0].codec_name, "vorbis");
const duration = Number(media.format.duration);
assert.ok(Math.abs(duration - pin.audio.durationSeconds) < 0.25);
execFileSync(
  "ffmpeg",
  ["-v", "error", "-xerror", "-i", audioPath, "-f", "null", "-"],
  { stdio: "pipe", timeout: 60000 },
);
const report = {
  names: {
    sourceBlob: pin.names.gitBlob,
    sha256: hash("sha256", data),
    records: names.length,
    issues,
    declaredLicense: pin.names.license,
    approval: pin.names.review,
  },
  audio: {
    sha1: pin.audio.sha1,
    sha256: hash("sha256", audio),
    bytes: audio.length,
    durationSeconds: duration,
    codec: media.streams[0].codec_name,
    channels: media.streams[0].channels,
    sampleRate: media.streams[0].sample_rate,
    decoded: true,
    declaredLicense: pin.audio.license,
    approval: pin.audio.review,
  },
  scope:
    "integrity and schema research only; neither asset approved or redistributed",
};
console.log(JSON.stringify(report, null, 2));
await writeFile(
  join(dir, "report.json"),
  JSON.stringify(report, null, 2) + "\n",
);
