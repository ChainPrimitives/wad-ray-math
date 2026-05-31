import { WAD_RAY_RATIO, HALF_WAD_RAY_RATIO } from "./constants";
import { assertUint256, assertNoOverflow } from "./errors";

/**
 * Converts a wad-scaled value (1e18) up to ray precision (1e27).
 *
 * Mirrors Aave's `WadRayMath.wadToRay`:
 * `a * WAD_RAY_RATIO`
 *
 * @param a - Value in wad precision (non-negative uint256).
 * @returns The same value expressed in ray precision.
 * @throws {OverflowError} If the input is out of range or the result overflows uint256.
 *
 * @example
 * wadToRay(WAD); // => RAY (1e18 -> 1e27)
 */
export function wadToRay(a: bigint): bigint {
  assertUint256(a, "a");
  const result = a * WAD_RAY_RATIO;
  assertNoOverflow(result, "wadToRay");
  return result;
}

/**
 * Converts a ray-scaled value (1e27) down to wad precision (1e18), rounding half up.
 *
 * Mirrors Aave's `WadRayMath.rayToWad`:
 * `(a + HALF_WAD_RAY_RATIO) / WAD_RAY_RATIO`
 *
 * @param a - Value in ray precision (non-negative uint256).
 * @returns The value expressed in wad precision, rounded to nearest.
 * @throws {OverflowError} If the input is out of uint256 range.
 *
 * @example
 * rayToWad(RAY); // => WAD (1e27 -> 1e18)
 */
export function rayToWad(a: bigint): bigint {
  assertUint256(a, "a");
  return (a + HALF_WAD_RAY_RATIO) / WAD_RAY_RATIO;
}
