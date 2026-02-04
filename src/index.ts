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
