import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import { FormatError, formatNumber, type FormatOptions } from "./format.ts";

export interface CliOptions extends FormatOptions {
  value: string | null;
  help: boolean;
}

const USAGE = `usage: numfmt <number> [options]

options:
  -d, --decimals <n>        digits after the decimal point (default 0)
  -s, --separator <text>    thousands separator (default ",")
  -p, --decimal-point <t>   decimal point marker (default ".")
  -g, --grouping <n>        digits per group (default 3)
  -t, --trim                drop trailing zeros in the fraction
  -h, --help                show this message
`;

function takeValue(queue: string[], flag: string): string {
  const value = queue.shift();
  if (value === undefined) {
    throw new FormatError(`${flag} needs a value`);
  }
  return value;
}

function takeInteger(queue: string[], flag: string): number {
  const raw = takeValue(queue, flag);
  if (!/^-?\d+$/.test(raw)) {
    throw new FormatError(`${flag} expects an integer, got ${raw}`);
  }
  return Number(raw);
}

export function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = { value: null, help: false };
  const queue = [...argv];
  while (queue.length > 0) {
    const token = queue.shift() as string;
    if (token === "-h" || token === "--help") {
      options.help = true;
      continue;
    }
    if (token === "-d" || token === "--decimals") {
      options.decimals = takeInteger(queue, token);
      continue;
    }
    if (token === "-s" || token === "--separator") {
      options.separator = takeValue(queue, token);
      continue;
    }
    if (token === "-p" || token === "--decimal-point") {
      options.decimalPoint = takeValue(queue, token);
      continue;
    }
    if (token === "-g" || token === "--grouping") {
      options.grouping = takeInteger(queue, token);
      continue;
    }
    if (token === "-t" || token === "--trim") {
      options.trimTrailingZeros = true;
      continue;
    }
    if (token.startsWith("-") && !/^-\d/.test(token)) {
      throw new FormatError(`unknown flag: ${token}`);
    }
    if (options.value !== null) {
      throw new FormatError("only one number can be formatted at a time");
    }
    options.value = token;
  }
  return options;
}

export function run(argv: string[], stdin: () => string = () => ""): number {
  let options: CliOptions;
  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`numfmt: ${(error as Error).message}\n`);
    return 2;
  }
  if (options.help) {
    process.stdout.write(USAGE);
    return 0;
  }
  const raw = options.value ?? stdin().trim();
  if (raw === "") {
    process.stderr.write("numfmt: no number supplied\n");
    return 2;
  }
  try {
    process.stdout.write(`${formatNumber(raw, options)}\n`);
    return 0;
  } catch (error) {
    process.stderr.write(`numfmt: ${(error as Error).message}\n`);
    return 1;
  }
}

function invokedDirectly(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) {
    return false;
  }
  return import.meta.url === pathToFileURL(entry).href;
}

if (invokedDirectly()) {
  process.exit(run(process.argv.slice(2), () => readFileSync(0, "utf8")));
}
