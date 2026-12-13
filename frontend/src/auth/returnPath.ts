import { createContext } from 'react';

/** The only page a login may return to (DEC-37). Anything else ends on `/`. */
const RETURN_PATH = '/profile';

export type ReturnPath = typeof RETURN_PATH;

/** Reads `from` out of the router state of the login page or the SDK's `appState`. */
export function returnPathFrom(value: unknown): ReturnPath | undefined {
  if (typeof value !== 'object' || value === null || !('from' in value)) return undefined;
  return value.from === RETURN_PATH ? RETURN_PATH : undefined;
}

export interface PendingReturn {
  /** Where the login that just finished should end; the router has not gone there yet. */
  returnPath?: ReturnPath;
  clear: () => void;
}

export const ReturnPathContext = createContext<PendingReturn>({ clear: () => undefined });
