import { readFileSync } from "fs";
import { join, resolve } from "path";

export type Coordinates = [number, number];
// export type Instruction = {
//   node: string;
//   position?: Coordinates;
//   translation?: Coordinates;
//   midpoint: boolean;
//   // fn?: (
//   //   dx: number,
//   //   dy: number,
//   //   point: Coordinates,
//   // ) => Coordinates | ((a: Coordinates, b: Coordinates) => Coordinates);
//   neighbors: string[];
// };

export type Relation =
  | {
      type: "midpoint";
      points: [string, string, string];
      midpoint: string;
    }
  | {
      type: "translation";
      points: [string, string];
      origin: string;
      distance: [number, number];
    };

export type Location = {
  position?: Coordinates;
  relations: number[];
};

export const findMidpoint = (a: Coordinates, c: Coordinates) =>
  [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2] as Coordinates;

export const findFromMidpoint = (a: Coordinates, b: Coordinates) =>
  [2 * b[0] - a[0], 2 * b[1] - a[1]] as Coordinates;

export const solveMidpoint = ([a, b, c]: (Coordinates | undefined)[]) => {
  if (a && c) return findMidpoint(a, c);

  return findFromMidpoint(a ?? c!, b!);
};

export const translatePoint = (
  dx: number,
  dy: number,
  point: Coordinates,
  isOrigin = true,
) => {
  if (isOrigin) {
    return [point[0] + dx, point[1] + dy] as Coordinates;
  }
  return [point[0] - dx, point[1] - dy] as Coordinates;
};

export const findLeafs = (graph: Map<string, Location>) =>
  [...graph.values()].filter(({ position }) => !!position);

export const parseInstruction = (input: string) => {
  if (!input || !input.length) {
    throw new Error("Input is empty");
  }

  const locations = new Map<string, Location>();
  const relations: Relation[] = [];

  const steps = input
    .trim()
    .split(/\r?\n/)
    .forEach((step) => {
      const node = step.match(/^(\w+) /)?.[1];
      const position = step
        .match(/^\w+ is at (\d+),(\d+)/)
        ?.slice(1, 3)
        .map((x) => Number(x)) as Coordinates;
      const translation = step
        .match(/^\w+ is ([+-]\d+),([+-]\d+)/)
        ?.slice(1, 3)
        .map((x) => Number(x)) as Coordinates;
      const midpoint = !!step.match(/between/)?.[0];
      const neighbors = step
        .match(/(?:from|between) (\w+)(?: and (\w+))?/)
        ?.slice(1)
        .filter((x) => x !== undefined)
        .map(
          (neighbor) =>
            [
              neighbor,
              locations.get(neighbor) || {
                position: undefined,
                relations: [],
              },
            ] as [string, Location],
        );

      if (!node) {
        throw new Error("No node parsed");
      }

      const location = locations.get(node) || { position, relations: [] };
      if (position) {
        location.position = position;
        locations.set(node, location);
        return;
      }

      if (!neighbors) {
        throw new Error(
          "Point is not fixed and no Neighbors were found Step failed to parse.",
        );
      }

      if (translation) {
        const neighbor = neighbors[0];
        if (!neighbor) {
          throw new Error(
            `1 Neighbor expected when relation type is translation. Received ${neighbors.length} neighbor(s)`,
          );
        }
        const relation = {
          type: "translation",
          points: [node, neighbors[0]?.[0]!],
          distance: translation,
          origin: neighbors[0]?.[0]!,
        } satisfies Relation;

        const r = relations.push(relation) - 1;
        location.relations.push(r);
        locations.set(node, location);

        neighbor[1].relations.push(r);

        locations.set(neighbor[0], {
          position: neighbor[1].position,
          relations: neighbor[1].relations,
        });

        return;
      }

      if (midpoint) {
        const neighborA = neighbors[0];
        const neighborB = neighbors[1];
        if (!neighbors || neighbors.length !== 2 || !neighborA || !neighborB) {
          throw new Error(
            `2 Neighbor expected when relation type is midpoint. Received ${neighbors.length} neighbor(s)`,
          );
        }

        const relation = {
          type: "midpoint",
          points: [neighborA[0], node, neighborB[0]],
          midpoint: node,
        } satisfies Relation;

        const r = relations.push(relation) - 1;
        location.relations.push(r);
        locations.set(node, location);
        neighborA[1].relations.push(r);

        locations.set(neighborA[0], {
          position: neighborA[1].position,
          relations: neighborA[1].relations,
        });
        neighborB[1].relations.push(r);

        locations.set(neighborB[0], {
          position: neighborB[1].position,
          relations: neighborB[1].relations,
        });

        return;
      }
    });

  return [locations, relations] as const;
};

// Backward chaining: to solve a point, try each relation it belongs to and
// recursively solve the other points in that relation. `visiting` breaks
// cycles (X -> WJB -> X) now that relations can be walked in either direction.
export const dfs = (
  locations: Map<string, Location>,
  relations: Relation[],
  start: string,
) => {
  const results = new Map<string, Location>();
  const visiting = new Set<string>();

  const solve = (node: string): Coordinates | undefined => {
    const known = results.get(node)?.position;
    if (known) return known;

    const location = locations.get(node);
    if (!location) throw new Error(`Unknown location ${node}`);

    if (location.position) {
      results.set(node, location);
      return location.position;
    }

    if (visiting.has(node)) return undefined;
    visiting.add(node);

    let position: Coordinates | undefined;
    for (const r of location.relations) {
      const relation = relations[r];
      if (!relation) throw new Error(`Relation ${r} does not exist`);
      position = solveRelation(relation, node, solve);
      if (position) break;
    }

    visiting.delete(node);
    if (position) results.set(node, { ...location, position });
    return position;
  };

  solve(start);
  return results;
};

const solveRelation = (
  relation: Relation,
  node: string,
  solve: (node: string) => Coordinates | undefined,
): Coordinates | undefined => {
  const points: (Coordinates | undefined)[] = [];
  for (const point of relation.points) {
    if (point === node) {
      points.push(undefined);
      continue;
    }
    const position = solve(point);
    if (!position) return undefined;
    points.push(position);
  }

  if (relation.type === "midpoint") return solveMidpoint(points);

  // points = [destination, origin]; destination = origin + distance
  const [dx, dy] = relation.distance;
  const solvingDestination = relation.points[0] === node;
  return translatePoint(
    dx,
    dy,
    (solvingDestination ? points[1] : points[0])!,
    solvingDestination,
  );
};

export const solveLinear = (
  locations: Map<string, Location>,
  relations: Relation[],
  target: string,
): Coordinates | undefined => {
  const fixed = locations.get(target)?.position;
  if (fixed) return fixed;

  const unknowns = [...locations.keys()].filter(
    (name) => !locations.get(name)!.position,
  );
  const column = new Map(unknowns.map((name, i) => [name, i]));
  const targetColumn = column.get(target);
  if (targetColumn === undefined) return undefined;
  const width = unknowns.length;

  const solveAxis = (axis: 0 | 1) => {
    const rows = relations.map((relation) => {
      const terms: [string, number][] =
        relation.type === "midpoint"
          ? [
              [relation.points[1], 2],
              [relation.points[0], -1],
              [relation.points[2], -1],
            ]
          : [
              [relation.points[0], 1],
              [relation.points[1], -1],
            ];
      const row = new Array<number>(width + 1).fill(0);
      row[width] = relation.type === "midpoint" ? 0 : relation.distance[axis];
      for (const [name, coefficient] of terms) {
        const known = locations.get(name)?.position;
        if (known) row[width] -= coefficient * known[axis];
        else row[column.get(name)!]! += coefficient;
      }
      return row;
    });

    // Gauss-Jordan elimination to reduced row echelon form
    const epsilon = 1e-9;
    let rank = 0;
    for (let col = 0; col < width && rank < rows.length; col++) {
      let best = rank;
      for (let i = rank + 1; i < rows.length; i++) {
        if (Math.abs(rows[i]![col]!) > Math.abs(rows[best]![col]!)) best = i;
      }
      if (Math.abs(rows[best]![col]!) < epsilon) continue;
      [rows[rank], rows[best]] = [rows[best]!, rows[rank]!];

      const pivotRow = rows[rank]!;
      const pivot = pivotRow[col]!;
      for (let j = col; j <= width; j++) pivotRow[j]! /= pivot;

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]!;
        const factor = row[col]!;
        if (i === rank || Math.abs(factor) < epsilon) continue;
        for (let j = col; j <= width; j++) row[j]! -= factor * pivotRow[j]!;
      }
      rank++;
    }

    // Target is determined only if its pivot row has no free variables left
    const row = rows
      .slice(0, rank)
      .find((r) => Math.abs(r[targetColumn]! - 1) < epsilon);
    if (!row) return undefined;
    const dependsOnFree = row.some(
      (value, j) =>
        j < width && j !== targetColumn && Math.abs(value) > epsilon,
    );
    return dependsOnFree ? undefined : Math.round(row[width]!) || 0;
  };

  const x = solveAxis(0);
  const y = solveAxis(1);
  return x === undefined || y === undefined ? undefined : [x, y];
};

export const part1 = (
  locations: Map<string, Location>,
  relations: Relation[],
) => dfs(locations, relations, "SHOVEL").get("SHOVEL")?.position;

export const part2 = (
  locations: Map<string, Location>,
  relations: Relation[],
) => solveLinear(locations, relations, "X");

const isEntryPoint = resolve(process.argv[1] ?? "") === import.meta.filename;
if (isEntryPoint) {
  const input = readFileSync(join(import.meta.dirname, "./data.txt"), "utf-8");
  const [locations, relations] = parseInstruction(input);
  console.log("Part 1: " + part1(locations, relations));
  console.log("Part 2: " + part2(locations, relations));
}
