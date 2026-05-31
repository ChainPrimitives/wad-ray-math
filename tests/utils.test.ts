import { describe, it, expect } from "vitest";
import {
  percentMul,
  percentDiv,
  min,
  max,
  abs,
  WAD,
  PERCENTAGE_FACTOR,
  OverflowError,
  DivisionByZeroError,
} from "../src";

describe("percentMul", () => {
  it("returns 0 when value or percentage is 0", () => {
    expect(percentMul(0n, 5000n)).toBe(0n);
    expect(percentMul(WAD, 0n)).toBe(0n);
  });

  it("computes 50% of 1 WAD", () => {
    expect(percentMul(WAD, 5000n)).toBe(WAD / 2n);
  });

  it("computes 100% as identity", () => {
    expect(percentMul(WAD, PERCENTAGE_FACTOR)).toBe(WAD);
  });

  it("rounds half up", () => {
    // 1 * 5000 + 5000 = 10000 -> /10000 = 1
    expect(percentMul(1n, 5000n)).toBe(1n);
    // 1 * 4999 + 5000 = 9999 -> /10000 = 0
    expect(percentMul(1n, 4999n)).toBe(0n);
  });

  it("rejects negative inputs", () => {
    expect(() => percentMul(-1n, 5000n)).toThrow(OverflowError);
  });
});

describe("percentDiv", () => {
  it("throws DivisionByZeroError when percentage is 0", () => {
    expect(() => percentDiv(WAD, 0n)).toThrow(DivisionByZeroError);
  });

  it("divides by 50% (doubles the value)", () => {
    expect(percentDiv(WAD / 2n, 5000n)).toBe(WAD);
  });

  it("divides by 100% as identity", () => {
    expect(percentDiv(WAD, PERCENTAGE_FACTOR)).toBe(WAD);
  });

  it("is the inverse of percentMul within rounding", () => {
    const v = 1234567890n;
    const pct = 3300n;
    const roundTrip = percentDiv(percentMul(v, pct), pct);
    const diff = roundTrip > v ? roundTrip - v : v - roundTrip;
    // Round-trip error stays within a couple of ulps.
    expect(diff).toBeLessThanOrEqual(2n);
  });

  it("rejects negative inputs", () => {
    expect(() => percentDiv(-1n, 5000n)).toThrow(OverflowError);
  });
});

describe("min / max / abs", () => {
  it("min returns the smaller value", () => {
    expect(min(1n, 2n)).toBe(1n);
    expect(min(2n, 1n)).toBe(1n);
    expect(min(-5n, 5n)).toBe(-5n);
    expect(min(3n, 3n)).toBe(3n);
  });

  it("max returns the larger value", () => {
    expect(max(1n, 2n)).toBe(2n);
    expect(max(2n, 1n)).toBe(2n);
    expect(max(-5n, 5n)).toBe(5n);
    expect(max(3n, 3n)).toBe(3n);
  });

  it("abs returns the magnitude", () => {
    expect(abs(-5n)).toBe(5n);
    expect(abs(5n)).toBe(5n);
    expect(abs(0n)).toBe(0n);
  });
});
