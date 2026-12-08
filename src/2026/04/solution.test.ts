import { describe, it, expect, expectTypeOf } from "vitest";
import { determineMinInstructionLength, print } from "./solution";
import { mock } from "./soloution.mocks";

describe("print", () => {
  it("prints rrr from the instruction r and the length 3", () => {
    expect(print("r", 3)).toBe("rrr");
  });
  it("prints rvrvrvr from the instruction rv and the length 7", () => {
    expect(print("rv", 7)).toBe("rvrvrvr");
  });
});

describe("determineMinInstructionLength", () => {
  it("determines 2 as the minimum length of rvrvrv", () => {
    expect(determineMinInstructionLength("rvrvrv")).toBe(2);
  });
  it("determines 2 as the minimum length of ?vrv??", () => {
    expect(determineMinInstructionLength("?vrv??")).toBe(2);
  });
  it("determines 2 as the minimum length of o??v???y", () => {
    expect(determineMinInstructionLength("o??v???y")).toBe(5);
  });
});
