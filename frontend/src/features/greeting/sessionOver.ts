import { ApiError } from '@/api/ApiError';

/** SDK errors that mean no access token can be had without logging in again. */
const SDK_SESSION_OVER = ['login_required', 'missing_refresh_token'];

/**
 * An SDK error that ends the session, as the 401 it would have become. The query client then
 * treats it like a rejected token: no retry.
 */
export function asSessionError(error: unknown): unknown {
  const code = (error as { error?: unknown } | null)?.error;
  if (typeof code !== 'string' || !SDK_SESSION_OVER.includes(code)) return error;
  return new ApiError({ status: 401, code, message: 'The session is over.' });
}

/** True when the user has to log in again. */
export function isSessionOver(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}
