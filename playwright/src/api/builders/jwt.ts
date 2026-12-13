// Builds JWTs that look right but were not signed by our Auth0 tenant, so the backend must
// reject every one of them.
import { createHmac, generateKeyPairSync, sign } from 'node:crypto';

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');

/** Claims that would be fine if the signature were: not expired, plausible issuer and audience. */
function unsigned(header: object): string {
  const claims = {
    iss: 'https://tenant.invalid/',
    aud: 'https://api.invalid',
    sub: 'auth0|playwright',
    exp: Math.floor(Date.now() / 1000) + 3600,
  };
  return `${encode(header)}.${encode(claims)}`;
}

/** RS256 with a key pair made here. `kid` is left out of the header when not given. */
export function foreignKeyToken(kid?: string): string {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const input = unsigned({ alg: 'RS256', typ: 'JWT', kid });
  return `${input}.${sign('RSA-SHA256', Buffer.from(input), privateKey).toString('base64url')}`;
}

/** `alg: none` with an empty signature. */
export function unsignedToken(): string {
  return `${unsigned({ alg: 'none', typ: 'JWT', kid: 'playwright' })}.`;
}

/** HS256, signed with a secret the backend does not know. */
export function hmacToken(): string {
  const input = unsigned({ alg: 'HS256', typ: 'JWT', kid: 'playwright' });
  return `${input}.${createHmac('sha256', 'any-secret').update(input).digest('base64url')}`;
}

/** The payload of a JWT, read without checking the signature. */
export function readClaims(token: string): Record<string, unknown> {
  const [, payload = ''] = token.split('.');
  return JSON.parse(Buffer.from(payload, 'base64url').toString()) as Record<string, unknown>;
}

/** A real token with claims changed, so its signature no longer fits. */
export function withClaims(token: string, change: (claims: Record<string, unknown>) => void) {
  const [header = '', payload = '', signature = ''] = token.split('.');
  const claims = readClaims(`${header}.${payload}`);
  change(claims);
  return `${header}.${encode(claims)}.${signature}`;
}

/** One character in the middle of the signature changed. The last one may not change any byte. */
export function withChangedSignature(token: string): string {
  const at = token.lastIndexOf('.') + Math.floor((token.length - token.lastIndexOf('.')) / 2);
  return token.slice(0, at) + (token[at] === 'A' ? 'B' : 'A') + token.slice(at + 1);
}
