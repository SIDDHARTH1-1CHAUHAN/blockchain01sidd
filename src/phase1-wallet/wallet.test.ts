import { describe, it, expect } from 'vitest';
import { Wallet } from './wallet';
import { generateKeyPair, sign, verify, sha256Hash } from './crypto-utils';

describe('Crypto Utils', () => {
  describe('generateKeyPair', () => {
    it('should generate valid RSA key pair', () => {
      const keyPair = generateKeyPair();

      expect(keyPair.publicKey).toContain('-----BEGIN PUBLIC KEY-----');
      expect(keyPair.privateKey).toContain('-----BEGIN PRIVATE KEY-----');
    });

    it('should generate unique key pairs each time', () => {
      const keyPair1 = generateKeyPair();
      const keyPair2 = generateKeyPair();

      expect(keyPair1.publicKey).not.toBe(keyPair2.publicKey);
      expect(keyPair1.privateKey).not.toBe(keyPair2.privateKey);
    });
  });

  describe('sign and verify', () => {
    it('should sign data and verify with correct key', () => {
      const keyPair = generateKeyPair();
      const data = 'Hello, Blockchain!';

      const signature = sign(data, keyPair.privateKey);
      const isValid = verify(data, signature, keyPair.publicKey);

      expect(isValid).toBe(true);
    });

    it('should fail verification with wrong public key', () => {
      const keyPair1 = generateKeyPair();
      const keyPair2 = generateKeyPair();
      const data = 'Hello, Blockchain!';

      const signature = sign(data, keyPair1.privateKey);
      const isValid = verify(data, signature, keyPair2.publicKey);

      expect(isValid).toBe(false);
    });

    it('should fail verification with tampered data', () => {
      const keyPair = generateKeyPair();
      const data = 'Hello, Blockchain!';

      const signature = sign(data, keyPair.privateKey);
      const isValid = verify('Tampered data', signature, keyPair.publicKey);

      expect(isValid).toBe(false);
    });
  });

  describe('sha256Hash', () => {
    it('should produce consistent hashes', () => {
      const data = 'test data';
      const hash1 = sha256Hash(data);
      const hash2 = sha256Hash(data);

      expect(hash1).toBe(hash2);
    });

    it('should produce different hashes for different data', () => {
      const hash1 = sha256Hash('data1');
      const hash2 = sha256Hash('data2');

      expect(hash1).not.toBe(hash2);
    });

    it('should produce 64 character hex string', () => {
      const hash = sha256Hash('test');

      expect(hash).toHaveLength(64);
      expect(hash).toMatch(/^[a-f0-9]+$/);
    });
  });
});

describe('Wallet', () => {
  it('should create wallet with public key', () => {
    const wallet = new Wallet();

    expect(wallet.publicKey).toContain('-----BEGIN PUBLIC KEY-----');
  });

  it('should sign data correctly', () => {
    const wallet = new Wallet();
    const data = 'transaction data';

    const signature = wallet.sign(data);
    const isValid = verify(data, signature, wallet.publicKey);

    expect(isValid).toBe(true);
  });

  it('should create unique wallets', () => {
    const wallet1 = new Wallet();
    const wallet2 = new Wallet();

    expect(wallet1.publicKey).not.toBe(wallet2.publicKey);
  });
});
