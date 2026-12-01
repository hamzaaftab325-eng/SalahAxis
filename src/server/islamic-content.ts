import { createHash } from "node:crypto";
import { calculateQibla, KAABA } from "../engines/qibla";
import { NamesEngine, validateNamesSnapshot } from "../engines/names";
import evidence from "../../docs/phase-06-content-evidence.json";

async function verify() {
  let qibla = false;
  let names = false;
  try {
    const result = calculateQibla({ latitude: 33.6844, longitude: 73.0479 });
    qibla =
      result.status === "calculated" &&
      result.northReference === "true" &&
      Math.abs(result.direction - 255.91220046120006) < 1e-7 &&
      calculateQibla(KAABA).status === "unavailable" &&
      calculateQibla({ latitude: 90, longitude: 0 }).status === "unavailable" &&
      calculateQibla({
        latitude: -KAABA.latitude,
        longitude: KAABA.longitude - 180,
      }).status === "unavailable";
  } catch {
    qibla = false;
  }
  try {
    // Artificial validation labels; never a religious dataset or public response.
    const rows = Array.from({ length: 99 }, (_, i) => ({
      number: i + 1,
      arabic:
        "اختبار" +
        String.fromCharCode(0x0628 + (i % 8)) +
        String.fromCharCode(0x0633 + Math.floor(i / 8)),
      transliteration: "Synthetic label " + (i + 1),
      meaningEn: "Synthetic test meaning " + (i + 1),
    }));
    const bytes = new TextEncoder().encode(JSON.stringify(rows));
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const validated = await validateNamesSnapshot(bytes, sha256);
    const unavailable = new NamesEngine();
    names =
      validated.length === 99 &&
      validated.every((row, i) => row.number === i + 1) &&
      unavailable.all().status === "unavailable" &&
      unavailable.byNumber(1).status === "unavailable";
  } catch {
    names = false;
  }
  return { qibla, names };
}

let result: ReturnType<typeof verify> | undefined;

/** Fixed engineering probes; research evidence is historical, not a live asset test. */
export async function islamicContentRuntimeStatus() {
  const { qibla, names } = await (result ??= verify());
  return {
    qiblaProbe: qibla ? "passed" : "failed",
    namesEngine: names ? "verified" : "not-verified",
    namesDataset: "review-pending",
    namesCandidateLicense: evidence.names.preferredCandidate.license,
    namesCandidateSha256: evidence.names.preferredCandidate.candidateSha256,
    namesEvidenceRun: evidence.names.preferredCandidate.nativeValidationRun,
    adhanAudio: "technically-verified",
    adhanCandidateLicense: evidence.audio.license,
    adhanCandidateSha256: evidence.audio.normalizedSha256,
    adhanEvidenceRun: evidence.audio.run,
    authorityReview: "pending",
    publicContent: "not-available",
    evidenceScope: "recorded-research-not-live-assets",
  };
}
