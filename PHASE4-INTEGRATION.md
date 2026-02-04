# Phase 4: Integration - Chain Class & Demo

## Overview
Integrate all three independent phases into a complete blockchain system. This phase **depends on Phase 1, 2, and 3** being completed first.

## Prerequisites
Before starting this phase, ensure:
- [ ] Phase 1 (Wallet & Crypto) is complete and tests pass
- [ ] Phase 2 (Block & Transaction) is complete and tests pass
- [ ] Phase 3 (Mining & Proof-of-Work) is complete and tests pass

## Directory
`src/` (root level)

## Files to Create

### 1. `src/chain.ts`
```typescript
import { Transaction, Block } from './phase2-blocks';
import { verify } from './phase1-wallet';
import { mine } from './phase3-mining';

/**
 * Blockchain Chain class - Singleton pattern
 * Manages the chain of blocks and handles adding new transactions
 */
export class Chain {
  // Singleton instance
  public static instance = new Chain();

  // The blockchain - array of blocks
  chain: Block[];

  constructor() {
    // Create genesis block with empty transaction
    const genesisTransaction = new Transaction(0, 'genesis', 'genesis');
    this.chain = [new Block('', genesisTransaction)];
  }

  /**
   * Get the most recent block in the chain
   */
  get lastBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Mine a block using proof-of-work
   * @param nonce - The block's nonce
   * @returns The solution number
   */
  mine(nonce: number): number {
    return mine(nonce);
  }

  /**
   * Add a new block to the chain
   * @param transaction - The transaction to add
   * @param senderPublicKey - Public key of the sender
   * @param signature - Digital signature of the transaction
   */
  addBlock(
    transaction: Transaction,
    senderPublicKey: string,
    signature: string
  ): void {
    // Verify the signature
    const isValid = verify(
      transaction.toString(),
      signature,
      senderPublicKey
    );

    if (!isValid) {
      throw new Error('Invalid signature - transaction rejected');
    }

    // Create new block with previous block's hash
    const newBlock = new Block(this.lastBlock.hash, transaction);

    // Mine the block (find proof-of-work solution)
    console.log('Mining block...');
    this.mine(newBlock.nonce);

    // Add to chain
    this.chain.push(newBlock);
    console.log(`Block added: ${newBlock.hash.substring(0, 16)}...`);
  }
}
```

### 2. Update `src/phase1-wallet/wallet.ts` (Add sendMoney method)
```typescript
import { generateKeyPair, sign } from './crypto-utils';
import { Transaction } from '../phase2-blocks';
import { Chain } from '../chain';

/**
 * Wallet class that manages RSA key pairs for blockchain transactions
 */
export class Wallet {
  public publicKey: string;
  private privateKey: string;

  constructor() {
    const keyPair = generateKeyPair();
    this.publicKey = keyPair.publicKey;
    this.privateKey = keyPair.privateKey;
  }

  /**
   * Sign data with this wallet's private key
   */
  sign(data: string): string {
    return sign(data, this.privateKey);
  }

  /**
   * Send money to another wallet
   * @param amount - Amount to send
   * @param payeePublicKey - Recipient's public key
   */
  sendMoney(amount: number, payeePublicKey: string): void {
    const transaction = new Transaction(
      amount,
      this.publicKey,
      payeePublicKey
    );

    const signature = this.sign(transaction.toString());

    Chain.instance.addBlock(transaction, this.publicKey, signature);
  }
}
```

### 3. `src/index.ts` (Main Demo)
```typescript
import { Wallet } from './phase1-wallet';
import { Chain } from './chain';

// Create wallets for our users
const satoshi = new Wallet();
const bob = new Wallet();
const alice = new Wallet();

console.log('=== Node.js Blockchain Demo ===\n');
console.log('Created 3 wallets: Satoshi, Bob, Alice\n');

// Satoshi sends 50 coins to Bob
console.log('Transaction 1: Satoshi -> Bob (50 coins)');
satoshi.sendMoney(50, bob.publicKey);
console.log('');

// Bob sends 23 coins to Alice
console.log('Transaction 2: Bob -> Alice (23 coins)');
bob.sendMoney(23, alice.publicKey);
console.log('');

// Alice sends 5 coins to Bob
console.log('Transaction 3: Alice -> Bob (5 coins)');
alice.sendMoney(5, bob.publicKey);
console.log('');

// Display the blockchain
console.log('\n=== Blockchain State ===\n');
console.log(`Total blocks: ${Chain.instance.chain.length}\n`);

Chain.instance.chain.forEach((block, index) => {
  console.log(`Block ${index}:`);
  console.log(`  Hash: ${block.hash.substring(0, 32)}...`);
  console.log(`  Prev: ${block.prevHash ? block.prevHash.substring(0, 32) + '...' : 'None (Genesis)'}`);
  console.log(`  Nonce: ${block.nonce}`);
  console.log(`  Transaction: ${block.transaction.amount} coins`);
  console.log(`    From: ${block.transaction.payer.substring(0, 40)}...`);
  console.log(`    To: ${block.transaction.payee.substring(0, 40)}...`);
  console.log('');
});

console.log('=== Demo Complete ===');
```

### 4. `src/integration.test.ts`
```typescript
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Wallet, verify } from './phase1-wallet';
import { Transaction, Block } from './phase2-blocks';
import { mine, validateProofOfWork } from './phase3-mining';
import { Chain } from './chain';

// Reset singleton for each test
beforeEach(() => {
  // @ts-ignore - Reset singleton for testing
  Chain.instance = new Chain();
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

describe('Integration Tests', () => {
  describe('Full Transaction Flow', () => {
    it('should complete a transaction from wallet to blockchain', () => {
      const sender = new Wallet();
      const receiver = new Wallet();

      const initialBlockCount = Chain.instance.chain.length;

      sender.sendMoney(100, receiver.publicKey);

      expect(Chain.instance.chain.length).toBe(initialBlockCount + 1);
    });

    it('should link blocks with previous hash', () => {
      const wallet1 = new Wallet();
      const wallet2 = new Wallet();

      wallet1.sendMoney(50, wallet2.publicKey);
      wallet2.sendMoney(25, wallet1.publicKey);

      const block1 = Chain.instance.chain[1];
      const block2 = Chain.instance.chain[2];

      expect(block2.prevHash).toBe(block1.hash);
    });

    it('should reject invalid signatures', () => {
      const sender = new Wallet();
      const receiver = new Wallet();
      const attacker = new Wallet();

      const transaction = new Transaction(100, sender.publicKey, receiver.publicKey);

      // Attacker tries to sign with their key
      const fakeSignature = attacker.sign(transaction.toString());

      expect(() => {
        Chain.instance.addBlock(transaction, sender.publicKey, fakeSignature);
      }).toThrow('Invalid signature');
    });
  });

  describe('Chain Integrity', () => {
    it('should have genesis block at index 0', () => {
      const genesis = Chain.instance.chain[0];

      expect(genesis.prevHash).toBe('');
      expect(genesis.transaction.amount).toBe(0);
    });

    it('should maintain hash chain integrity', () => {
      const wallet1 = new Wallet();
      const wallet2 = new Wallet();

      wallet1.sendMoney(10, wallet2.publicKey);
      wallet1.sendMoney(20, wallet2.publicKey);
      wallet1.sendMoney(30, wallet2.publicKey);

      for (let i = 1; i < Chain.instance.chain.length; i++) {
        const currentBlock = Chain.instance.chain[i];
        const previousBlock = Chain.instance.chain[i - 1];

        expect(currentBlock.prevHash).toBe(previousBlock.hash);
      }
    });
  });

  describe('Cryptographic Verification', () => {
    it('should verify transaction signatures', () => {
      const wallet = new Wallet();
      const transaction = new Transaction(100, wallet.publicKey, 'recipient');

      const signature = wallet.sign(transaction.toString());
      const isValid = verify(transaction.toString(), signature, wallet.publicKey);

      expect(isValid).toBe(true);
    });

    it('should produce unique hashes for each block', () => {
      const wallet1 = new Wallet();
      const wallet2 = new Wallet();

      wallet1.sendMoney(10, wallet2.publicKey);
      wallet1.sendMoney(10, wallet2.publicKey);

      const block1 = Chain.instance.chain[1];
      const block2 = Chain.instance.chain[2];

      expect(block1.hash).not.toBe(block2.hash);
    });
  });

  describe('Mining', () => {
    it('should mine blocks with valid proof-of-work', () => {
      const nonce = 12345;
      const solution = mine(nonce, 2);  // Use lower difficulty for faster test

      expect(validateProofOfWork(nonce, solution, 2)).toBe(true);
    });
  });
});
```

## Project Root Index Exports

### 5. Create `src/phase1-wallet/index.ts` (if not exists, update imports)
After integration, the wallet index should export:
```typescript
export { Wallet } from './wallet';
export { generateKeyPair, sign, verify, sha256Hash } from './crypto-utils';
export type { KeyPair } from './types';
```

## Integration Steps

1. **Verify Prerequisites**
   ```bash
   npm run test:phase1
   npm run test:phase2
   npm run test:phase3
   ```

2. **Create Chain Class**
   - Import from all three phases
   - Implement singleton pattern
   - Wire up mining and verification

3. **Update Wallet Class**
   - Add `sendMoney` method
   - Import Transaction and Chain

4. **Create Demo**
   - Create wallets
   - Execute transactions
   - Display blockchain state

5. **Run Full Test Suite**
   ```bash
   npm test
   ```

6. **Run Demo**
   ```bash
   npm start
   ```

## Expected Output

```
=== Node.js Blockchain Demo ===

Created 3 wallets: Satoshi, Bob, Alice

Transaction 1: Satoshi -> Bob (50 coins)
Mining block...
Solved: 28614, Hash: 0000ab3f...
Block added: a1b2c3d4e5f6g7h8...

Transaction 2: Bob -> Alice (23 coins)
Mining block...
Solved: 91827, Hash: 0000de7c...
Block added: i9j0k1l2m3n4o5p6...

Transaction 3: Alice -> Bob (5 coins)
Mining block...
Solved: 47382, Hash: 0000fg9a...
Block added: q7r8s9t0u1v2w3x4...

=== Blockchain State ===

Total blocks: 4

Block 0:
  Hash: abc123def456...
  Prev: None (Genesis)
  Nonce: 123456789
  Transaction: 0 coins
    From: genesis...
    To: genesis...

Block 1:
  Hash: def456ghi789...
  Prev: abc123def456...
  Nonce: 987654321
  Transaction: 50 coins
    From: -----BEGIN PUBLIC KEY-----...
    To: -----BEGIN PUBLIC KEY-----...

[... more blocks ...]

=== Demo Complete ===
```

## Verification Commands

```bash
# Build the project
npm run build

# Run all tests
npm test

# Run the demo
npm start
```

## Success Criteria

1. All phase tests pass individually
2. Integration tests pass
3. Demo runs successfully
4. Blockchain maintains hash chain integrity
5. Signatures are verified correctly
6. Mining produces valid proof-of-work
7. Invalid signatures are rejected
