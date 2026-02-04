export interface MiningResult {
  solution: number;
  hash: string;
  attempts: number;
}

export interface ProofOfWorkConfig {
  difficulty: number;  // Number of leading zeros required
}
