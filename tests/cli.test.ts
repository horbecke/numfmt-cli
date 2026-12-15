import test from "node:test";
import assert from "node:assert/strict";

import { parseArgs, run } from "../src/cli.ts";
import { FormatError } from "../src/format.ts";

test("parses the value and leaves defaults unset", () => {
  const options = parseArgs(["1234567.891"]);
  assert.equal(options.value, "1234567.891");
  assert.equal(options.decimals, undefined);
  assert.equal(options.help, false);
});

test("parses short and long flags in any order", () => {
  const options = parseArgs(["-d", "2", "--separator", " ", "-t", "42"]);
  assert.equal(options.decimals, 2);
  assert.equal(options.separator, " ");
  assert.equal(options.trimTrailingZeros, true);
  assert.equal(options.value, "42");
});

test("accepts negative numbers as values", () => {
  const options = parseArgs(["-1234.5", "--decimals", "1"]);
  assert.equal(options.value, "-1234.5");
  assert.equal(options.decimals, 1);
});

test("rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--nope"]), FormatError);
});

test("rejects a flag without a value", () => {
  assert.throws(() => parseArgs(["42", "--decimals"]), FormatError);
});

test("rejects a non numeric flag argument", () => {
  assert.throws(() => parseArgs(["42", "--grouping", "three"]), FormatError);
});

test("rejects two positional values", () => {
  assert.throws(() => parseArgs(["1", "2"]), FormatError);
});

test("run exits with 2 when there is no input", () => {
  assert.equal(run([], () => ""), 2);
});
