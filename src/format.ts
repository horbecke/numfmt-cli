export interface FormatOptions {
  decimals?: number;
  separator?: string;
  decimalPoint?: string;
  grouping?: number;
  trimTrailingZeros?: boolean;
}

export interface ResolvedOptions {
  decimals: number;
  separator: string;
  decimalPoint: string;
  grouping: number;
  trimTrailingZeros: boolean;
}

export interface Parts {
  sign: string;
  integer: string;
  fraction: string;
}

export const DEFAULTS: ResolvedOptions = {
  decimals: 0,
  separator: ",",
  decimalPoint: ".",
  grouping: 3,
  trimTrailingZeros: false,
};

export class FormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FormatError";
  }
}

export function resolveOptions(partial: FormatOptions = {}): ResolvedOptions {
  const merged: ResolvedOptions = { ...DEFAULTS, ...partial };
  if (!Number.isInteger(merged.decimals) || merged.decimals < 0 || merged.decimals > 12) {
    throw new FormatError("decimals must be an integer between 0 and 12");
  }
  if (!Number.isInteger(merged.grouping) || merged.grouping < 1 || merged.grouping > 6) {
    throw new FormatError("grouping must be an integer between 1 and 6");
  }
  if (merged.separator === "") {
    throw new FormatError("separator cannot be empty");
  }
  if (merged.separator === merged.decimalPoint) {
    throw new FormatError("separator and decimal point must differ");
  }
  return merged;
}

function plainString(value: number): string {
  if (!Number.isFinite(value)) {
    throw new FormatError("value must be a finite number");
  }
  const text = String(value);
  if (!text.includes("e") && !text.includes("E")) {
    return text;
  }
  return value.toFixed(20).replace(/0+$/, "").replace(/\.$/, "");
}

export function splitNumber(input: number | string): Parts {
  const raw = (typeof input === "number" ? plainString(input) : input).trim();
  if (raw === "") {
    throw new FormatError("empty input");
  }
  let sign = "";
  let body = raw;
  if (body.startsWith("+")) {
    body = body.slice(1);
  } else if (body.startsWith("-")) {
    sign = "-";
    body = body.slice(1);
  }
  if (body === "" || body === "." || !/^\d*(?:\.\d*)?$/.test(body)) {
    throw new FormatError(`not a decimal number: ${raw}`);
  }
  const dot = body.indexOf(".");
  const integer = dot === -1 ? body : body.slice(0, dot);
  const fraction = dot === -1 ? "" : body.slice(dot + 1);
  return { sign, integer: integer === "" ? "0" : integer, fraction };
}

function incrementDigits(digits: string): string {
  const buffer = digits.split("");
  let index = buffer.length - 1;
  while (index >= 0) {
    if (buffer[index] === "9") {
      buffer[index] = "0";
      index -= 1;
      continue;
    }
    buffer[index] = String(Number(buffer[index]) + 1);
    return buffer.join("");
  }
  return `1${buffer.join("")}`;
}

function roundDigits(integer: string, fraction: string, decimals: number): Parts {
  const digits = integer + fraction;
  const cut = integer.length + decimals;
  let head = digits.slice(0, cut);
  const next = digits.length > cut ? Number(digits[cut]) : 0;
  if (next >= 5) {
    head = incrementDigits(head);
  }
  const width = head.length;
  const integerPart = width > decimals ? head.slice(0, width - decimals) : "0";
  const fractionPart =
    decimals === 0 ? "" : width > decimals ? head.slice(width - decimals) : head.padStart(decimals, "0");
  return {
    sign: "",
    integer: integerPart.replace(/^0+(?=\d)/, ""),
    fraction: fractionPart,
  };
}

function groupInteger(integer: string, grouping: number, separator: string): string {
  const groups: string[] = [];
  for (let end = integer.length; end > 0; end -= grouping) {
    groups.unshift(integer.slice(Math.max(0, end - grouping), end));
  }
  return groups.join(separator);
}

export function formatNumber(input: number | string, partial: FormatOptions = {}): string {
  const options = resolveOptions(partial);
  const parts = splitNumber(input);
  const rounded = roundDigits(parts.integer, parts.fraction, options.decimals);
  const fraction = options.trimTrailingZeros ? rounded.fraction.replace(/0+$/, "") : rounded.fraction;
  const grouped = groupInteger(rounded.integer, options.grouping, options.separator);
  const body = fraction === "" ? grouped : `${grouped}${options.decimalPoint}${fraction}`;
  return `${parts.sign}${body}`;
}
