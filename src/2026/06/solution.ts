import { readFileSync } from "fs";
import { join, resolve } from "path";

export type Graph = Map<number, Set<number>>;

export const parseGraphInput = (input: string) => {
  if (!input) {
    throw new Error("failed to read input, no input");
  }

  // parse the string into an Adjacency List

  const sparceGraphInput = new Map<number, Set<number>>(
    input
      .trim()
      .split(/\r?\n/)
      .map((line) => {
        const [node, neighbors] = line.split("-");
        return [
          Number(node),
          new Set(neighbors ? neighbors.split(",").map(Number) : []),
        ] as const;
      }),
  );

  // Populate the Adjacency Lis fully to show a dense Undirected Graph.

  const graphInput = new Map<number, Set<number>>();
  sparceGraphInput.forEach((neighbors, node) => {
    graphInput.set(node, graphInput.get(node)?.union(neighbors) || neighbors);
    for (const neighbor of neighbors) {
      let neighborNode = graphInput.get(neighbor);
      graphInput.set(
        neighbor,
        neighborNode ? neighborNode.add(node) : new Set([node]),
      );
    }
  });

  // I've made some assumptions that the input is clean and forgon the all the typical error checks for now.
  return graphInput;
};

export const getCorners = (graph: Graph) => {
  const corners: number[] = [];
  for (const node of graph.keys()) {
    if (isCorner(graph, node)) {
      corners.push(node);
    }
  }

  return corners;
};

export type Config<T> = {
  maxDistance?: number;
  check?: (
    node?: number,
    traveled?: number,
    visited?: Set<number>,
    queue?: number[],
    neighbors?: Set<number>,
  ) => T;
};

export const bfs = <T>(graph: Graph, start: number, config?: Config<T>) => {
  const { maxDistance = Infinity, check } = config ?? {};
  const visited = new Set<number>([start]);
  const queue: [node: number, dist: number][] = [[start, 0]];

  for (let i = 0; i < queue.length; i++) {
    const [node, dist] = queue[i]!;
    const neighbors = graph.get(node);
    if (!neighbors) throw new Error("node missing from graph");

    if (check) {
      const result = check(node, dist, visited, [...neighbors]);
      if (result !== undefined) return result;
    }
    if (dist >= maxDistance) continue;

    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push([neighbor, dist + 1]);
      }
    }
  }
  return visited;
};

export const distanceBetweenNodes = (
  graph: Graph,
  nodeA: number,
  nodeB: number,
) => {
  return bfs(graph, nodeA as number, {
    check: (node, traveled, visited, queue, neighbors) => {
      if (node === nodeB) {
        return traveled;
      }
    },
  }) as number;
};

export const getDegree = (graph: Graph, node: number) => graph.get(node)?.size;
export const isCorner = (graph: Graph, node: number) =>
  getDegree(graph, node) == 2;
export const isEdge = (graph: Graph, node: number) =>
  getDegree(graph, node) == 3;

export const part1 = (graph: Graph) => {
  const corners = getCorners(graph);

  const distanceBetweenCorners = bfs(graph, corners[0] as number, {
    check: (node, traveled, visited, queue, neighbors) => {
      if (node !== corners[0] && isCorner(graph, node as number)) {
        return traveled;
      }
    },
  });

  if (typeof distanceBetweenCorners !== "number") {
    throw new Error(
      `check failed to return proper type of number. it returned ${distanceBetweenCorners} typeof ${typeof distanceBetweenCorners}`,
    );
  }

  const possibleMidpointNodesByCorner = new Map<number, Set<number>>();

  for (const corner of corners) {
    const possibleMidpointNodes = bfs(graph, corner, {
      maxDistance: distanceBetweenCorners,
    });

    if (possibleMidpointNodes instanceof Set) {
      possibleMidpointNodesByCorner.set(corner, possibleMidpointNodes);
    }
  }

  const midpoints = [...possibleMidpointNodesByCorner].reduce<
    undefined | Set<number>
  >((acc, [_key, value]) => {
    if (!acc) {
      acc = value;
    }

    return acc.intersection(value);
  }, undefined);

  return midpoints && midpoints?.size > 1
    ? [...midpoints]
    : midpoints?.values().next().value;
};

export type Coordinates = [number, number];
export type GridPosition = { row: number; col: number };
export type Waypoint = { node: number; coordinates: Coordinates };
export type Orientation = {
  swap: boolean;
  sx: 1 | -1;
  sy: 1 | -1;
  tx: number;
  ty: number;
};

// now I wish I would have done this in part 1.

export const toGridPositions = (graph: Graph) => {
  const [cornerA, ...otherCorners] = getCorners(graph);
  if (cornerA === undefined || otherCorners.length === 0) {
    throw new Error("graph is not a grid, expected corners");
  }

  const fromA = distancesFrom(graph, cornerA);
  // The nearest other corner shares an edge with A.
  const cornerB = otherCorners.reduce((best, corner) =>
    fromA.get(corner)! < fromA.get(best)! ? corner : best,
  );
  const fromB = distancesFrom(graph, cornerB);
  const width = fromA.get(cornerB)!;

  const positions = new Map<number, GridPosition>();
  for (const node of graph.keys()) {
    const a = fromA.get(node)!;
    const b = fromB.get(node)!;
    const col = (a - b + width) / 2;
    positions.set(node, { row: a - col, col });
  }
  return positions;
};

export const distancesFrom = (graph: Graph, start: number) => {
  const distances = new Map<number, number>();
  bfs(graph, start, {
    check: (node, traveled) => {
      distances.set(node as number, traveled as number);
    },
  });
  return distances;
};

export const applyOrientation = (
  { row, col }: GridPosition,
  { swap, sx, sy, tx, ty }: Orientation,
): Coordinates => {
  const [u, v] = swap ? [col, row] : [row, col];
  return [sx * u + tx, sy * v + ty];
};

export const findOrientation = (
  waypoints: Waypoint[],
  positions: Map<number, GridPosition>,
) => {
  const [anchor, ...rest] = waypoints;
  if (!anchor) throw new Error("need at least one waypoint");
  const anchorPos = positions.get(anchor.node)!;

  const matches: Orientation[] = [];
  for (const swap of [false, true]) {
    for (const sx of [1, -1] as const) {
      for (const sy of [1, -1] as const) {
        const [u, v] = swap
          ? [anchorPos.col, anchorPos.row]
          : [anchorPos.row, anchorPos.col];
        const orientation: Orientation = {
          swap,
          sx,
          sy,
          tx: anchor.coordinates[0] - sx * u,
          ty: anchor.coordinates[1] - sy * v,
        };
        const fits = rest.every(({ node, coordinates }) => {
          const [x, y] = applyOrientation(positions.get(node)!, orientation);
          return x === coordinates[0] && y === coordinates[1];
        });
        if (fits) matches.push(orientation);
      }
    }
  }

  if (matches.length !== 1) {
    throw new Error(
      `expected exactly one orientation to fit the waypoints, found ${matches.length}`,
    );
  }
  return matches[0]!;
};

export const part2 = (graph: Graph) => {
  const destination = 2026;
  const waypoints: Waypoint[] = [
    { node: 1, coordinates: [47, 30] },
    { node: 2, coordinates: [29, 59] },
    { node: 3, coordinates: [56, 35] },
  ];

  const positions = toGridPositions(graph);
  const orientation = findOrientation(waypoints, positions);
  return applyOrientation(positions.get(destination)!, orientation);
};

const isEntryPoint = resolve(process.argv[1] ?? "") === import.meta.filename;
if (isEntryPoint) {
  const input = readFileSync(join(import.meta.dirname, "./data.txt"), "utf-8");
  const graph = parseGraphInput(input);
  console.log("Part 1: " + part1(graph));
  console.log("Part 2: " + part2(graph));
}
