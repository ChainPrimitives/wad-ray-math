import { describe, it, expect } from "vitest";
import {
  wadToRay,
  rayToWad,
  WAD,
  RAY,
  WAD_RAY_RATIO,
  OverflowError,
} from "../src";

describe("wadToRay", () => {
  it("converts 1 WAD to 1 RAY", () => {
    expect(wadToRay(WAD)).toBe(RAY);
  });

  it("scales by WAD_RAY_RATIO (1e9)", () => {
    expect(wadToRay(1n)).toBe(WAD_RAY_RATIO);
    expect(wadToRay(0n)).toBe(0n);
  });

  it("rejects negative inputs", () => {
    expect(() => wadToRay(-1n)).toThrow(OverflowError);
  });
});

describe("rayToWad", () => {
  it("converts 1 RAY to 1 WAD", () => {
    expect(rayToWad(RAY)).toBe(WAD);
  });

  it("rounds half up", () => {
    // Just below half the ratio rounds down to 0
    expect(rayToWad(WAD_RAY_RATIO / 2n - 1n)).toBe(0n);
    // Exactly half rounds up to 1
    expect(rayToWad(WAD_RAY_RATIO / 2n)).toBe(1n);
    // 1 ray unit below a full wad rounds to the nearest wad
    expect(rayToWad(WAD_RAY_RATIO)).toBe(1n);
  });

  it("round-trips wad -> ray -> wad losslessly", () => {
    const values = [0n, 1n, WAD, 12345678901234567n, 2n * WAD];
    for (const v of values) {
      expect(rayToWad(wadToRay(v))).toBe(v);
    }
  });

  it("rejects negative inputs", () => {
    expect(() => rayToWad(-1n)).toThrow(OverflowError);
  });
});
