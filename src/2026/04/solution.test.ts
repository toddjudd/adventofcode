import { describe, it, expect } from "vitest";
import {
  determineMinInstructionLength,
  getUniqueCharacters,
  isValidInstructionLength,
  parseBarcodes,
  part1,
  part2,
  print,
  sumMinimumInstructions,
} from "./solution";
import { mock } from "./solution.mocks";

describe("parseBarcodes", () => {
  it("splits the input into one barcode per line", () => {
    expect(parseBarcodes("rv?\r\n??b\n")).toStrictEqual(["rv?", "??b"]);
  });
  it("throws on empty input", () => {
    expect(() => parseBarcodes("")).toThrow("no input to parse");
  });
  it("throws on whitespace-only input", () => {
    expect(() => parseBarcodes("  \n ")).toThrow("no input to parse");
  });
});

describe("getUniqueCharacters", () => {
  it("returns each character once, ignoring ?", () => {
    expect(getUniqueCharacters("r?vrv?")).toStrictEqual(["r", "v"]);
  });
  it("returns nothing for an all-? barcode", () => {
    expect(getUniqueCharacters("???")).toStrictEqual([]);
  });
});

describe("print", () => {
  it("prints rrr from the instruction r and the length 3", () => {
    expect(print("r", 3)).toBe("rrr");
  });
  it("prints rvrvrvr from the instruction rv and the length 7", () => {
    expect(print("rv", 7)).toBe("rvrvrvr");
  });
  it("truncates when the length is shorter than the instruction", () => {
    expect(print("rgb", 2)).toBe("rg");
  });
  it("throws on an empty instruction instead of looping forever", () => {
    expect(() => print("", 3)).toThrow("instruction must not be empty");
  });
  it("throws on a non-positive length", () => {
    expect(() => print("r", 0)).toThrow("length must be a positive number");
  });
});

describe("isValidInstructionLength", () => {
  it("accepts a length whose slots all agree", () => {
    expect(isValidInstructionLength("rvrvrv", 2)).toBe(true);
  });
  it("rejects a length where a slot holds two different characters", () => {
    expect(isValidInstructionLength("rvrvrv", 3)).toBe(false);
  });
  it("lets ? match any character in its slot", () => {
    expect(isValidInstructionLength("?vrv??", 2)).toBe(true);
  });
});

describe("determineMinInstructionLength", () => {
  it("determines 2 as the minimum length of rvrvrv", () => {
    expect(determineMinInstructionLength("rvrvrv")).toBe(2);
  });
  it("determines 2 as the minimum length of ?vrv??", () => {
    expect(determineMinInstructionLength("?vrv??")).toBe(2);
  });
  it("determines 5 as the minimum length of o??v???y", () => {
    expect(determineMinInstructionLength("o??v???y")).toBe(5);
  });
  it("determines 1 as the minimum length of a barcode with one character", () => {
    expect(determineMinInstructionLength("aaa")).toBe(1);
  });
  it("determines 1 as the minimum length of an all-? barcode", () => {
    expect(determineMinInstructionLength("???")).toBe(1);
  });
  it("falls back to the full barcode length when nothing repeats", () => {
    expect(determineMinInstructionLength("abca")).toBe(3);
    expect(determineMinInstructionLength("abcb")).toBe(4);
  });
  it("throws on an empty barcode", () => {
    expect(() => determineMinInstructionLength("")).toThrow(
      "barcode must not be empty",
    );
  });
});

describe("sumMinimumInstructions", () => {
  it("sums the minimum instruction length of every mock barcode", () => {
    // rgbrgbrgbr=3, ?rv=2, o??v???y=5, ??bg?v??=4, ??b?????=1, ???=1
    expect(sumMinimumInstructions(parseBarcodes(mock))).toBe(16);
  });
});

describe("part1 / part2", () => {
  it("part1 scores each barcode separately", () => {
    expect(part1(mock)).toBe(16);
  });
  it("part2 scores all barcodes joined as one", () => {
    // "rvrvr?" repeats the instruction "rv"
    expect(part2("rv\nrv\nr?")).toBe(2);
  });
});
