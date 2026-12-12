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

export const findFromMidpoint = (a: Coordinates, b: Coordinates) => [
  2 * b[0] - a[0],
  2 * b[1] - a[1],
];

export const solveMidpoint = ([a, b, c]: (Coordinates | undefined)[]) => {
  if (a && c) return findMidpoint(a, c);

  if ((a || c) && b) return findFromMidpoint(a ?? c!, b);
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
        locations.set(node, {
          position: undefined,
          relations: [r],
        });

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
        locations.set(node, {
          position: undefined,
          relations: [r],
        });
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

// export const dfs = (graph: Map<string, Instruction>, start: string) => {
//   const results = new Map<string, Instruction>([]);
//   const stack: [string, ready: boolean][] = [[start, false]];

//   while (stack.length) {
//     // Stack so LIFO
//     const [node, ready] = stack.pop()!;
//     if (results.has(node)) continue;

//     const instruction = graph.get(node);
//     if (!instruction) throw new Error(`Unknown Instrution ${node}`);

//     if (!ready) {
//       // FIRST time we see it: put it back, marked "ready",
//       stack.push([node, true]);
//       // THEN push its dependencies on top so they run first.
//       for (const neighbor of instruction.neighbors) {
//         stack.push([neighbor, false]);
//       }
//       continue;
//     }

//     // SECOND time: everything it depends on is now in `results`.
//     const deps = instruction.neighbors.map((n) => results.get(n)!);
//     const position =
//       instruction.position ??
//       (instruction.midpoint
//         ? findMidpoint(deps[0]?.position!, deps[1]?.position!)
//         : translatePoint(
//             instruction.translation?.[0]!,
//             instruction.translation?.[1]!,
//             deps[0]?.position!,
//           ));
//     results.set(node, { ...instruction, position });
//   }

//   return results;
// };

export const part1 = (
  locations: Map<string, Location>,
  relations: Relation[],
) => {
  // return dfs(graph, "SHOVEL").get("SHOVEL")?.position;
};

export const part2 = (
  locations: Map<string, Location>,
  relations: Relation[],
) => {
  // return dfs(graph, "WJB").get("WJB")?.position;
};

const isEntryPoint = resolve(process.argv[1] ?? "") === import.meta.filename;
if (isEntryPoint) {
  const input = readFileSync(join(import.meta.dirname, "./data.txt"), "utf-8");
  const [locations, relations] = parseInstruction(input);
  console.log("Part 1: " + part1(locations, relations));
  console.log("Part 2: " + part2(locations, relations));
}
