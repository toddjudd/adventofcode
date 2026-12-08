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
// I feel like there's probably a regex or something that could help here.
// make a list of every possible instruction from count 2 to max lenght of the string
// use regex to find the first match..

// some times it's fun to do something dumb.. will it work though

// const rainbow = "roygbv";
// const barcodes = parseBarcodes(text);
// const longestBarcodeLength = barcodes.reduce(
//   (acc, cur) => Math.max(acc, cur.length),
//   0,
// );
// function getPermutations(arr: string[]): string[][] {
//   if (arr.length <= 1) return [arr];
//   const result: string[][] = [];

//   for (let i = 0; i < arr.length; i++) {
//     const current = arr[i] as string;
//     const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
//     const remainingPerms = getPermutations(remaining);

//     for (const perm of remainingPerms) {
//       result.push([current, ...perm]);
//     }
//   }
//   return result;
// }

// const permutations = getPermutations(rainbow.split(""));
// writeFileSync(join(__dirname, "./permutations.txt"), permutations.join("\n"));

// This only write all the permutations using 7 digits.. to do from 2 to say 18 would be impossible..
// Total lines: over 121.9 trillion lines not storable on disk or in memory
// actual attempt ---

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
