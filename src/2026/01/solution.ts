import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const listOfIds = readFileSync(join(__dirname, "./data.txt"), "utf-8");

type IdCount = readonly [id: number, count: number];

const parseIds = (input: string): number[] => {
  const lines = input
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim());

  if (lines.length === 0 || lines.every((line) => line === "")) {
    throw new Error("Input must contain at least one ID");
  }

  return lines.map((id, index) => {
    if (!/^\d+$/.test(id)) {
      throw new Error(`Invalid ID on line ${index + 1}: "${id}"`);
    }

    const numericId = Number(id);
    if (!Number.isSafeInteger(numericId)) {
      throw new Error(
        `ID on line ${index + 1} is outside the safe integer range`,
      );
    }

    return numericId;
  });
};

const countIds = (ids: readonly number[]): Map<number, number> => {
  const countById = new Map<number, number>();

  for (const id of ids) {
    countById.set(id, (countById.get(id) ?? 0) + 1);
  }

  return countById;
};

const sortByCount = (counts: Map<number, number>): IdCount[] =>
  [...counts].sort(
    ([idA, countA], [idB, countB]) => countB - countA || idA - idB,
  );

const productOfIds = (ids: readonly IdCount[]): number =>
  ids.reduce((product, [id]) => product * id, 1);

const ids = parseIds(listOfIds);
const descendingSortByCount = sortByCount(countIds(ids));

console.log(productOfIds(descendingSortByCount.slice(0, 3)));
console.log(productOfIds(descendingSortByCount.slice(-3)));
