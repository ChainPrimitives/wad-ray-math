import { describe, it, expect } from "vitest";
import { rayMul, rayDiv, RAY, OverflowError, DivisionByZeroError } from "../src";

describe("rayMul", () => {
  it("returns 0 when either input is 0", () => {
    expect(rayMul(0n, RAY)).toBe(0n);
    expect(rayMul(RAY, 0n)).toBe(0n);
  });

  it("multiplies 1 RAY * 1 RAY = 1 RAY", () => {
    expect(rayMul(RAY, RAY)).toBe(RAY);
  });

  it("multiplies 2 RAY * 0.5 RAY = 1 RAY", () => {
    expect(rayMul(2n * RAY, RAY / 2n)).toBe(RAY);
  });

  it("rounds half up", () => {
    expect(rayMul(1n, 1n)).toBe(0n);
  });

  it("matches known Solidity values", () => {
    const a = 1500000000000000000000000000n; // 1.5 RAY
    const b = 2000000000000000000000000000n; // 2.0 RAY
    expect(rayMul(a, b)).toBe(3000000000000000000000000000n); // 3.0 RAY
  });

  it("is commutative", () => {
    const a = 123456789012345678901234567n;
    const b = 987654321098765432109876543n;
    expect(rayMul(a, b)).toBe(rayMul(b, a));
  });

  it("rejects negative inputs", () => {
    expect(() => rayMul(-1n, RAY)).toThrow(OverflowError);
  });
});

describe("rayDiv", () => {
  it("throws DivisionByZeroError on division by zero", () => {
    expect(() => rayDiv(RAY, 0n)).toThrow(DivisionByZeroError);
  });

  it("divides 1 RAY / 1 RAY = 1 RAY", () => {
    expect(rayDiv(RAY, RAY)).toBe(RAY);
  });

  it("divides 3 RAY / 2 RAY = 1.5 RAY", () => {
    expect(rayDiv(3n * RAY, 2n * RAY)).toBe(RAY + RAY / 2n);
  });

  it("rounds half up", () => {
    const result = rayDiv(RAY, 3n * RAY);
    expect(result).toBe(333333333333333333333333333n);
  });

  it("rejects negative inputs", () => {
    expect(() => rayDiv(-RAY, RAY)).toThrow(OverflowError);
  });
});
