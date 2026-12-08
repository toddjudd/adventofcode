import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { error } from "console";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const text = readFileSync(join(__dirname, "./data.txt"), "utf-8");
export const parseBarcodes = (str: string) => {
  if (!str || !str.length) {
    throw new Error("no input to parse");
  }
  const barcodes = str.trim().split(/\r?\n/);
  if (!barcodes || !barcodes.length) {
    throw new Error(
      "barcodes failed to parse to a useable format please check input",
    );
  }
  return barcodes;
};

export const getUniqueCharacters = (barcode: string) => [
  ...new Set(barcode.replaceAll("?", "")),
];

export const print = (instruction: string, length: number) => {
  let i = 0;
  let barcode = "";

  if (length <= 0) {
    throw new Error("length must be a positive number greater than 0");
  }
  while (i < length) {
    barcode += instruction;
    i = barcode.length;
  }
  return barcode.slice(0, length);
};

export const determineMinInstructionLength = (barcode: string) => {
  let minInstructionLength = getUniqueCharacters(barcode).length;
  // handles all aaa or ??? or ?a? strings
  if (minInstructionLength <= 1) {
    return 1;
  }

  while (minInstructionLength <= barcode.length) {
    const slots = Array.from(
      { length: minInstructionLength },
      () => [] as string[],
    );

    barcode.split("").forEach((char, i) => {
      const slot = i % minInstructionLength;
      if (!slots[slot]) {
        throw new Error(
          "Atempting to push into a non existant slot. check modulous math",
        );
      }
      slots[slot].push(char);
    });

    // how can we exit earlier here.. this is good for debugging but slow.
    let minInstructionLengthValid = true;
    slots.forEach((slot) => {
      const uniqueCharacterCount = getUniqueCharacters(slot.join("")).length;
      if (uniqueCharacterCount > 1) {
        minInstructionLengthValid = false;
      }
    });

    if (minInstructionLengthValid) {
      return minInstructionLength;
    }
    minInstructionLength++;
  }
  return minInstructionLength;
};

const sumMinimumInstructions = (barcodes: string[]) =>
  barcodes.reduce((acc, cur) => acc + determineMinInstructionLength(cur), 0);

console.log(sumMinimumInstructions(parseBarcodes(text)));
// part 2 - will it chug?
// as one barcode
console.log(sumMinimumInstructions([parseBarcodes(text).join("")]));
