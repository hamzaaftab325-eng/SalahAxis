/** Exact offset transitions from a reviewed, checksum-pinned IANA data release. */
const MAX_BYTES = 8 * 1024 * 1024;
const NAME = /^[A-Za-z][A-Za-z0-9._+-]*(\/[A-Za-z0-9._+-]+)*$/u;
type Segment = { start: number; end: number; offsetMs: number };

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new RangeError("Invalid civil rules object");
  return value as Record<string, unknown>;
}

export class PinnedCivilRules {
  readonly version: string;
  readonly sha256: string;
  private readonly names: Map<string, { name: string; table: number }>;
  private readonly tables: readonly (readonly number[])[];
  private readonly start: number;
  private readonly end: number;

  private constructor(value: unknown, sha256: string) {
    const data = object(value);
    if (
      data.format !== "salahaxis-civil-rules-v1" ||
      typeof data.version !== "string" ||
      !/^\d{4}[a-z]+$/.test(data.version) ||
      typeof data.sourceSha512 !== "string" ||
      !/^[0-9a-f]{128}$/.test(data.sourceSha512) ||
      data.start !== Date.UTC(1800, 0, 1) / 1000 ||
      data.end !== Date.UTC(2101, 0, 1) / 1000 ||
      !Array.isArray(data.tables) ||
      data.tables.length === 0 ||
      data.tables.length > 1024
    )
      throw new RangeError("Invalid pinned civil rule manifest");
    this.version = data.version;
    this.sha256 = sha256;
    this.start = Number(data.start) * 1000;
    this.end = Number(data.end) * 1000;
    this.tables = Object.freeze(
      data.tables.map((row: unknown) => {
        if (
          !Array.isArray(row) ||
          row.length === 0 ||
          row.length % 2 !== 1 ||
          row.length > 20001
        )
          throw new RangeError("Invalid civil transition table");
        let last = this.start / 1000;
        let offset: number | undefined;
        for (let i = 0; i < row.length; i++) {
          const v: unknown = row[i];
          if (typeof v !== "number" || !Number.isSafeInteger(v))
            throw new RangeError("Invalid civil transition value");
          if (i % 2 === 0) {
            if (Math.abs(v) > 86400 || v === offset)
              throw new RangeError("Invalid civil offset");
            offset = v;
          } else {
            if (v <= last || v >= this.end / 1000)
              throw new RangeError("Invalid civil transition order");
            last = v;
          }
        }
        return Object.freeze([...row] as number[]);
      }),
    );
    this.names = new Map();
    for (const [name, table] of Object.entries(object(data.zones))) {
      if (
        !NAME.test(name) ||
        name.length > 128 ||
        typeof table !== "number" ||
        !Number.isSafeInteger(table) ||
        table < 0 ||
        table >= this.tables.length ||
        this.names.has(name.toLowerCase())
      )
        throw new RangeError("Invalid civil timezone identity");
      this.names.set(name.toLowerCase(), { name, table });
    }
    if (
      !this.names.size ||
      this.names.size > 2048 ||
      !this.names.has("etc/utc")
    )
      throw new RangeError("Incomplete civil rule manifest");
  }

  static async open(
    bytes: Uint8Array,
    expected: string,
  ): Promise<PinnedCivilRules> {
    if (!/^[0-9a-f]{64}$/.test(expected) || bytes.length > MAX_BYTES)
      throw new RangeError("Invalid civil rule pin");
    const copy = new Uint8Array(bytes.length);
    copy.set(bytes);
    const hash = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", copy)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (hash !== expected) throw new Error("Civil rule checksum mismatch");
    return new PinnedCivilRules(
      JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(copy)),
      hash,
    );
  }

  zone(name: string): string {
    const found = this.names.get(name.toLowerCase());
    if (!found)
      throw new RangeError("Timezone unavailable in pinned IANA rules");
    return found.name;
  }

  private table(name: string): readonly number[] {
    const found = this.names.get(name.toLowerCase());
    if (!found)
      throw new RangeError("Timezone unavailable in pinned IANA rules");
    return this.tables[found.table]!;
  }

  private index(table: readonly number[], epochMs: number): number {
    if (
      !Number.isSafeInteger(epochMs) ||
      epochMs < this.start ||
      epochMs >= this.end
    )
      throw new RangeError("UTC instant outside pinned IANA rule range");
    let left = 0,
      right = (table.length - 1) / 2;
    while (left < right) {
      const mid = Math.floor((left + right + 1) / 2);
      if (table[mid * 2 - 1]! * 1000 <= epochMs) left = mid;
      else right = mid - 1;
    }
    return left;
  }

  offsetSeconds(name: string, epochMs: number): number {
    const table = this.table(name);
    return table[this.index(table, epochMs) * 2]!;
  }

  segments(name: string, start: number, end: number): Segment[] {
    if (!Number.isSafeInteger(end) || end <= start || end > this.end)
      throw new RangeError("Invalid pinned civil interval");
    const table = this.table(name);
    let index = this.index(table, start);
    let cursor = start;
    const result: Segment[] = [];
    while (cursor < end) {
      const next = table[index * 2 + 1];
      const stop = Math.min(end, next === undefined ? this.end : next * 1000);
      result.push({
        start: cursor,
        end: stop,
        offsetMs: table[index * 2]! * 1000,
      });
      cursor = stop;
      index++;
    }
    return result;
  }
}
