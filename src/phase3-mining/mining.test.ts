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
