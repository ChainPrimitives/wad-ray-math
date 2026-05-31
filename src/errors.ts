import { MAX_UINT256 } from "./constants";

/**
 * Error thrown when an arithmetic operation would divide by zero.
 * Mirrors a Solidity panic (0x12) on division by zero.
 */
export class DivisionByZeroError extends Error {
  constructor(message = "Division by zero") {
    super(message);
    this.name = "DivisionByZeroError";
  }
}

/**
 * Error thrown when an input is not a valid non-negative uint256.
 * Mirrors a Solidity revert on under/overflow of an unsigned integer.
 */
export class OverflowError extends Error {
  constructor(message = "Value out of uint256 range") {
    super(message);
    this.name = "OverflowError";
  }
}

/**
 * Validates that a value is a non-negative integer within the uint256 range.
 *
 * Solidity's WadRayMath/PercentageMath operate exclusively on `uint256`.
 * Because JavaScript BigInt is arbitrary-precision and signed, callers could
 * silently pass negative numbers or values larger than 2^256-1 and get results
 * that would have reverted on-chain. Guarding here keeps off-chain results
 * faithful to on-chain behavior.
 *
 * @internal
 */
export function assertUint256(value: bigint, label = "value"): void {
  if (typeof value !== "bigint") {
    throw new TypeError(`${label} must be a bigint`);
  }
  if (value < 0n) {
    throw new OverflowError(`${label} must be non-negative (got ${value})`);
  }
  if (value > MAX_UINT256) {
    throw new OverflowError(`${label} exceeds uint256 max (got ${value})`);
  }
}

/**
 * Asserts that an intermediate or final value still fits in uint256.
 *
 * Aave's WadRayMath/PercentageMath revert when the *intermediate* product
 * (`a * b + HALF`) or dividend (`a * SCALE + HALF`) would overflow uint256,
 * before the final division is performed. Guarding the intermediate value here
 * reproduces those reverts exactly rather than only catching final-result
 * overflow.
 *
 * @internal
 */
export function assertNoOverflow(value: bigint, op: string): void {
  if (value > MAX_UINT256) {
    throw new OverflowError(`${op} overflowed uint256`);
  }
}
