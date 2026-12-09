import { describe, it, expect } from "vitest";
import {
  append,
  mult,
  div,
  replace,
  oct,
  bksp,
  buttonConfigs,
  getBtnConfig,
  pressButton,
  part1,
  getAllPermutations,
} from "./solution";
import { get } from "http";

describe("append", () => {
  it("changes display from 0 to 1", () => {
    expect(append(0, 1)).toBe(1);
  });
  it("changes display from 1 to 11", () => {
    expect(append(1, 1)).toBe(11);
  });
});
describe("mult", () => {
  it("multiplies 0 by anything to 0", () => {
    expect(mult(0, 20)).toBe(0);
  });
  it("multiplies 2 by 2 to 4", () => {
    expect(mult(2, 2)).toBe(4);
  });
});
describe("div", () => {
  it("divides 10 by 2 to get 5", () => {
    expect(div(10, 2)).toBe(5);
  });
  it("divides 11 by 2 and rounds down to get 5", () => {
    expect(div(11, 2)).toBe(5);
  });
});
describe("replace", () => {
  it("replaces 1 with 8 in 101 to get 808", () => {
    expect(replace(101, 8, 1)).toBe(808);
  });
});
describe("oct", () => {
  it("converts 123 to 173", () => {
    expect(oct(123)).toBe(173);
  });
  it("converts 0 to 0", () => {
    expect(oct(0)).toBe(0);
  });
});
describe("bksp", () => {
  it("its removes the last character of 123 to get 12", () => {
    expect(bksp(123)).toBe(12);
  });
  it("resets to 0 when removing the last character", () => {
    expect(bksp(1)).toBe(0);
  });
});
describe("getAllPermutations", () => {
  it("finds all permutations for abc", () => {
    expect(getAllPermutations(["a", "b", "c"], 3)).toHaveLength(39);
  });
});
describe("getBtnConfig", () => {
  it("gets correct button config for append", () => {
    expect(getBtnConfig("[1]")).toEqual(buttonConfigs[0]);
  });
});
describe("pressButton", () => {
  it("presses the append button", () => {
    expect(pressButton(11, "[1]")).toBe(111);
  });
  it("presses the replace button", () => {
    expect(pressButton(11, "[1->8]")).toBe(88);
  });
  it("presses the bksp button", () => {
    expect(pressButton(11, "[bksp]")).toBe(1);
  });
});

describe("part1", () => {
  it("solves for the example", () => {
    expect(part1("[9] [*9] [/2] [1->9] [oct] [bksp]")).toBe(4268);
  });
});
