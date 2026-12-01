import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  NamesDataset,
  NamesEngine,
  type NameSource,
} from "../../src/engines/names";

// Artificial labels only; never a source of religious names.
const rows = () =>
  Array.from({ length: 99 }, (_, i) => ({
    number: i + 1,
    arabic:
      "اختبار" +
      String.fromCharCode(0x0628 + (i % 8)) +
      String.fromCharCode(0x0633 + Math.floor(i / 8)),
    transliteration: "Synthetic label " + (i + 1),
    meaningEn: "Synthetic test meaning " + (i + 1),
  }));

function pack(value: unknown) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  const source: NameSource = {
    version: "synthetic-test-only",
    sourceUrl: "https://example.org/synthetic",
    license: "test-only",
    attribution: "Synthetic data; no religious content",
    sha256: createHash("sha256").update(bytes).digest("hex"),
    approval: "approved",
  };
  return { bytes, source };
}

describe("names dataset integrity and retrieval", () => {
  it("has no default religious data and rejects invalid numbers", () => {
    const engine = new NamesEngine();
    expect(engine.all()).toEqual({
      status: "unavailable",
      reason: "missing-approved-source",
    });
    expect(engine.byNumber(1)).toEqual(engine.all());
    for (const number of [0, 100, 1.5, NaN, Infinity])
      expect(() => engine.byNumber(number)).toThrow(RangeError);
  });

  it("opens an immutable numbered synthetic collection", async () => {
    const { bytes, source } = pack(rows());
    const dataset = await NamesDataset.open(bytes, source);
    const engine = new NamesEngine(dataset);
    expect(dataset.all()).toHaveLength(99);
    expect(engine.all().status).toBe("available");
    for (let number = 1; number <= 99; number++)
      expect(engine.byNumber(number)).toEqual({
        status: "available",
        data: dataset.all()[number - 1],
        source,
      });
    expect(Object.isFrozen(dataset.all())).toBe(true);
    expect(Object.isFrozen(dataset.byNumber(1))).toBe(true);
    expect(Object.isFrozen(dataset.source)).toBe(true);
  });

  it("rejects corrupted bytes, count, numbering, duplicate labels and unsafe text", async () => {
    const valid = pack(rows());
    await expect(
      NamesDataset.open(valid.bytes, {
        ...valid.source,
        sha256: "0".repeat(64),
      }),
    ).rejects.toThrow("checksum");
    const bad = [
      rows().slice(1),
      rows().map((row, i) => (i === 0 ? { ...row, number: 2 } : row)),
      rows().map((row, i) =>
        i === 1 ? { ...row, arabic: rows()[0]!.arabic } : row,
      ),
      rows().map((row, i) => (i === 0 ? { ...row, meaningEn: "" } : row)),
      rows().map((row, i) => (i === 0 ? { ...row, arabic: "Latin" } : row)),
      rows().map((row, i) =>
        i === 0 ? { ...row, transliteration: "unsafe\u202e" } : row,
      ),
    ];
    for (const value of bad) {
      const { bytes, source } = pack(value);
      await expect(NamesDataset.open(bytes, source)).rejects.toThrow();
    }
  });
});
