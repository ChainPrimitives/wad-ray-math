import { RAY, HALF_RAY } from "./constants";
import { DivisionByZeroError, assertUint256, assertNoOverflow } from "./errors";

/**
 * Multiplies two ray-scaled values (27 decimals), rounding half up.
 *
 * Mirrors Aave's `WadRayMath.rayMul`:
 * `(a * b + HALF_RAY) / RAY`
 *
 * @param a - First operand (ray, non-negative uint256).
 * @param b - Second operand (ray, non-negative uint256).
 * @returns The product scaled back to ray precision.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * rayMul(RAY, RAY); // => RAY (1.0 * 1.0)
 */
export function rayMul(a: bigint, b: bigint): bigint {
  assertUint256(a, "a");
  assertUint256(b, "b");
  if (a === 0n || b === 0n) return 0n;
  const intermediate = a * b + HALF_RAY;
  assertNoOverflow(intermediate, "rayMul");
  return intermediate / RAY;
}

/**
 * Divides two ray-scaled values (27 decimals), rounding half up.
 *
 * Mirrors Aave's `WadRayMath.rayDiv`:
 * `(a * RAY + b / 2) / b`
 *
 * @param a - Numerator (ray, non-negative uint256).
 * @param b - Denominator (ray, non-negative uint256, non-zero).
 * @returns The quotient scaled to ray precision.
 * @throws {DivisionByZeroError} If `b` is zero.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * rayDiv(3n * RAY, 2n * RAY); // => 1.5 RAY
 */
export function rayDiv(a: bigint, b: bigint): bigint {
  assertUint256(a, "a");
  assertUint256(b, "b");
  if (b === 0n) throw new DivisionByZeroError();
  const halfB = b / 2n;
  const intermediate = a * RAY + halfB;
  assertNoOverflow(intermediate, "rayDiv");
  return intermediate / b;
}
