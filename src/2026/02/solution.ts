import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const program = readFileSync(join(__dirname, "./data.txt"), "utf-8");

const rainbow = "roygbv";

const distanceBetweenWaypoints = (a: string, b: string) => {
  const aIndex = rainbow.indexOf(a);
  const bIndex = rainbow.indexOf(b);

  let distance = 0;
  // a: o/1  b: g/3
  if (aIndex < bIndex) {
    distance = bIndex - aIndex;
  }

  // a: g/3 b: o/1
  if (aIndex > bIndex) {
    distance = rainbow.length - aIndex + bIndex;
  }

  // must move to next waypoint
  if (aIndex == bIndex) {
    distance = rainbow.length;
  }

  return distance;
};

const sortyByFurthestDistance = (str: string) => {
  // assumes starting point of Red `r`
  const distanceSortedRainbow = ["r", "v", "b", "g", "y", "o"];
  return str
    .split("")
    .sort((a: string, b: string) => {
      // list the rainbow in the order of furthest distance fromt the starting point of red.
      const aPriorityIndex = distanceSortedRainbow.indexOf(a);
      const bPriorityIndex = distanceSortedRainbow.indexOf(b);

      return aPriorityIndex - bPriorityIndex;
    })
    .join("");
};

const sumWalkedDistances = (
  totalDistance: number,
  currentWaypoint: string,
  index: number,
  arr: string[],
) => {
  if (index == 0) {
    return distanceBetweenWaypoints("r", currentWaypoint);
  }

  const lastWaypoint = arr[index - 1] as string;
  const distance = distanceBetweenWaypoints(lastWaypoint, currentWaypoint);
  return totalDistance + distance;
};

const totalDistance = (string: string) =>
  string
    .split("")
    .reduce(
      (acc, cur, index, array) => sumWalkedDistances(acc, cur, index, array),
      0,
    );

console.log(totalDistance(sortyByFurthestDistance(program)));

export {
  distanceBetweenWaypoints,
  sumWalkedDistances,
  sortyByFurthestDistance,
  totalDistance,
};
