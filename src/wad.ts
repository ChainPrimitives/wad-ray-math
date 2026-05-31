import { WAD, HALF_WAD } from "./constants";
import { DivisionByZeroError, assertUint256, assertNoOverflow } from "./errors";

/**
 * Multiplies two wad-scaled values (18 decimals), rounding half up.
 *
 * Mirrors Aave's `WadRayMath.wadMul`:
 * `(a * b + HALF_WAD) / WAD`
 *
 * @param a - First operand (wad, non-negative uint256).
 * @param b - Second operand (wad, non-negative uint256).
 * @returns The product scaled back to wad precision.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * wadMul(1500000000000000000n, 2000000000000000000n); // => 3000000000000000000n (1.5 * 2.0)
 */
export function wadMul(a: bigint, b: bigint): bigint {
  assertUint256(a, "a");
  assertUint256(b, "b");
  if (a === 0n || b === 0n) return 0n;
  const intermediate = a * b + HALF_WAD;
  assertNoOverflow(intermediate, "wadMul");
  return intermediate / WAD;
}

/**
 * Divides two wad-scaled values (18 decimals), rounding half up.
 *
 * Mirrors Aave's `WadRayMath.wadDiv`:
 * `(a * WAD + b / 2) / b`
 *
 * @param a - Numerator (wad, non-negative uint256).
 * @param b - Denominator (wad, non-negative uint256, non-zero).
 * @returns The quotient scaled to wad precision.
 * @throws {DivisionByZeroError} If `b` is zero.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * wadDiv(3000000000000000000n, 2000000000000000000n); // => 1500000000000000000n (3.0 / 2.0)
 */
export function wadDiv(a: bigint, b: bigint): bigint {
  assertUint256(a, "a");
  assertUint256(b, "b");
  if (b === 0n) throw new DivisionByZeroError();
  const halfB = b / 2n;
  const intermediate = a * WAD + halfB;
  assertNoOverflow(intermediate, "wadDiv");
  return intermediate / b;
}
