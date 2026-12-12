import { API_ERROR_CODES, ApiError } from './ApiError';
import { createQueryClient, shouldRetry } from './queryClient';

function apiError(status: number | undefined): ApiError {
  return new ApiError({
    status,
    code: status === undefined ? API_ERROR_CODES.network : API_ERROR_CODES.unexpected,
    message: 'failure',
  });
}

describe('shouldRetry', () => {
  it.each([
    ['400', 0, false, apiError(400)],
    ['401', 0, false, apiError(401)],
    ['404', 1, false, apiError(404)],
    ['499', 0, false, apiError(499)],
    ['network error', 0, true, apiError(undefined)],
    ['network error', 1, true, apiError(undefined)],
    ['network error', 2, false, apiError(undefined)],
    ['500', 0, true, apiError(500)],
    ['500', 1, true, apiError(500)],
    ['500', 2, false, apiError(500)],
    ['503', 1, true, apiError(503)],
    ['non-ApiError', 1, true, new Error('boom')],
    ['non-ApiError', 2, false, new Error('boom')],
  ])('%s at failureCount %i returns %s', (_name, failureCount, expected, error) => {
    expect(shouldRetry(failureCount, error)).toBe(expected);
  });
});

describe('createQueryClient', () => {
  it('sets the default query options', () => {
    const queries = createQueryClient().getDefaultOptions().queries;

    expect(queries?.staleTime).toBe(60_000);
    expect(queries?.refetchOnWindowFocus).toBe(false);
    expect(queries?.retry).toBe(shouldRetry);
  });

  it('calls a failing 500 query 3 times', async () => {
    const queryFn = vi.fn().mockRejectedValue(apiError(500));

    await expect(
      createQueryClient().query({ queryKey: ['a'], queryFn, retryDelay: 0 }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(queryFn).toHaveBeenCalledTimes(3);
  });

  it('calls a failing 404 query once', async () => {
    const queryFn = vi.fn().mockRejectedValue(apiError(404));

    await expect(
      createQueryClient().query({ queryKey: ['b'], queryFn, retryDelay: 0 }),
    ).rejects.toBeInstanceOf(ApiError);

    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  it('returns a different instance on each call', () => {
    expect(createQueryClient()).not.toBe(createQueryClient());
  });
});
