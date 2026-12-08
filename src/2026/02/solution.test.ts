import { describe, it, expect } from "vitest";
import {
  distanceBetweenWaypoints,
  totalDistance,
  sortyByFurthestDistance,
} from "./solution";

describe("distanceBetweenWaypoints", () => {
  it("should calculate distance from r to o", () => {
    const result = distanceBetweenWaypoints("r", "o");
    expect(result).toBe(1);
  });

  it("should calculate distance from o to g", () => {
    const result = distanceBetweenWaypoints("o", "g");
    expect(result).toBe(2);
  });

  it("should calculate distance from v to b", () => {
    const result = distanceBetweenWaypoints("v", "b");
    expect(result).toBe(5);
  });

  it("should calculate distance from v to r", () => {
    const result = distanceBetweenWaypoints("v", "r");
    expect(result).toBe(1);
  });

  it("should handle same waypoint", () => {
    const result = distanceBetweenWaypoints("r", "r");
    expect(result).toBe(6);
  });
});

describe("totalDistance", () => {
  it("A robot with program roygbv would travel a total distance of 11.", () => {
    expect(totalDistance("roygbv")).toBe(11);
  });
  it("A robot with program vbgyor would travel a total distance of 30.", () => {
    expect(totalDistance("vbgyor")).toBe(30);
  });
  it("A robot with program vvvvvv would travel a total distance of 35.", () => {
    expect(totalDistance("vvvvvv")).toBe(35);
  });
});

describe("sortyByFurthestDistance", () => {
  it("Sorts vrvbvg into rvvvbg", () => {
    expect(sortyByFurthestDistance("vrvbvg")).toBe("rvvvbg");
  });
  it("sorts vrvbvg for a total distance of 33", () => {
    expect(totalDistance(sortyByFurthestDistance("vrvbvg"))).toBe(33);
  });
  it("sorts groovyyoyo for a total distance of 33", () => {
    expect(totalDistance(sortyByFurthestDistance("groovyyoyo"))).toBe(55);
  });
  it("sorts roygbvroygbvroygbv for a total distance of 33", () => {
    expect(totalDistance(sortyByFurthestDistance("roygbvroygbvroygbv"))).toBe(
      103,
    );
  });
});
