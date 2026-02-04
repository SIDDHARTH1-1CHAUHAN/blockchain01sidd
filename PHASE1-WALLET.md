# Phase 1: Cryptographic Foundation & Wallet System

## Overview
Build the cryptographic utilities and Wallet class for the blockchain. This phase is **completely independent** and can be developed without any knowledge of the other phases.

## Directory
`src/phase1-wallet/`

## Files to Create

### 1. `src/phase1-wallet/types.ts`
```typescript
export interface KeyPair {
  publicKey: string;
  privateKey: string;
}
```

### 2. `src/phase1-wallet/crypto-utils.ts`
```typescript
import crypto from 'crypto';
import { KeyPair } from './types';

/**
 * Generate an RSA 2048-bit key pair in PEM format
 */
export function generateKeyPair(): KeyPair {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: {
      type: 'spki',
      format: 'pem'
    },
    privateKeyEncoding: {
      type: 'pkcs8',
      format: 'pem'
    }
  });

  return { publicKey, privateKey };
}

/**
 * Sign data using RSA-SHA256
 * @param data - The data to sign
 * @param privateKey - The private key in PEM format
 * @returns The signature as a hex string
 */
export function sign(data: string, privateKey: string): string {
  const signer = crypto.createSign('SHA256');
  signer.update(data);
  signer.end();
  return signer.sign(privateKey, 'hex');
}

/**
 * Verify a signature using RSA-SHA256
 * @param data - The original data
 * @param signature - The signature to verify (hex string)
 * @param publicKey - The public key in PEM format
 * @returns true if valid, false otherwise
 */
export function verify(data: string, signature: string, publicKey: string): boolean {
  const verifier = crypto.createVerify('SHA256');
  verifier.update(data);
  verifier.end();
  return verifier.verify(publicKey, signature, 'hex');
}

/**
 * Compute SHA256 hash of data
 * @param data - The data to hash
 * @returns The hash as a hex string
 */
export function sha256Hash(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}
```

### 3. `src/phase1-wallet/wallet.ts`
```typescript
import { generateKeyPair, sign } from './crypto-utils';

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
   * @param data - The data to sign (typically a transaction string)
   * @returns The signature as a hex string
   */
  sign(data: string): string {
    return sign(data, this.privateKey);
  }
}
```

### 4. `src/phase1-wallet/index.ts`
```typescript
export { Wallet } from './wallet';
export { generateKeyPair, sign, verify, sha256Hash } from './crypto-utils';
export type { KeyPair } from './types';
```

### 5. `src/phase1-wallet/wallet.test.ts`
```typescript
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
```

## Dependencies
- Node.js built-in `crypto` module only
- `vitest` for testing (dev dependency)

## Verification Commands
```bash
# Run tests for Phase 1 only
npm run test:phase1

# Or directly
npx vitest run src/phase1-wallet
```

## Expected Exports
When Phase 4 imports from this module, it expects:
```typescript
import { Wallet, verify, sha256Hash } from './phase1-wallet';
```

## Success Criteria
1. All tests pass
2. Can generate RSA 2048-bit key pairs
3. Can sign data with private key
4. Can verify signatures with public key
5. SHA256 hashing works correctly
