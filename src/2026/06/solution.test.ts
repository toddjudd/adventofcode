import { describe, it, expect } from "vitest";
import { getCorners, parseGraphInput, part1 } from "./solution";
import { exampleInput } from "./solution.mock";

describe("parseGraphInput", () => {
  it("parses each line into a node and its neighbors", () => {
    const graph = parseGraphInput(exampleInput);
    expect(graph.size).toBe(9);
  });
  it("throws on empty input", () => {
    expect(() => parseGraphInput("")).toThrow();
  });
});
describe("countCorners", () => {
  it("counts 4 corners in the grid", () => {
    const graph = parseGraphInput(exampleInput);
    console.log(graph);
    expect(getCorners(graph)).toHaveLength(4);
  });
});
describe("part1", () => {
  it("finds 6 as the midpoint", () => {
    const graph = parseGraphInput(exampleInput);
    expect(part1(graph)).toBe(6);
  });
});
