import { API_ERROR_CODES, ApiError } from './ApiError';

/** The `message` of a greeting-style body. Without a usable one the answer is an error. */
export function readMessage(body: unknown): string {
  const { message } = (body ?? {}) as { message?: unknown };
  if (typeof message !== 'string' || message.trim() === '') {
    throw new ApiError({
      status: 200,
      code: API_ERROR_CODES.invalid,
      message: 'The backend response had no message.',
    });
  }
  return message;
}
