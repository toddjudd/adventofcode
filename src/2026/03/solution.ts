import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const forestText = readFileSync(join(__dirname, "./data.txt"), "utf-8");

// a square would be a group of 4 points where given [x,y], you'd see [x,a][b,y] and [b,a]

// brute force:
// make it a 2d array string[][]
// for each tree of [x,y] travel diaganally to every try with [b,a]  then  check for [x,a][b,y]
// this keeps you from counting the same square twice as you only ever count the top left corners.

type Forest = (0 | 1)[][];
type Coordinates = [number, number];
type Counted = boolean;

const parse2DForest = (forest: string) => {
  if (!forest || !forest.length) {
    throw new Error("forest must exist, check forest input");
  }
  const forestArr = forest
    .trim()
    .split(/\r?\n/)
    .map((row) =>
      row
        .trim()
        .split("")
        .map((flora) => (flora === "#" ? 1 : 0)),
    );
  if (!forestArr || !forestArr.length || !forestArr[0]?.length) {
    throw new Error(
      "Forest Array is missing data and didn't parse correctly Check input.",
    );
  }

  // ensure forest is rectaliniar?

  return forestArr;
};

const distanceToEdge = (start: Coordinates, max: Coordinates) => {
  const maxX = max[0] - start[0];
  const maxY = max[1] - start[1];
  return Math.min(maxX, maxY);
};

const checkForest = (forest: Forest, coordinates: Coordinates) =>
  forest[coordinates[1]]![coordinates[0]];

const countGridAllignedSquares = (forest: Forest) => {
  const max: Coordinates = [forest[0]!.length, forest.length];
  let sum = 0;
  forest.forEach((row, y) => {
    row.forEach((col, x) => {
      // row , col
      const coordinates: Coordinates = [x, y];
      if (!checkForest(forest, coordinates)) {
        // no tree here keep looing
        return;
      }
      const searchDistace = distanceToEdge([x, y], max);

      for (let index = 1; index < searchDistace; index++) {
        const searchCordinates: Coordinates = [
          coordinates[0] + index,
          coordinates[1] + index,
        ];
        if (!checkForest(forest, searchCordinates)) {
          // no tree at this diagnal keep going.
          continue;
        }
        // check the other two corners
        const southWest: Coordinates = [coordinates[0], searchCordinates[1]];
        const northEast: Coordinates = [searchCordinates[0], coordinates[1]];

        if (
          !checkForest(forest, northEast) ||
          !checkForest(forest, southWest)
        ) {
          // one corner is missing a tree skip and keep looking
          continue;
        }
        sum++;
      }
    });
  });
  return sum;
};

// Part 1:
// const count = countSquares(parse2DForest(forestText));
// console.log(count);

// part 2: Now the squares don't have to be on the grid, which is more of a pain given our first soloution
// Continuing the 'First Thouhgt' option. Check from the first tree to any tree, determine the distance
// then use math to find the two expected corners and check for trees.
// We just loos the optimization of only looking on the diagnal from any tree and we have to add a bit of geometry to find the square.

// Possible Optimization:
// Instead of finding a tree and then searching the forest for others over and over again, we sould search the forest 1 time.
// We'll create a Map of every tree and it's location.
// Then when checking we'll have a much faster check to see if a tree is where it needs to be.
// Issue: How then do we not count the same square 4 times?
// start with the first tree in the map, check it against everything then drop it from the map?
// but checking for corners will have to search from the og Map of all trees.

// What if we chould only search for a diagnal that is 'down and/or to the right?' instead. Then we'd still only be counting the top left corner.

// GEOMETRY for calculating corners, midpoints, squares
const midpointBetweenPoints = (a: Coordinates, b: Coordinates) => {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as Coordinates;
};

const halfDiagonalDistance = (a: Coordinates, b: Coordinates) => {
  return [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2] as Coordinates;
};

const findCornersByMidline = (a: Coordinates, b: Coordinates) => {
  const midpoint = midpointBetweenPoints(a, b);
  const [halfDiagDistanceX, halfDiagDistanceY] = halfDiagonalDistance(a, b);

  const cornerB = [
    midpoint[0] - halfDiagDistanceY,
    midpoint[1] + halfDiagDistanceX,
  ];
  const cornerD = [
    midpoint[0] + halfDiagDistanceY,
    midpoint[1] - halfDiagDistanceX,
  ];

  return [cornerB, cornerD] as [Coordinates, Coordinates];
};

// MAP of Trees
const mapTrees = (forest: Forest) => {
  const treeMap = new Map<
    string,
    { coordinates: Coordinates; counted: Counted }
  >();
  forest.forEach((row, rowIndex) => {
    row.forEach((_col, colIndex) => {
      if (forest[rowIndex]![colIndex]) {
        treeMap.set([colIndex, rowIndex].toString(), {
          coordinates: [colIndex, rowIndex],
          counted: false,
        });
      }
    });
  });
  return treeMap;
};

const countSquares = (forest: Forest) => {
  let sum = 0;
  const treesMap = mapTrees(forest);
  const trees = [...treesMap].map(([key, value]) => value);
  trees.forEach((tree, t) => {
    trees.forEach((diagTree, d) => {
      if (tree.coordinates == diagTree.coordinates) {
        return;
      }
      const [cornerB, cornerD] = findCornersByMidline(
        tree.coordinates,
        diagTree.coordinates,
      );
      const treeB = treesMap.get(cornerB.toString());
      const treeD = treesMap.get(cornerD.toString());

      if (treeB && treeD) {
        sum++;
        treesMap.set(tree.coordinates.toString(), { ...tree, counted: true });
      }
    });
  });
  return sum / 4;
};

console.log(countSquares(parse2DForest(forestText)));
export {
  type Forest,
  parse2DForest,
  distanceToEdge,
  countGridAllignedSquares,
  midpointBetweenPoints,
  findCornersByMidline,
  mapTrees,
  countSquares,
};
