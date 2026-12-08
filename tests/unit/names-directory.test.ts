import { expect, test } from "vitest";
import { filterNames, nameSelection } from "../../src/asma-ul-husna/directory";

const records = [
  {
    number: 2,
    arabic: "اختبار",
    transliteration: "Écho",
    meaningEn: "Synthetic text",
  },
  {
    number: 1,
    arabic: "تجربة",
    transliteration: "Alpha",
    meaningEn: "Artificial sample",
  },
];

test("directory filters synthetic Arabic, transliteration and meaning without mutation", () => {
  expect(filterNames(records, "echo", "number")).toEqual([records[0]]);
  expect(filterNames(records, "اختبار", "number")).toEqual([records[0]]);
  expect(filterNames(records, "artificial sample", "number")).toEqual([
    records[1],
  ]);
  expect(filterNames(records, "missing", "number")).toEqual([]);
  expect(
    filterNames(records, "", "alphabetical").map((row) => row.number),
  ).toEqual([1, 2]);
  expect(filterNames(records, "", "number").map((row) => row.number)).toEqual([
    1, 2,
  ]);
  expect(records.map((row) => row.number)).toEqual([2, 1]);
});

test("selection uses only current results and handles an empty directory", () => {
  expect(nameSelection(records, 1)).toEqual(records[1]);
  expect(nameSelection(records, 99)).toEqual(records[0]);
  expect(nameSelection([], null)).toBeNull();
});
