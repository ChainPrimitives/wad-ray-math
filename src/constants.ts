/**
 * Fixed-point arithmetic constants mirroring Aave's on-chain libraries.
 *
 * - WAD math operates on 18-decimal fixed-point numbers (token amounts).
 * - RAY math operates on 27-decimal fixed-point numbers (interest rates / indexes).
 * - PERCENTAGE math operates on basis points (4-decimal, 10000 = 100%).
 *
 * @see https://github.com/aave/aave-v3-core/blob/master/contracts/protocol/libraries/math/WadRayMath.sol
 * @see https://github.com/aave/aave-v3-core/blob/master/contracts/protocol/libraries/math/PercentageMath.sol
 */

/** WAD = 1e18 (18 decimals) — used for token amounts. */
export const WAD: bigint = 10n ** 18n;

/** Half of WAD, used for round-half-up behavior. */
export const HALF_WAD: bigint = WAD / 2n;

/** RAY = 1e27 (27 decimals) — used for interest rates and liquidity indexes. */
export const RAY: bigint = 10n ** 27n;

/** Half of RAY, used for round-half-up behavior. */
export const HALF_RAY: bigint = RAY / 2n;

/** WAD_RAY_RATIO = 1e9 — the decimal difference between RAY and WAD. */
export const WAD_RAY_RATIO: bigint = 10n ** 9n;

/** Half of WAD_RAY_RATIO, used when rounding ray → wad conversions. */
export const HALF_WAD_RAY_RATIO: bigint = WAD_RAY_RATIO / 2n;

/** PERCENTAGE_FACTOR = 1e4 — basis points denominator (100.00%). */
export const PERCENTAGE_FACTOR: bigint = 10000n;

/** Half of PERCENTAGE_FACTOR, used for round-half-up behavior. */
export const HALF_PERCENTAGE_FACTOR: bigint = PERCENTAGE_FACTOR / 2n;

/**
 * Maximum value of a Solidity `uint256`.
 *
 * Off-chain BigInt has no fixed width, so this library enforces the uint256
 * bound explicitly to faithfully reproduce on-chain overflow reverts.
 */
export const MAX_UINT256: bigint = 2n ** 256n - 1n;
