import { describe, it, expect } from "vitest";
import {
  wadMul,
  wadDiv,
  rayMul,
  rayDiv,
  wadToRay,
  rayToWad,
  WAD,
  RAY,
  MAX_UINT256,
  OverflowError,
} from "../src";

describe("uint256 boundary enforcement", () => {
  it("accepts inputs where the intermediate product still fits uint256", () => {
    // 1 RAY * 1 RAY: intermediate = RAY*RAY + HALF_RAY, well under uint256.
    expect(() => rayMul(RAY, RAY)).not.toThrow();
    expect(rayMul(RAY, RAY)).toBe(RAY);
  });

  it("throws OverflowError when input exceeds uint256", () => {
    expect(() => wadMul(MAX_UINT256 + 1n, 1n)).toThrow(OverflowError);
    expect(() => rayMul(MAX_UINT256 + 1n, 1n)).toThrow(OverflowError);
    expect(() => wadToRay(MAX_UINT256 + 1n)).toThrow(OverflowError);
  });

  it("throws OverflowError when the intermediate product exceeds uint256", () => {
    // Mirrors Aave: a * b overflows uint256 before the divide, so it reverts.
    expect(() => rayMul(MAX_UINT256, RAY)).toThrow(OverflowError);
    expect(() => wadMul(MAX_UINT256, 2n * WAD)).toThrow(OverflowError);
  });

  it("throws OverflowError when wadToRay result exceeds uint256", () => {
    // MAX_UINT256 * 1e9 clearly overflows
    expect(() => wadToRay(MAX_UINT256)).toThrow(OverflowError);
  });
});

describe("rounding determinism across operations", () => {
  it("wadMul and rayMul agree after scaling", () => {
    const a = 3n * WAD;
    const b = 7n * WAD;
    const wadResult = wadMul(a, b);
    const rayResult = rayToWad(rayMul(wadToRay(a), wadToRay(b)));
    expect(rayResult).toBe(wadResult);
  });
});

describe("identity and absorbing elements", () => {
  it("multiplying by one (in scale) is identity", () => {
    expect(wadMul(12345n, WAD)).toBe(12345n);
    expect(rayMul(12345n, RAY)).toBe(12345n);
  });

  it("dividing by one (in scale) is identity", () => {
    expect(wadDiv(12345n, WAD)).toBe(12345n);
    expect(rayDiv(12345n, RAY)).toBe(12345n);
  });
});
