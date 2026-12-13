import type { User } from '@auth0/auth0-react';

/** What the profile card shows. A missing, blank or non-string claim is `undefined` (DEC-40). */
export interface Profile {
  name?: string;
  nickname?: string;
  email?: string;
  emailVerified?: boolean;
  userId?: string;
  pictureUrl?: string;
  initials?: string;
}

const text = (claim: unknown): string | undefined =>
  typeof claim === 'string' && claim.trim() !== '' ? claim.trim() : undefined;

/** Only an `https` address is used as the picture. */
function httpsUrl(claim: unknown): string | undefined {
  const value = text(claim);
  if (!value) return undefined;
  try {
    return new URL(value).protocol === 'https:' ? value : undefined;
  } catch {
    return undefined;
  }
}

/** The first letters of the first and the last word; one word gives one letter. */
function initialsOf(name: string): string {
  const words = name.normalize('NFC').split(/\s+/);
  const ends = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  // Array.from splits by code point, so a letter outside the basic plane stays whole.
  return ends
    .map((word) => Array.from(word ?? '')[0] ?? '')
    .join('')
    .toUpperCase();
}

export function toProfile(user: User | undefined): Profile {
  const name = text(user?.name);
  const email = text(user?.email);
  const verified: unknown = user?.email_verified;
  return {
    name,
    nickname: text(user?.nickname),
    email,
    emailVerified: email && typeof verified === 'boolean' ? verified : undefined,
    userId: text(user?.sub),
    pictureUrl: httpsUrl(user?.picture),
    initials: name && initialsOf(name),
  };
}
