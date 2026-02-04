# Phase 2: Block & Transaction Data Structures

## Overview
Build the Transaction and Block classes that form the data structures of the blockchain. This phase is **completely independent** and can be developed without any knowledge of the other phases.

## Directory
`src/phase2-blocks/`

## Files to Create

### 1. `src/phase2-blocks/types.ts`
```typescript
export interface ITransaction {
  amount: number;
  payer: string;
  payee: string;
}

export interface IBlock {
  nonce: number;
  prevHash: string;
  ts: number;
  hash: string;
}
```

### 2. `src/phase2-blocks/transaction.ts`
```typescript
/**
 * Transaction class representing a transfer of funds between two parties
 */
export class Transaction {
  constructor(
    public amount: number,
    public payer: string,  // Public key of sender
    public payee: string   // Public key of recipient
  ) {}

  /**
   * Serialize transaction to JSON string for signing/hashing
   */
  toString(): string {
    return JSON.stringify(this);
  }
}
```

### 3. `src/phase2-blocks/block.ts`
```typescript
import crypto from 'crypto';
import { Transaction } from './transaction';

/**
 * Block class representing a single block in the blockchain
 */
export class Block {
  public nonce: number;
  public ts: number;

  constructor(
    public prevHash: string,
    public transaction: Transaction,
    ts?: number
  ) {
    this.nonce = Math.round(Math.random() * 999999999);
    this.ts = ts ?? Date.now();
  }

  /**
   * Compute SHA256 hash of the block
   */
  get hash(): string {
    const str = JSON.stringify(this);
    return crypto.createHash('sha256').update(str).digest('hex');
  }
}
```

### 4. `src/phase2-blocks/index.ts`
```typescript
export { Transaction } from './transaction';
export { Block } from './block';
export type { ITransaction, IBlock } from './types';
```

### 5. `src/phase2-blocks/block.test.ts`
```typescript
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
```

## Dependencies
- Node.js built-in `crypto` module only
- `vitest` for testing (dev dependency)

## Verification Commands
```bash
# Run tests for Phase 2 only
npm run test:phase2

# Or directly
npx vitest run src/phase2-blocks
```

## Expected Exports
When Phase 4 imports from this module, it expects:
```typescript
import { Transaction, Block } from './phase2-blocks';
```

## Success Criteria
1. All tests pass
2. Transaction stores amount, payer, payee
3. Transaction serializes to consistent JSON
4. Block contains nonce, prevHash, transaction, timestamp
5. Block hash is computed via SHA256
6. Block hash changes when any content changes
