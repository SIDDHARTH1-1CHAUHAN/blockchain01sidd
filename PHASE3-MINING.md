# Phase 3: Mining & Proof-of-Work Engine

## Overview
Build the mining algorithm and proof-of-work system for the blockchain. This phase is **completely independent** and can be developed without any knowledge of the other phases.

## Directory
`src/phase3-mining/`

## Files to Create

### 1. `src/phase3-mining/types.ts`
```typescript
export interface MiningResult {
  solution: number;
  hash: string;
  attempts: number;
}

export interface ProofOfWorkConfig {
  difficulty: number;  // Number of leading zeros required
}
```

### 2. `src/phase3-mining/mining.ts`
```typescript
import crypto from 'crypto';

/**
 * Default difficulty (number of leading zeros required in hash)
 */
const DEFAULT_DIFFICULTY = 4;

/**
 * Compute MD5 hash of data
 * @param data - The data to hash
 * @returns The hash as a hex string
 */
export function md5Hash(data: string): string {
  return crypto.createHash('md5').update(data).digest('hex');
}

/**
 * Generate the difficulty prefix (e.g., "0000" for difficulty 4)
 * @param difficulty - Number of leading zeros
 */
function getDifficultyPrefix(difficulty: number): string {
  return '0'.repeat(difficulty);
}

/**
 * Mine a block by finding a solution to the proof-of-work puzzle
 *
 * The puzzle: Find a number (solution) such that
 * MD5(nonce + solution) starts with the required number of zeros
 *
 * @param nonce - The block's nonce value
 * @param difficulty - Number of leading zeros required (default: 4)
 * @returns The solution number
 */
export function mine(nonce: number, difficulty: number = DEFAULT_DIFFICULTY): number {
  const prefix = getDifficultyPrefix(difficulty);
  let solution = 0;

  while (true) {
    const hash = md5Hash(nonce.toString() + solution.toString());

    if (hash.startsWith(prefix)) {
      console.log(`Solved: ${solution}, Hash: ${hash}`);
      return solution;
    }

    solution++;
  }
}

/**
 * Validate a proof-of-work solution
 *
 * @param nonce - The block's nonce value
 * @param solution - The proposed solution
 * @param difficulty - Number of leading zeros required (default: 4)
 * @returns true if the solution is valid
 */
export function validateProofOfWork(
  nonce: number,
  solution: number,
  difficulty: number = DEFAULT_DIFFICULTY
): boolean {
  const prefix = getDifficultyPrefix(difficulty);
  const hash = md5Hash(nonce.toString() + solution.toString());
  return hash.startsWith(prefix);
}

/**
 * Mine with detailed result including attempts count
 * Useful for analytics and testing
 *
 * @param nonce - The block's nonce value
 * @param difficulty - Number of leading zeros required (default: 4)
 * @returns MiningResult with solution, hash, and attempt count
 */
export function mineWithStats(
  nonce: number,
  difficulty: number = DEFAULT_DIFFICULTY
): { solution: number; hash: string; attempts: number } {
  const prefix = getDifficultyPrefix(difficulty);
  let solution = 0;

  while (true) {
    const hash = md5Hash(nonce.toString() + solution.toString());

    if (hash.startsWith(prefix)) {
      return {
        solution,
        hash,
        attempts: solution + 1
      };
    }

    solution++;
  }
}
```

### 3. `src/phase3-mining/index.ts`
```typescript
export { mine, validateProofOfWork, md5Hash, mineWithStats } from './mining';
export type { MiningResult, ProofOfWorkConfig } from './types';
```

### 4. `src/phase3-mining/mining.test.ts`
```typescript
import { describe, it, expect, vi } from 'vitest';
import { mine, validateProofOfWork, md5Hash, mineWithStats } from './mining';

describe('md5Hash', () => {
  it('should produce consistent hash', () => {
    const hash1 = md5Hash('test');
    const hash2 = md5Hash('test');

    expect(hash1).toBe(hash2);
  });

  it('should produce 32 character hex string', () => {
    const hash = md5Hash('test');

    expect(hash).toHaveLength(32);
    expect(hash).toMatch(/^[a-f0-9]+$/);
  });

  it('should produce different hashes for different inputs', () => {
    const hash1 = md5Hash('input1');
    const hash2 = md5Hash('input2');

    expect(hash1).not.toBe(hash2);
  });
});

describe('mine', () => {
  it('should find valid solution with difficulty 2', () => {
    // Suppress console.log during test
    vi.spyOn(console, 'log').mockImplementation(() => {});

    const nonce = 12345;
    const solution = mine(nonce, 2);

    const hash = md5Hash(nonce.toString() + solution.toString());
    expect(hash.startsWith('00')).toBe(true);

    vi.restoreAllMocks();
  });

  it('should find valid solution with difficulty 3', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    const nonce = 54321;
    const solution = mine(nonce, 3);

    const hash = md5Hash(nonce.toString() + solution.toString());
    expect(hash.startsWith('000')).toBe(true);

    vi.restoreAllMocks();
  });

  it('should find different solutions for different nonces', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    const solution1 = mine(11111, 2);
    const solution2 = mine(22222, 2);

    // Solutions might occasionally be the same by chance,
    // but the resulting hashes should still be valid
    const hash1 = md5Hash('11111' + solution1.toString());
    const hash2 = md5Hash('22222' + solution2.toString());

    expect(hash1.startsWith('00')).toBe(true);
    expect(hash2.startsWith('00')).toBe(true);

    vi.restoreAllMocks();
  });
});

describe('validateProofOfWork', () => {
  it('should return true for valid solution', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    const nonce = 99999;
    const solution = mine(nonce, 2);

    const isValid = validateProofOfWork(nonce, solution, 2);
    expect(isValid).toBe(true);

    vi.restoreAllMocks();
  });

  it('should return false for invalid solution', () => {
    const nonce = 12345;
    const invalidSolution = 0;  // Unlikely to be valid

    // This might occasionally pass if 0 happens to be valid,
    // but statistically very unlikely
    const hash = md5Hash(nonce.toString() + invalidSolution.toString());
    const isValid = validateProofOfWork(nonce, invalidSolution, 4);

    expect(isValid).toBe(hash.startsWith('0000'));
  });

  it('should validate with different difficulties', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    const nonce = 77777;
    const solution = mine(nonce, 3);

    // Should be valid at difficulty 3
    expect(validateProofOfWork(nonce, solution, 3)).toBe(true);

    // Should also be valid at lower difficulties
    expect(validateProofOfWork(nonce, solution, 2)).toBe(true);
    expect(validateProofOfWork(nonce, solution, 1)).toBe(true);

    vi.restoreAllMocks();
  });
});

describe('mineWithStats', () => {
  it('should return solution, hash, and attempts', () => {
    const nonce = 12345;
    const result = mineWithStats(nonce, 2);

    expect(result).toHaveProperty('solution');
    expect(result).toHaveProperty('hash');
    expect(result).toHaveProperty('attempts');

    expect(typeof result.solution).toBe('number');
    expect(typeof result.hash).toBe('string');
    expect(typeof result.attempts).toBe('number');
  });

  it('should return valid hash starting with zeros', () => {
    const result = mineWithStats(54321, 2);

    expect(result.hash.startsWith('00')).toBe(true);
  });

  it('should have attempts >= 1', () => {
    const result = mineWithStats(11111, 2);

    expect(result.attempts).toBeGreaterThanOrEqual(1);
  });

  it('should have consistent solution and hash', () => {
    const nonce = 99999;
    const result = mineWithStats(nonce, 2);

    const verifyHash = md5Hash(nonce.toString() + result.solution.toString());
    expect(result.hash).toBe(verifyHash);
  });
});
```

## Dependencies
- Node.js built-in `crypto` module only
- `vitest` for testing (dev dependency)

## Algorithm Explanation

### Proof of Work Concept
The mining algorithm implements a simplified proof-of-work system:

1. **Input**: A nonce (random number from the block)
2. **Goal**: Find a "solution" number such that `MD5(nonce + solution)` starts with N zeros
3. **Difficulty**: N = number of leading zeros required (default: 4 = "0000")

### Why This Works
- Finding the solution requires brute-force computation
- Verifying the solution is instant (just one hash)
- Higher difficulty = exponentially more computation needed
- This asymmetry secures the blockchain

### Example
```
nonce = 12345
difficulty = 4 (need hash starting with "0000")

Try solution = 0: MD5("123450") = "a1b2c3..." (no match)
Try solution = 1: MD5("123451") = "9f8e7d..." (no match)
...
Try solution = 28614: MD5("1234528614") = "0000ab..." (MATCH!)

Solution found: 28614
```

## Verification Commands
```bash
# Run tests for Phase 3 only
npm run test:phase3

# Or directly
npx vitest run src/phase3-mining
```

## Expected Exports
When Phase 4 imports from this module, it expects:
```typescript
import { mine, validateProofOfWork } from './phase3-mining';
```

## Success Criteria
1. All tests pass
2. Mining finds valid solutions
3. Solutions are verifiable
4. Different nonces produce (typically) different solutions
5. Higher difficulty requires more computation
