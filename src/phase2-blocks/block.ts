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
