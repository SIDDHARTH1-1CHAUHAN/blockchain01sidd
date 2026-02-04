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
