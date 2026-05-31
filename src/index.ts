/**
 * wad-ray-math
 *
 * TypeScript BigInt implementation of Aave's wad/ray fixed-point arithmetic.
 * Zero dependencies. Matches on-chain Solidity precision exactly.
 *
 * @packageDocumentation
 */

export {
  WAD,
  HALF_WAD,
  RAY,
  HALF_RAY,
  WAD_RAY_RATIO,
  HALF_WAD_RAY_RATIO,
  PERCENTAGE_FACTOR,
  HALF_PERCENTAGE_FACTOR,
  MAX_UINT256,
} from "./constants";

export { wadMul, wadDiv } from "./wad";
export { rayMul, rayDiv } from "./ray";
export { wadToRay, rayToWad } from "./conversions";
export { percentMul, percentDiv, min, max, abs } from "./utils";
export { DivisionByZeroError, OverflowError } from "./errors";
