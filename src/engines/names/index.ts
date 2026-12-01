export type NameRecord = Readonly<{
  number: number;
  arabic: string;
  transliteration: string;
  meaningEn: string;
}>;

export type NameSource = Readonly<{
  version: string;
  sourceUrl: string;
  license: string;
  attribution: string;
  sha256: string;
  approval: "approved";
}>;

type NameResult<T> =
  | { status: "available"; data: T; source: NameSource }
  | { status: "unavailable"; reason: "missing-approved-source" };

function checkedText(value: unknown, limit: number): string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.length > limit ||
    value !== value.trim() ||
    value !== value.normalize("NFC") ||
    /[\p{Cc}\p{Cf}]/u.test(value)
  )
    throw new RangeError("Invalid names content text");
  return value;
}

function validSource(source: NameSource): NameSource {
  if (source.approval !== "approved" || !/^[0-9a-f]{64}$/.test(source.sha256))
    throw new RangeError("Unapproved names source");
  const url = new URL(source.sourceUrl);
  if (url.protocol !== "https:" || url.username || url.password)
    throw new RangeError("Invalid names source URL");
  checkedText(source.version, 100);
  checkedText(source.license, 100);
  checkedText(source.attribution, 1024);
  return Object.freeze({ ...source });
}

/** Check a research snapshot without making it an approved dataset. */
export async function validateNamesSnapshot(
  bytes: Uint8Array,
  expectedSha256: string,
): Promise<readonly NameRecord[]> {
  if (!/^[0-9a-f]{64}$/.test(expectedSha256))
    throw new RangeError("Invalid names checksum");
  if (bytes.length < 1 || bytes.length > 256 * 1024)
    throw new RangeError("Names dataset size out of bounds");
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", copy)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  if (hash !== expectedSha256) throw new Error("Names checksum mismatch");
  const value: unknown = JSON.parse(
    new TextDecoder("utf-8", { fatal: true }).decode(copy),
  );
  if (!Array.isArray(value) || value.length !== 99)
    throw new RangeError("Expected 99 numbered records");
  const names: NameRecord[] = [];
  const seen = new Set<string>();
  for (const item of value as unknown[]) {
    if (!item || typeof item !== "object" || Array.isArray(item))
      throw new RangeError("Invalid names record");
    const row = item as Record<string, unknown>;
    if (row.number !== names.length + 1)
      throw new RangeError("Invalid names numbering");
    const arabic = checkedText(row.arabic, 120);
    if (
      !/\p{Script=Arabic}/u.test(arabic) ||
      !/^[\p{Script=Arabic}\p{M} ]+$/u.test(arabic)
    )
      throw new RangeError("Invalid Arabic label");
    const key = arabic
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/ +/g, " ");
    if (seen.has(key)) throw new RangeError("Duplicate Arabic label");
    seen.add(key);
    names.push(
      Object.freeze({
        number: names.length + 1,
        arabic,
        transliteration: checkedText(row.transliteration, 120),
        meaningEn: checkedText(row.meaningEn, 512),
      }),
    );
  }
  return Object.freeze(names);
}

/** Integrity and schema validation, not authentication of religious approval. */
export class NamesDataset {
  private constructor(
    readonly source: NameSource,
    private readonly names: readonly NameRecord[],
  ) {}

  static async open(
    bytes: Uint8Array,
    metadata: NameSource,
  ): Promise<NamesDataset> {
    const source = validSource(metadata);
    const names = await validateNamesSnapshot(bytes, source.sha256);
    return new NamesDataset(source, names);
  }

  all(): readonly NameRecord[] {
    return this.names;
  }

  byNumber(number: number): NameRecord {
    if (!Number.isSafeInteger(number) || number < 1 || number > 99)
      throw new RangeError("Name number must be an integer 1–99");
    return this.names[number - 1]!;
  }
}

/** No default source until licensing and qualified review are recorded. */
export class NamesEngine {
  constructor(private readonly dataset?: NamesDataset) {}

  all(): NameResult<readonly NameRecord[]> {
    return this.dataset
      ? {
          status: "available",
          data: this.dataset.all(),
          source: this.dataset.source,
        }
      : { status: "unavailable", reason: "missing-approved-source" };
  }

  byNumber(number: number): NameResult<NameRecord> {
    if (!Number.isSafeInteger(number) || number < 1 || number > 99)
      throw new RangeError("Name number must be an integer 1–99");
    return this.dataset
      ? {
          status: "available",
          data: this.dataset.byNumber(number),
          source: this.dataset.source,
        }
      : { status: "unavailable", reason: "missing-approved-source" };
  }
}
