# Node.js Blockchain Implementation

A complete blockchain and cryptocurrency wallet system built from scratch in Node.js and TypeScript. This project demonstrates fundamental blockchain concepts including cryptographic signatures, proof-of-work mining, and transaction verification.

## Summer of Bitcoin 2026 - Proof of Work

This project was developed as part of my application to the **Summer of Bitcoin** program. It showcases my understanding of:

- Cryptographic fundamentals (RSA key pairs, digital signatures, SHA256 hashing)
- Blockchain data structures (blocks, transactions, chain linking)
- Consensus mechanisms (proof-of-work mining)
- Software architecture (modular design, singleton pattern, TypeScript)

## Features

- **Wallet System**: Generate RSA-2048 key pairs, sign and verify transactions
- **Transaction Management**: Create, serialize, and cryptographically sign transactions
- **Block Structure**: SHA256 hashed blocks with nonce, timestamp, and chain linking
- **Proof-of-Work Mining**: MD5-based mining algorithm with configurable difficulty
- **Chain Integrity**: Cryptographic verification ensuring tamper-proof blockchain

## Project Architecture

The project is organized into 4 progressive phases:

```
src/
├── phase1-wallet/        # Cryptographic foundation & wallet
│   ├── crypto-utils.ts   # RSA key generation, signing, verification
│   ├── wallet.ts         # Wallet class with sendMoney()
│   ├── types.ts          # KeyPair interface
│   └── wallet.test.ts    # 11 unit tests
│
├── phase2-blocks/        # Block & transaction structures
│   ├── transaction.ts    # Transaction class
│   ├── block.ts          # Block class with SHA256 hashing
│   ├── types.ts          # ITransaction, IBlock interfaces
│   └── block.test.ts     # 10 unit tests
│
├── phase3-mining/        # Mining & proof-of-work
│   ├── mining.ts         # Mining algorithm, PoW validation
│   ├── types.ts          # MiningResult, ProofOfWorkConfig
│   └── mining.test.ts    # 13 unit tests
│
├── chain.ts              # Blockchain singleton (Phase 4)
├── index.ts              # Demo application (Phase 4)
└── integration.test.ts   # 8 integration tests (Phase 4)
```

## Tech Stack

- **Runtime**: Node.js
- **Language**: TypeScript 5.3
- **Testing**: Vitest
- **Cryptography**: Node.js built-in `crypto` module

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/SIDDHARTH1-1CHAUHAN/blockchain01sidd.git
cd node-blockchain

# Install dependencies
npm install
```

### Running Tests

```bash
# Run all tests (42 tests across 4 test files)
npm test

# Run tests for specific phases
npm run test:phase1    # Wallet & crypto tests
npm run test:phase2    # Block & transaction tests
npm run test:phase3    # Mining tests

# Watch mode for development
npm run test:watch
```

### Running the Demo

```bash
npm start
```

**Expected Output:**
```
=== Node.js Blockchain Demo ===

Created 3 wallets: Satoshi, Bob, Alice

Transaction 1: Satoshi -> Bob (50 coins)
Mining block...
Solved: 33266, Hash: 000046c1b6765dfb98fc9a879f2d574c
Block added: 48267d0426d1e9a4...

Transaction 2: Bob -> Alice (23 coins)
Mining block...
Solved: 5500, Hash: 0000ddb3782a987707c3ee3a0cbdb8a8
Block added: 5d3788fd1499b541...

Transaction 3: Alice -> Bob (5 coins)
Mining block...
Solved: 42829, Hash: 00004bd4f042701fcd09c15f6cf68e66
Block added: f88b16bf2ad0183a...

=== Blockchain State ===

Total blocks: 4
[Block details...]

=== Demo Complete ===
```

## How It Works

### 1. Wallet Creation
Each wallet generates a unique RSA-2048 key pair:
```typescript
const wallet = new Wallet();
// wallet.publicKey  - shared with others to receive funds
// wallet.privateKey - kept secret, used to sign transactions
```

### 2. Transaction Signing
When sending money, the transaction is signed with the sender's private key:
```typescript
wallet.sendMoney(50, recipientPublicKey);
// Creates transaction -> Signs with private key -> Submits to chain
```

### 3. Signature Verification
Before adding a block, the chain verifies the signature:
```typescript
const isValid = verify(transaction.toString(), signature, senderPublicKey);
if (!isValid) throw new Error('Invalid signature - transaction rejected');
```

### 4. Proof-of-Work Mining
Blocks are mined by finding a solution where `MD5(nonce + solution)` starts with N zeros:
```typescript
const solution = mine(block.nonce, difficulty);
// Iterates until hash starts with "0000..."
```

### 5. Chain Linking
Each block contains the hash of the previous block, ensuring integrity:
```typescript
const newBlock = new Block(previousBlock.hash, transaction);
chain.push(newBlock);
```

## Test Coverage

| Phase | Test File | Tests | Coverage |
|-------|-----------|-------|----------|
| 1 | `wallet.test.ts` | 11 | Key generation, signing, verification |
| 2 | `block.test.ts` | 10 | Block hashing, transaction serialization |
| 3 | `mining.test.ts` | 13 | Mining algorithm, PoW validation |
| 4 | `integration.test.ts` | 8 | Full flow, chain integrity, security |
| **Total** | | **42** | |

## Security Features

- **RSA-SHA256 Signatures**: Transactions are cryptographically signed
- **Signature Verification**: Invalid signatures are rejected before block addition
- **Hash Chain Integrity**: Each block references the previous block's hash
- **Proof-of-Work**: Blocks require computational work to add (prevents spam)

## Learning Outcomes

Building this project helped me understand:

1. **Why blockchain is secure**: The combination of cryptographic signatures and hash linking makes tampering detectable
2. **How mining works**: Proof-of-work is essentially a hash puzzle that requires computational effort
3. **The role of wallets**: Public/private key pairs enable trustless transactions
4. **Blockchain vs. database**: The append-only, cryptographically-linked structure differs fundamentally from traditional databases

## Future Improvements

- [ ] Implement UTXO (Unspent Transaction Output) model
- [ ] Add network layer for peer-to-peer communication
- [ ] Implement Merkle trees for transaction verification
- [ ] Add persistent storage for the blockchain
- [ ] Implement difficulty adjustment algorithm

## License

ISC

## Author

Built for Summer of Bitcoin 2026

---

*This project demonstrates blockchain fundamentals through hands-on implementation. It is intended for educational purposes.*
