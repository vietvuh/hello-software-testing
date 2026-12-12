import { expect, type APIResponse } from '@playwright/test';

// The two 401 responses of REQ-APP-04 and 05, each defined once.
async function expectUnauthorized(response: APIResponse, code: string, message: string) {
  expect(response.status()).toBe(401);
  expect(response.headers()['content-type']).toContain('application/json');
  expect((await response.json()) as unknown).toStrictEqual({
    'error-code': code,
    'error-message': message,
  });
}

export async function expectTokenRequired(response: APIResponse): Promise<void> {
  await expectUnauthorized(response, 'ERR_TOKEN_REQUIRED', 'Token is missing');
}

export async function expectIllegalToken(response: APIResponse): Promise<void> {
  await expectUnauthorized(response, 'ERR_ILLEGAL_TOKEN', 'Token is illegal');
}
