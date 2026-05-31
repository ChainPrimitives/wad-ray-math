import { PERCENTAGE_FACTOR, HALF_PERCENTAGE_FACTOR } from "./constants";
import { DivisionByZeroError, assertUint256, assertNoOverflow } from "./errors";

/**
 * Multiplies a value by a percentage expressed in basis points, rounding half up.
 *
 * Mirrors Aave's `PercentageMath.percentMul`:
 * `(value * percentage + HALF_PERCENTAGE_FACTOR) / PERCENTAGE_FACTOR`
 *
 * @param value - The base value (non-negative uint256).
 * @param percentage - Basis points (10000 = 100%).
 * @returns `value * percentage / 10000`, rounded to nearest.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * percentMul(WAD, 5000n); // => 0.5 * WAD (50%)
 */
export function percentMul(value: bigint, percentage: bigint): bigint {
  assertUint256(value, "value");
  assertUint256(percentage, "percentage");
  if (value === 0n || percentage === 0n) return 0n;
  const intermediate = value * percentage + HALF_PERCENTAGE_FACTOR;
  assertNoOverflow(intermediate, "percentMul");
  return intermediate / PERCENTAGE_FACTOR;
}

/**
 * Divides a value by a percentage expressed in basis points, rounding half up.
 *
 * Mirrors Aave's `PercentageMath.percentDiv`:
 * `(value * PERCENTAGE_FACTOR + percentage / 2) / percentage`
 *
 * @param value - The base value (non-negative uint256).
 * @param percentage - Basis points (10000 = 100%), non-zero.
 * @returns `value * 10000 / percentage`, rounded to nearest.
 * @throws {DivisionByZeroError} If `percentage` is zero.
 * @throws {OverflowError} If an input is out of uint256 range or the result overflows.
 *
 * @example
 * percentDiv(WAD / 2n, 5000n); // => WAD (0.5 / 50%)
 */
export function percentDiv(value: bigint, percentage: bigint): bigint {
  assertUint256(value, "value");
  assertUint256(percentage, "percentage");
  if (percentage === 0n) throw new DivisionByZeroError();
  const halfPercentage = percentage / 2n;
  const intermediate = value * PERCENTAGE_FACTOR + halfPercentage;
  assertNoOverflow(intermediate, "percentDiv");
  return intermediate / percentage;
}

/**
 * Returns the smaller of two bigint values.
 *
 * @param a - First value.
 * @param b - Second value.
 * @returns `a` if `a < b`, otherwise `b`.
 */
export function min(a: bigint, b: bigint): bigint {
  return a < b ? a : b;
}

/**
 * Returns the larger of two bigint values.
 *
 * @param a - First value.
 * @param b - Second value.
 * @returns `a` if `a > b`, otherwise `b`.
 */
export function max(a: bigint, b: bigint): bigint {
  return a > b ? a : b;
}

/**
 * Returns the absolute value of a bigint.
 *
 * @param a - Input value (may be negative).
 * @returns The non-negative magnitude of `a`.
 */
export function abs(a: bigint): bigint {
  return a < 0n ? -a : a;
}
