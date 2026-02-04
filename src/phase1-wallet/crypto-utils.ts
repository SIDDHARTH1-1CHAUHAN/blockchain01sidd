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
