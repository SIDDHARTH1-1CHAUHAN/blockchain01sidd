import { describe, it, expect } from 'vitest';
import { Transaction } from './transaction';
import { Block } from './block';

describe('Transaction', () => {
  it('should create transaction with correct properties', () => {
    const tx = new Transaction(100, 'payer-key', 'payee-key');

    expect(tx.amount).toBe(100);
    expect(tx.payer).toBe('payer-key');
    expect(tx.payee).toBe('payee-key');
  });

  it('should serialize to JSON string', () => {
    const tx = new Transaction(50, 'alice', 'bob');
    const str = tx.toString();

    expect(str).toContain('"amount":50');
    expect(str).toContain('"payer":"alice"');
    expect(str).toContain('"payee":"bob"');
  });

  it('should produce consistent serialization', () => {
    const tx = new Transaction(100, 'payer', 'payee');

    expect(tx.toString()).toBe(tx.toString());
  });
});

describe('Block', () => {
  it('should create block with transaction and prevHash', () => {
    const tx = new Transaction(100, 'alice', 'bob');
    const block = new Block('previous-hash', tx);

    expect(block.prevHash).toBe('previous-hash');
    expect(block.transaction).toBe(tx);
    expect(block.nonce).toBeGreaterThanOrEqual(0);
    expect(block.nonce).toBeLessThanOrEqual(999999999);
    expect(block.ts).toBeGreaterThan(0);
  });

  it('should accept custom timestamp', () => {
    const tx = new Transaction(100, 'alice', 'bob');
    const customTs = 1234567890;
    const block = new Block('prev', tx, customTs);

    expect(block.ts).toBe(customTs);
  });

  it('should compute hash as 64 char hex string', () => {
    const tx = new Transaction(100, 'alice', 'bob');
    const block = new Block('prev', tx, 1000);

    expect(block.hash).toHaveLength(64);
    expect(block.hash).toMatch(/^[a-f0-9]+$/);
  });

  it('should produce consistent hash for same block', () => {
    const tx = new Transaction(100, 'alice', 'bob');
    const block = new Block('prev', tx, 1000);

    // Force same nonce for consistent test
    block.nonce = 12345;

    const hash1 = block.hash;
    const hash2 = block.hash;

    expect(hash1).toBe(hash2);
  });

  it('should produce different hash when content changes', () => {
    const tx1 = new Transaction(100, 'alice', 'bob');
    const tx2 = new Transaction(200, 'alice', 'bob');

    const block1 = new Block('prev', tx1, 1000);
    const block2 = new Block('prev', tx2, 1000);

    // Force same nonce
    block1.nonce = 12345;
    block2.nonce = 12345;

    expect(block1.hash).not.toBe(block2.hash);
  });

  it('should produce different hash with different prevHash', () => {
    const tx = new Transaction(100, 'alice', 'bob');

    const block1 = new Block('hash1', tx, 1000);
    const block2 = new Block('hash2', tx, 1000);

    // Force same nonce
    block1.nonce = 12345;
    block2.nonce = 12345;

    expect(block1.hash).not.toBe(block2.hash);
  });

  it('should produce different hash with different nonce', () => {
    const tx = new Transaction(100, 'alice', 'bob');

    const block1 = new Block('prev', tx, 1000);
    const block2 = new Block('prev', tx, 1000);

    block1.nonce = 11111;
    block2.nonce = 22222;

    expect(block1.hash).not.toBe(block2.hash);
  });
});
