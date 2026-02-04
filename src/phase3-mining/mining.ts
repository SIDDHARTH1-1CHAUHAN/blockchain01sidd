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
