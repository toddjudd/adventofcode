import { describe, it, expect } from "vitest";
import {
  parseInstruction,
  findMidpoint,
  findFromMidpoint,
  translatePoint,
  findLeafs,
  solveMidpoint,
  // dfs,
} from "./solution";
import { exampleInput } from "./solution.mock";

describe.only("parseInput", () => {
  it("parses lines into instructions", () => {
    const [locations, relations] = parseInstruction(exampleInput);
    console.log(locations);
    console.log(relations);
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

// describe("dfs", () => {
//   const results = dfs(new Map(parseInstruction(exampleInput)), "SHOVEL");
//   it("walks the graph", () => {
//     expect(results).toHaveLength(7);
//   });
//   it("determines SHOVEL is at 10185,13797", () => {
//     expect(results.get("SHOVEL")).toEqual(
//       expect.objectContaining({ position: [10185, 13797] }),
//     );
//   });
// });
