import { describe, it, expect, expectTypeOf } from "vitest";
import {
  parse2DForest,
  distanceToEdge,
  countGridAllignedSquares,
  midpointBetweenPoints,
  findCornersByMidline,
  mapTrees,
  countSquares,
} from "./solution";
import {
  mockForest1Sq,
  mockForest1SqAlt1,
  mockForest1SqAlt2,
  mockForest1SqAlt3,
  mockForest30Sq,
  mockForestArray1Sq,
  mockForestNoGrid196Sq,
  mockForestNoGrid5Sq,
} from "./soloution.mocks";

describe("Function", () => {
  it("Parses the forest input into a 2d array of numbers", () => {
    expect(parse2DForest(mockForest1Sq)).toStrictEqual(mockForestArray1Sq);
  });
});

describe("distanceToEdge", () => {
  it("calculates [0,0] and [4,4] as 4", () => {
    expect(distanceToEdge([0, 0], [4, 4])).toBe(4);
  });
  it("calculates [3,0] and [4,4] as 1", () => {
    expect(distanceToEdge([3, 0], [4, 4])).toBe(1);
  });
  it("calculates [0,3] and [4,4] as 1", () => {
    expect(distanceToEdge([0, 3], [4, 4])).toBe(1);
  });
  it("calculates [4,4] and [4,4] as 0", () => {
    expect(distanceToEdge([4, 4], [4, 4])).toBe(0);
  });
});

describe("countGridAllignedSquares", () => {
  it("Counts 1 square in mockForestArray1Sq", () => {
    expect(countGridAllignedSquares(mockForestArray1Sq)).toBe(1);
  });
  it("Counts 1 square in mockForestArray1SqAlt1", () => {
    expect(countGridAllignedSquares(parse2DForest(mockForest1SqAlt1))).toBe(1);
  });
  it("Counts 1 square in mockForestArray1SqAlt2", () => {
    expect(countGridAllignedSquares(parse2DForest(mockForest1SqAlt2))).toBe(1);
  });
  it("Counts 1 square in mockForestArray1SqAlt3", () => {
    expect(countGridAllignedSquares(parse2DForest(mockForest1SqAlt3))).toBe(1);
  });
  it("Counts 1 square in mockForestArray30Sq", () => {
    expect(countGridAllignedSquares(parse2DForest(mockForest30Sq))).toBe(30);
  });
});

describe("midpointBetweenPoints", () => {
  it("finds 3,3 as the midpoint between 4,2 and 5,4", () => {
    expect(midpointBetweenPoints([4, 2], [5, 4])).toStrictEqual([4.5, 3]);
  });
  it("finds .5,.5 as the midpoint between 1,1 and 0,0", () => {
    expect(midpointBetweenPoints([0, 0], [1, 1])).toStrictEqual([0.5, 0.5]);
  });
});

describe("findCornersByMidline", () => {
  it("finds 0,1 and 1,0 as the remaining corners for points 1,1 and 0,0", () => {
    expect(findCornersByMidline([0, 0], [1, 1])).toEqual(
      expect.arrayContaining([
        [0, 1],
        [1, 0],
      ]),
    );
  });
  it("finds 2,5 and 4,1 as the remaining corners for points 1,2v and 5,4", () => {
    expect(findCornersByMidline([1, 2], [5, 4])).toEqual(
      expect.arrayContaining([
        [2, 5],
        [4, 1],
      ]),
    );
  });
});

describe("mapTrees", () => {
  it("maps the 4 trees in mockForestArray1Sq", () => {
    const map = mapTrees(mockForestArray1Sq);
    expect(map).toBeInstanceOf(Map);
    expect(map).toHaveLength(4);
    expect(map).toEqual(
      new Map([
        [[0, 0].toString(), expect.anything()],
        [[4, 0].toString(), expect.anything()],
        [[0, 4].toString(), expect.anything()],
        [[4, 4].toString(), expect.anything()],
      ]),
    );
  });
});

describe("countSquares", () => {
  it("Counts 1 square in mockForestArray1Sq", () => {
    expect(countSquares(mockForestArray1Sq)).toBe(1);
  });
  it("Counts 1 square in mockForestArray1SqAlt1", () => {
    expect(countSquares(parse2DForest(mockForest1SqAlt1))).toBe(1);
  });
  it("Counts 1 square in mockForestArray1SqAlt2", () => {
    expect(countSquares(parse2DForest(mockForest1SqAlt2))).toBe(1);
  });
  it("Counts 1 square in mockForestNoGrid5Sq", () => {
    expect(countSquares(parse2DForest(mockForestNoGrid5Sq))).toBe(5);
  });
  it("Counts 1 square in mockForestNoGrid196Sq", () => {
    expect(countSquares(parse2DForest(mockForestNoGrid196Sq))).toBe(196);
  });
});
