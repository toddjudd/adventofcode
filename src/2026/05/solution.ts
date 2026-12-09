import { readFileSync } from "fs";
import { join, resolve } from "path";

export const append = (display: number, input: number) => {
  if (display === 0) {
    return input;
  }
  return Number("" + display + input);
};
export const mult = (display: number, input: number) => {
  return display * input;
};
export const div = (display: number, input: number) => {
  return Math.floor(display / input);
};
export const replace = (display: number, input: number, search: number) => {
  return Number(
    display.toString().replaceAll(search.toString(), input.toString()),
  );
};
export const oct = (display: number) => {
  return Number(display.toString(8));
};
export const bksp = (display: number) => {
  return Number(display.toString().slice(0, -1)) || 0;
};

export const getKRepetitionPermutations = <T>(items: T[], k: number): T[][] => {
  if (k === 0) return [[]];
  if (items.length === 0) return [];

  const result: T[][] = [];

  for (let i = 0; i < items.length; i++) {
    const current = items[i] as T;
    const remainingPrems = getKRepetitionPermutations(items, k - 1);

    for (const perm of remainingPrems) {
      result.push([current, ...perm]);
    }
  }

  return result;
};

export const getAllPermutations = <T>(set: T[], k: number) => {
  let output: T[][] = [];
  for (let i = 0; i < k; i++) {
    output = output.concat(getKRepetitionPermutations(set, i + 1));
  }
  return output;
};

type ButtonConfig = {
  regex: RegExp;
  fn:
    | ((display: number) => number)
    | ((display: number, input: number) => number)
    | ((display: number, search: number, input: number) => number);
  inputIndex?: number;
  searchIndex?: number;
};

export const buttonConfigs: ButtonConfig[] = [
  {
    regex: /^\[(\d)\]$/,
    fn: append,
    inputIndex: 1,
  },
  {
    regex: /^\[\*(\d)\]$/,
    fn: mult,
    inputIndex: 1,
  },
  {
    regex: /^\[\/(\d)\]$/,
    fn: div,
    inputIndex: 1,
  },
  {
    regex: /^\[(\d)\-\>(\d)\]$/,
    fn: replace,
    inputIndex: 2,
    searchIndex: 1,
  },
  {
    regex: /^\[oct\]$/,
    fn: oct,
  },
  {
    regex: /^\[bksp\]$/,
    fn: bksp,
  },
];

export const getBtnConfig = (btn: string) => {
  const buttonConfig = buttonConfigs.find((button) => btn.match(button.regex));

  if (!buttonConfig) throw new Error("unable to find correct button config");

  return buttonConfig;
};

export const pressButton = (
  display: number,
  button: string,
  displayLimit = Infinity,
) => {
  const { fn, inputIndex, searchIndex, regex } = getBtnConfig(button);
  const match = button.match(regex);
  if (!match) {
    throw new Error("button was unable to be pressed.");
  }
  const inputValue = Number(match[inputIndex || 0]);
  const searchValue = Number(match[searchIndex || 0]);
  const modifiedDisplay = fn(display, inputValue || 0, searchValue || 0);
  if (modifiedDisplay.toString().length > displayLimit) {
    return display;
  }
  return modifiedDisplay;
};

export const parseButtons = (str: string) => {
  return str.trim().split(" ");
};

export const evaluateButtons = (buttons: string[]) => {
  let display = 0;
  buttons.forEach((button) => {
    display = pressButton(display, button);
  });
  return display;
};

export const part1 = (str: string) => {
  const parsedButtons = parseButtons(str);
  const permutations = getAllPermutations(parsedButtons, 3);
  const results = [];
  for (const permutation of permutations) {
    const evaluation = evaluateButtons(permutation);
    results.push(evaluation);
  }

  const possibleEntries = new Set(results);
  const sum = [...possibleEntries].reduce((acc, cur) => acc + cur, 0);
  return sum;
};

export const part2 = (str: string) => {
  const buttons = parseButtons(str);
  const queue = [0];
  const seen = new Set([0]);
  while (queue.length > 0) {
    const display = queue.shift();
    if (typeof display === "undefined") {
      throw new Error(
        "reached an undefined display in the queue unable to process",
      );
    }
    for (const button of buttons) {
      const result = pressButton(display, button, 4);
      if (seen.has(result)) {
        continue;
      }
      seen.add(result);
      queue.push(result);
    }
  }

  const sum = [...seen].reduce((acc, cur) => acc + cur, 0);
  return sum;
};

const isEntryPoint = resolve(process.argv[1] ?? "") === __filename;
if (isEntryPoint) {
  const butonText = readFileSync(join(__dirname, "./data.txt"), "utf-8");
  console.log("Part 1: " + part1(butonText));
  console.log("Part 2: " + part2(butonText));
}
