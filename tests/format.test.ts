import test from "node:test";
import assert from "node:assert/strict";

import { FormatError, formatNumber, resolveOptions, splitNumber } from "../src/format.ts";

test("groups thousands with the default separator", () => {
  assert.equal(formatNumber(1234567), "1,234,567");
  assert.equal(formatNumber("1234567.891", { decimals: 2 }), "1,234,567.89");
});

test("rounds half up at the requested precision", () => {
  assert.equal(formatNumber("0.999", { decimals: 2 }), "1.00");
  assert.equal(formatNumber("9.95", { decimals: 1 }), "10.0");
});

test("carries across every digit", () => {
  assert.equal(formatNumber("999.999", { decimals: 2 }), "1,000.00");
  assert.equal(formatNumber("99.99", { decimals: 0 }), "100");
  assert.equal(formatNumber("-9.99", { decimals: 1 }), "-10.0");
});

test("keeps the sign on negative values", () => {
  assert.equal(formatNumber("-1234.5", { decimals: 1 }), "-1,234.5");
  assert.equal(formatNumber("-0.4", { decimals: 0 }), "-0");
});

test("honours custom separators", () => {
  assert.equal(
    formatNumber("1234567.891", { decimals: 2, separator: " ", decimalPoint: "," }),
    "1 234 567,89",
  );
  assert.equal(formatNumber(123456, { separator: "_", grouping: 2 }), "12_34_56");
});

test("trims trailing zeros when asked", () => {
  assert.equal(formatNumber("1.500", { decimals: 3, trimTrailingZeros: true }), "1.5");
  assert.equal(formatNumber("2.000", { decimals: 3, trimTrailingZeros: true }), "2");
});

test("splits raw input without touching the digits", () => {
  assert.deepEqual(splitNumber("+007.50"), { sign: "", integer: "007", fraction: "50" });
  assert.deepEqual(splitNumber(-12.5), { sign: "-", integer: "12", fraction: "5" });
});

test("rejects malformed input and options", () => {
  assert.throws(() => formatNumber("abc"), FormatError);
  assert.throws(() => formatNumber(""), FormatError);
  assert.throws(() => resolveOptions({ decimals: 13 }), FormatError);
  assert.throws(() => resolveOptions({ grouping: 0 }), FormatError);
  assert.throws(() => resolveOptions({ separator: ".", decimalPoint: "." }), FormatError);
});
