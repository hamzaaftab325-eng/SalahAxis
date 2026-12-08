import type { NameRecord } from "@/engines/names";

export type NameOrder = "number" | "alphabetical";

function normalized(value: string) {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/gu, " ");
}

export function filterNames(
  records: readonly NameRecord[],
  query: string,
  order: NameOrder,
) {
  const words = normalized(query).split(" ").filter(Boolean);
  return records
    .filter((record) => {
      const text = normalized(
        [
          record.number,
          record.arabic,
          record.transliteration,
          record.meaningEn,
        ].join(" "),
      );
      return words.every((word) => text.includes(word));
    })
    .sort((a, b) =>
      order === "number"
        ? a.number - b.number
        : a.transliteration.localeCompare(b.transliteration, "en") ||
          a.number - b.number,
    );
}

export function nameSelection(
  records: readonly NameRecord[],
  selected: number | null,
) {
  return (
    records.find((record) => record.number === selected) ?? records[0] ?? null
  );
}
