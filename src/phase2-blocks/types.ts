export interface ITransaction {
  amount: number;
  payer: string;
  payee: string;
}

export interface IBlock {
  nonce: number;
  prevHash: string;
  ts: number;
  hash: string;
}
