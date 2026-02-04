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
