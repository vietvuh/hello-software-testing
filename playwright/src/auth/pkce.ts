// PKCE (RFC 7636): proves that whoever exchanges the code is whoever started the login.
import { createHash, randomBytes } from 'node:crypto';

export const randomText = () => randomBytes(32).toString('base64url');

export const codeChallenge = (verifier: string) =>
  createHash('sha256').update(verifier).digest('base64url');
