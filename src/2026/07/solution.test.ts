import { describe, it, expect } from "vitest";
import {
  parseInstruction,
  findMidpoint,
  findFromMidpoint,
  translatePoint,
  findLeafs,
  solveMidpoint,
  dfs,
  solveLinear,
} from "./solution";
import { exampleInput } from "./solution.mock";

describe("parseInput", () => {
  it("parses lines into instructions", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    expect(locations).lengthOf(9);
    expect(relations).lengthOf(5);
  });
  it("keeps multi-letter names whole", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    expect(locations.get("SHOVEL")).toBeDefined();
  });
  it("throws on empty input", () => {
    expect(() => parseInstruction("")).toThrow();
  });
});

describe("findLeafs", () => {
  it("finds 3 leafs in example input", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    expect(findLeafs(locations)).toHaveLength(3);
  });
});

describe("findMidpoint", () => {
  it("finds the midpoint between 0,0 and 10,10", () => {
    expect(findMidpoint([0, 0], [10, 10])).toStrictEqual([5, 5]);
  });
  it("finds the midpoint between -10,10 and 10,-10", () => {
    expect(findMidpoint([-10, 10], [10, -10])).toStrictEqual([0, 0]);
  });
});
describe("findFromMidpoint", () => {
  it("finds the 10,10 knowing 5,5 between 0,0 and the soloution", () => {
    expect(findFromMidpoint([0, 0], [5, 5])).toStrictEqual([10, 10]);
  });
  it("finds the 10,10 knowing 5,5 between 0,0 and the soloution", () => {
    expect(findFromMidpoint([-10, 10], [0, 0])).toStrictEqual([10, -10]);
  });
});

describe("solveMidpoint", () => {
  it("finds the midpoint when b is undefined", () => {
    expect(solveMidpoint([[0, 0], undefined, [10, 10]])).toStrictEqual([5, 5]);
  });
  it("finds the midpoint when a is undefined", () => {
    expect(solveMidpoint([undefined, [0, 0], [10, 10]])).toStrictEqual([
      -10, -10,
    ]);
  });
  it("finds the midpoint when c is undefined", () => {
    expect(solveMidpoint([[-5, -5], [0, 0], undefined])).toStrictEqual([5, 5]);
  });
});

describe("translatePoint", () => {
  it("translates 1,1 by -10,10", () => {
    expect(translatePoint(-10, 10, [1, 1])).toStrictEqual([-9, 11]);
  });

  it("translates from the destination", () => {
    expect(translatePoint(-10, 10, [1, 1], false)).toStrictEqual([11, -9]);
  });
});

describe("dfs", () => {
  it("walks the graph", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    const results = dfs(locations, relations, "SHOVEL");
    expect(results).toHaveLength(7);
  });
  it("determines SHOVEL is at 10185,13797", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    const results = dfs(locations, relations, "SHOVEL");
    expect(results.get("SHOVEL")).toEqual(
      expect.objectContaining({ position: [10185, 13797] }),
    );
  });
});

describe("solveLinear", () => {
  it("matches dfs on the example", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    expect(solveLinear(locations, relations, "SHOVEL")).toStrictEqual([
      10185, 13797,
    ]);
  });
  it("solves a point only fixed by relations together", () => {
    // M = (A + X) / 2 and M = X + (1, 0)  =>  X = (-2, 0)
    const [locations, relations] = parseInstruction(
      "A is at 0,0\nM is between A and X\nM is +1,+0 from X",
    );
    expect(dfs(locations, relations, "X").get("X")).toBeUndefined();
    expect(solveLinear(locations, relations, "X")).toStrictEqual([-2, 0]);
  });
});
