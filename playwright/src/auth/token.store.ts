// The tokens of one login, shared by the setup project and the secured tests.
import fs from 'node:fs';
import path from 'node:path';
import { TOKENS_FILE } from './auth.paths';

export interface TokenResponse {
  access_token: string;
  id_token: string;
  expires_in: number; // seconds
}

export interface StoredTokens {
  accessToken: string;
  idToken: string;
  expiresAt: number; // epoch ms
}

export function saveTokens(response: TokenResponse): void {
  const tokens: StoredTokens = {
    accessToken: response.access_token,
    idToken: response.id_token,
    expiresAt: Date.now() + response.expires_in * 1000,
  };
  fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });
  // Tokens are credentials: readable by the owner only, and .auth/ is git-ignored.
  fs.writeFileSync(TOKENS_FILE, JSON.stringify(tokens), { mode: 0o600 });
}

export function loadTokens(marginMs = 60_000): StoredTokens {
  if (!fs.existsSync(TOKENS_FILE)) {
    throw new Error(`${TOKENS_FILE} not found. Run a project that depends on "setup".`);
  }
  const tokens = JSON.parse(fs.readFileSync(TOKENS_FILE, 'utf-8')) as StoredTokens;
  if (Date.now() > tokens.expiresAt - marginMs) {
    throw new Error('Access token expired. Run the tests again to log in afresh.');
  }
  return tokens;
}
