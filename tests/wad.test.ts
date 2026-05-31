import { describe, it, expect } from "vitest";
import { wadMul, wadDiv, WAD, OverflowError, DivisionByZeroError } from "../src";

describe("wadMul", () => {
  it("returns 0 when either input is 0", () => {
    expect(wadMul(0n, WAD)).toBe(0n);
    expect(wadMul(WAD, 0n)).toBe(0n);
    expect(wadMul(0n, 0n)).toBe(0n);
  });

  it("multiplies 1 WAD * 1 WAD = 1 WAD", () => {
    expect(wadMul(WAD, WAD)).toBe(WAD);
  });

  it("multiplies 2 WAD * 0.5 WAD = 1 WAD", () => {
    const half = WAD / 2n;
    expect(wadMul(2n * WAD, half)).toBe(WAD);
  });

  it("rounds half up", () => {
    // 1 wei * 1 wei = 1e-36 -> rounds to 0
    expect(wadMul(1n, 1n)).toBe(0n);
    // a*b = HALF_WAD is exactly half a ulp -> rounds up to 1
    expect(wadMul(WAD / 2n, 1n)).toBe(1n);
    // a*b = HALF_WAD - 1 is just under half a ulp -> rounds down to 0
    expect(wadMul(WAD / 2n - 1n, 1n)).toBe(0n);
  });

  it("matches known Solidity values", () => {
    const a = 1500000000000000000n; // 1.5 WAD
    const b = 2000000000000000000n; // 2.0 WAD
    expect(wadMul(a, b)).toBe(3000000000000000000n); // 3.0 WAD
  });

  it("is commutative", () => {
    const a = 1234567890123456789n;
    const b = 9876543210987654321n;
    expect(wadMul(a, b)).toBe(wadMul(b, a));
  });

  it("rejects negative inputs", () => {
    expect(() => wadMul(-1n, WAD)).toThrow(OverflowError);
    expect(() => wadMul(WAD, -1n)).toThrow(OverflowError);
  });
});

describe("wadDiv", () => {
  it("throws DivisionByZeroError on division by zero", () => {
    expect(() => wadDiv(WAD, 0n)).toThrow(DivisionByZeroError);
    expect(() => wadDiv(WAD, 0n)).toThrow("Division by zero");
  });

  it("divides 1 WAD / 1 WAD = 1 WAD", () => {
    expect(wadDiv(WAD, WAD)).toBe(WAD);
  });

  it("divides 3 WAD / 2 WAD = 1.5 WAD", () => {
    expect(wadDiv(3n * WAD, 2n * WAD)).toBe(WAD + WAD / 2n);
  });

  it("rounds half up", () => {
    // 1 / 3 in wad = 0.333...; verify rounding to nearest
    const result = wadDiv(WAD, 3n * WAD);
    expect(result).toBe(333333333333333333n);
  });

  it("is the inverse of wadMul within rounding", () => {
    const a = 7n * WAD;
    const b = 3n * WAD;
    const q = wadDiv(a, b);
    // a / b * b ≈ a
    expect(wadMul(q, b)).toBeGreaterThanOrEqual(a - WAD);
  });

  it("rejects negative inputs", () => {
    expect(() => wadDiv(-WAD, WAD)).toThrow(OverflowError);
  });
});
