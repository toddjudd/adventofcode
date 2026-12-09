import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const WILDCARD = "?";

// A barcode is printed by repeating a short instruction ("rv" -> "rvrvrv...").
// "?" is a smudged character that could be anything. We want the shortest
// instruction that could have printed each barcode.

export const parseBarcodes = (str: string) => {
  const trimmed = str?.trim();
  if (!trimmed) {
    throw new Error("no input to parse");
  }
  return trimmed.split(/\r?\n/).map((line) => line.trim());
};

export const getUniqueCharacters = (barcode: string) => [
  ...new Set(barcode.replaceAll(WILDCARD, "")),
];

export const print = (instruction: string, length: number) => {
  if (!instruction) {
    throw new Error("instruction must not be empty");
  }
  if (length <= 0) {
    throw new Error("length must be a positive number greater than 0");
  }
  return instruction
    .repeat(Math.ceil(length / instruction.length))
    .slice(0, length);
};

// An instruction of `length` is valid when every position that lands on the
// same repeat slot (index % length) agrees on one character, ignoring "?".
export const isValidInstructionLength = (barcode: string, length: number) => {
  const slots: (string | undefined)[] = new Array(length);
  for (let i = 0; i < barcode.length; i++) {
    const char = barcode[i]!;
    if (char === WILDCARD) {
      continue;
    }
    const slot = i % length;
    if (slots[slot] === undefined) {
      slots[slot] = char;
    } else if (slots[slot] !== char) {
      return false;
    }
  }
  return true;
};

export const determineMinInstructionLength = (barcode: string) => {
  if (!barcode) {
    throw new Error("barcode must not be empty");
  }
  // Each distinct character needs its own slot, so that is the lower bound.
  // An all-"?" barcode has none, but still needs an instruction of length 1.
  let length = Math.max(1, getUniqueCharacters(barcode).length);
  // At length === barcode.length every slot holds one character, so this always terminates.
  while (!isValidInstructionLength(barcode, length)) {
    length++;
  }
  return length;
};

export const sumMinimumInstructions = (barcodes: string[]) =>
  barcodes.reduce((acc, cur) => acc + determineMinInstructionLength(cur), 0);

// Part 1: sum the minimum instruction length of every barcode.
export const part1 = (text: string) =>
  sumMinimumInstructions(parseBarcodes(text));

// Part 2: treat all barcodes joined end to end as a single barcode.
export const part2 = (text: string) =>
  sumMinimumInstructions([parseBarcodes(text).join("")]);

const isEntryPoint = resolve(process.argv[1] ?? "") === __filename;
if (isEntryPoint) {
  const text = readFileSync(join(__dirname, "./data.txt"), "utf-8");
  console.log(part1(text));
  console.log(part2(text));
}
