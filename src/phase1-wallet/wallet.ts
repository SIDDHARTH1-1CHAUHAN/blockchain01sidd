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
   * @param data - The data to sign (typically a transaction string)
   * @returns The signature as a hex string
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
