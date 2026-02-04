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
