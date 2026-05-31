# wad-ray-math — Production Guide

## Overview

TypeScript BigInt implementation of Aave's wad/ray fixed-point arithmetic. Zero dependencies. Matches on-chain Solidity precision exactly.

**Why this package?** Every DeFi protocol backend needs to replicate on-chain fixed-point math off-chain. There's no standalone, BigInt-native TypeScript library for this. Most teams copy-paste wad/ray math from Aave's codebase — this package makes it a proper dependency.

---

## Package Metadata

```
Name: wad-ray-math
Scope: @subaskar/wad-ray-math (or unscoped: wad-ray-math)
License: MIT
Node: >=16
Dependencies: ZERO (BigInt is native)
```

---

## Project Setup

```bash
mkdir wad-ray-math && cd wad-ray-math
npm init -y
npm install -D typescript vitest @types/node tsup
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "lib": ["ES2020"]
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
```

### tsup.config.ts (dual CJS + ESM build)

```ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["cjs", "esm"],
  dts: true,
  sourcemap: true,
  clean: true,
  minify: false,
});
```

### package.json (key fields)

```json
{
  "name": "wad-ray-math",
  "version": "1.0.0",
  "description": "TypeScript BigInt implementation of Aave's wad/ray fixed-point arithmetic",
  "main": "./dist/index.js",
  "module": "./dist/index.mjs",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "scripts": {
    "build": "tsup",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "tsc --noEmit",
    "prepublishOnly": "npm run lint && npm run test && npm run build"
  },
  "keywords": [
    "aave",
    "wad",
    "ray",
    "fixed-point",
    "defi",
    "math",
    "bigint",
    "solidity"
  ],
  "license": "MIT",
  "repository": {
    "type": "git",
    "url": "https://github.com/Subaskar-S/wad-ray-math"
  }
}
```

---

## Directory Structure

```
wad-ray-math/
├── src/
│   ├── index.ts          # Public API barrel export
│   ├── constants.ts      # WAD, RAY, HALF_WAD, HALF_RAY
│   ├── wad.ts            # wadMul, wadDiv
│   ├── ray.ts            # rayMul, rayDiv
│   ├── conversions.ts    # wadToRay, rayToWad
│   └── utils.ts          # min, max, abs, percentage helpers
├── tests/
│   ├── wad.test.ts
│   ├── ray.test.ts
│   ├── conversions.test.ts
│   └── edge-cases.test.ts
├── tsconfig.json
├── tsup.config.ts
├── package.json
├── README.md
├── LICENSE
└── .github/
    └── workflows/
        └── ci.yml
```

---

## Implementation

### src/constants.ts

```ts
// WAD = 1e18 (18 decimals) — used for token amounts
export const WAD = 10n ** 18n;
export const HALF_WAD = WAD / 2n;

// RAY = 1e27 (27 decimals) — used for interest rates
export const RAY = 10n ** 27n;
export const HALF_RAY = RAY / 2n;

// WAD_RAY_RATIO = 1e9 (difference between RAY and WAD)
export const WAD_RAY_RATIO = 10n ** 9n;

export const PERCENTAGE_FACTOR = 10000n; // 100.00%
export const HALF_PERCENTAGE_FACTOR = 5000n;
```

### src/wad.ts

```ts
import { WAD, HALF_WAD } from "./constants";

/**
 * Multiply two wad values (18 decimals), rounding half up.
 * Mirrors Aave's WadRayMath.wadMul
 * @returns (a * b + HALF_WAD) / WAD
 */
export function wadMul(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  const result = a * b + HALF_WAD;
  return result / WAD;
}

/**
 * Divide two wad values (18 decimals), rounding half up.
 * Mirrors Aave's WadRayMath.wadDiv
 * @returns (a * WAD + b / 2) / b
 */
export function wadDiv(a: bigint, b: bigint): bigint {
  if (b === 0n) throw new Error("Division by zero");
  const halfB = b / 2n;
  return (a * WAD + halfB) / b;
}
```

### src/ray.ts

```ts
import { RAY, HALF_RAY } from "./constants";

/**
 * Multiply two ray values (27 decimals), rounding half up.
 */
export function rayMul(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return (a * b + HALF_RAY) / RAY;
}

/**
 * Divide two ray values (27 decimals), rounding half up.
 */
export function rayDiv(a: bigint, b: bigint): bigint {
  if (b === 0n) throw new Error("Division by zero");
  const halfB = b / 2n;
  return (a * RAY + halfB) / b;
}
```

### src/conversions.ts

```ts
import { WAD_RAY_RATIO, HALF_WAD_RAY_RATIO } from "./constants";

const HALF_WAD_RAY_RATIO_INTERNAL = WAD_RAY_RATIO / 2n;

/** Convert wad (1e18) to ray (1e27) */
export function wadToRay(a: bigint): bigint {
  return a * WAD_RAY_RATIO;
}

/** Convert ray (1e27) to wad (1e18), rounding half up */
export function rayToWad(a: bigint): bigint {
  return (a + HALF_WAD_RAY_RATIO_INTERNAL) / WAD_RAY_RATIO;
}
```

### src/utils.ts

```ts
import { PERCENTAGE_FACTOR, HALF_PERCENTAGE_FACTOR } from "./constants";

/** Returns the percentage of a value. E.g., percentMul(1e18, 5000) = 50% */
export function percentMul(value: bigint, percentage: bigint): bigint {
  if (value === 0n || percentage === 0n) return 0n;
  return (value * percentage + HALF_PERCENTAGE_FACTOR) / PERCENTAGE_FACTOR;
}

/** Divides a value by a percentage. */
export function percentDiv(value: bigint, percentage: bigint): bigint {
  if (percentage === 0n) throw new Error("Division by zero");
  const halfPercentage = percentage / 2n;
  return (value * PERCENTAGE_FACTOR + halfPercentage) / percentage;
}

export function min(a: bigint, b: bigint): bigint {
  return a < b ? a : b;
}

export function max(a: bigint, b: bigint): bigint {
  return a > b ? a : b;
}
```

### src/index.ts

```ts
export {
  WAD,
  HALF_WAD,
  RAY,
  HALF_RAY,
  WAD_RAY_RATIO,
  PERCENTAGE_FACTOR,
} from "./constants";
export { wadMul, wadDiv } from "./wad";
export { rayMul, rayDiv } from "./ray";
export { wadToRay, rayToWad } from "./conversions";
export { percentMul, percentDiv, min, max } from "./utils";
```

---

## Testing Strategy

### tests/wad.test.ts (example)

```ts
import { describe, it, expect } from "vitest";
import { wadMul, wadDiv, WAD } from "../src";

describe("wadMul", () => {
  it("returns 0 when either input is 0", () => {
    expect(wadMul(0n, WAD)).toBe(0n);
    expect(wadMul(WAD, 0n)).toBe(0n);
  });

  it("multiplies 1 WAD * 1 WAD = 1 WAD", () => {
    expect(wadMul(WAD, WAD)).toBe(WAD);
  });

  it("multiplies 2 WAD * 0.5 WAD = 1 WAD", () => {
    const half = WAD / 2n;
    expect(wadMul(2n * WAD, half)).toBe(WAD);
  });

  it("handles rounding correctly", () => {
    // 1 * 1 wei should round to 0
    expect(wadMul(1n, 1n)).toBe(0n);
  });

  it("matches Solidity output for known values", () => {
    // Test against values verified on-chain
    const a = 1500000000000000000n; // 1.5 WAD
    const b = 2000000000000000000n; // 2.0 WAD
    expect(wadMul(a, b)).toBe(3000000000000000000n); // 3.0 WAD
  });
});

describe("wadDiv", () => {
  it("throws on division by zero", () => {
    expect(() => wadDiv(WAD, 0n)).toThrow("Division by zero");
  });

  it("divides 1 WAD / 1 WAD = 1 WAD", () => {
    expect(wadDiv(WAD, WAD)).toBe(WAD);
  });

  it("divides 3 WAD / 2 WAD = 1.5 WAD", () => {
    expect(wadDiv(3n * WAD, 2n * WAD)).toBe(WAD + WAD / 2n);
  });
});
```

### Cross-verification with Solidity

Create a Foundry test that computes the same operations on-chain, then compare outputs:

```solidity
// test/WadRayMath.t.sol
import {WadRayMath} from "aave-v3-core/contracts/protocol/libraries/math/WadRayMath.sol";

function test_wadMul_crossCheck() public {
    uint256 result = WadRayMath.wadMul(1.5e18, 2e18);
    // Log result, compare with TypeScript output
    assertEq(result, 3e18);
}
```

---

## CI/CD Pipeline

### .github/workflows/ci.yml

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [16, 18, 20]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
      - run: npm ci
      - run: npm test
      - run: npm run build

  publish:
    needs: test
    if: startsWith(github.ref, 'refs/tags/v')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          registry-url: https://registry.npmjs.org
      - run: npm ci
      - run: npm run build
      - run: npm publish --access public
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## Publishing Steps

```bash
# 1. Login to npm
npm login

# 2. Build and test
npm run build
npm test

# 3. Verify package contents
npm pack --dry-run

# 4. Publish
npm publish --access public

# 5. Tag release
git tag v1.0.0
git push origin v1.0.0
```

---

## README Template

````markdown
# wad-ray-math

TypeScript BigInt implementation of [Aave's WadRayMath](https://github.com/aave/aave-v3-core/blob/master/contracts/protocol/libraries/math/WadRayMath.sol). Zero dependencies. Matches on-chain Solidity precision exactly.

## Install

```bash
npm install wad-ray-math
```

## Usage

```ts
import { wadMul, wadDiv, rayMul, WAD, RAY } from "wad-ray-math";

// Multiply 1.5 * 2.0 in wad precision
const result = wadMul(1500000000000000000n, 2000000000000000000n);
// => 3000000000000000000n (3.0 WAD)

// Convert between wad and ray
import { wadToRay, rayToWad } from "wad-ray-math";
const inRay = wadToRay(WAD); // 1e27
```

## API

| Function             | Description                   |
| -------------------- | ----------------------------- |
| `wadMul(a, b)`       | `(a * b + HALF_WAD) / WAD`    |
| `wadDiv(a, b)`       | `(a * WAD + b/2) / b`         |
| `rayMul(a, b)`       | `(a * b + HALF_RAY) / RAY`    |
| `rayDiv(a, b)`       | `(a * RAY + b/2) / b`         |
| `wadToRay(a)`        | Convert 1e18 → 1e27           |
| `rayToWad(a)`        | Convert 1e27 → 1e18 (rounded) |
| `percentMul(v, pct)` | v × pct / 10000               |
| `percentDiv(v, pct)` | v × 10000 / pct               |

## Why?

- **Zero dependencies** — uses native BigInt
- **Exact match** — same rounding as Aave's Solidity
- **Dual format** — ESM + CJS
- **Type-safe** — full TypeScript with declarations

## License

MIT
````
