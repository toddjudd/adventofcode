import fs from "fs";

const input = fs.readFileSync("./data.txt", "utf-8") as string;

type Package = string[][];

// extract Package array from input text.
const packages: Package[] = input
  .split(`\n\n`)
  .slice(0, 6)
  .map((packageInput) =>
    packageInput
      .slice(3)
      .split(`\n`)
      .map((packageInputLines) => packageInputLines.split("")),
  );

type Tree = {
  region: string;
  height: number;
  width: number;
  _0: number;
  _1: number;
  _2: number;
  _3: number;
  _4: number;
  _5: number;
};

const trees: Tree[] = input
  .split(`\n\n`)
  .slice(6)[0]
  ?.trim()
  .split("\n")
  .map((input) => {
    const sections = input.split(" ");
    const region = sections[0]?.replace(":", "") as string;
    const height = parseInt(region?.split("x")[0] as string);
    const width = parseInt(region?.split("x")[1] as string);
    const _0 = parseInt(sections[1] as string);
    const _1 = parseInt(sections[2] as string);
    const _2 = parseInt(sections[3] as string);
    const _3 = parseInt(sections[4] as string);
    const _4 = parseInt(sections[5] as string);
    const _5 = parseInt(sections[6] as string);
    const tree: Tree = {
      region,
      height,
      width,
      _0,
      _1,
      _2,
      _3,
      _4,
      _5,
    };
    return tree as Tree;
  }) as Tree[];


// pseudo code:
// bruteforce it, get a tree region generate an array place packages in the array right to left top to bottom

console.log(trees);
