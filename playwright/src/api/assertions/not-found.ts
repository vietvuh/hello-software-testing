import { expect, type APIResponse } from '@playwright/test';

// The not-found response of REQ-APP-09. Defined once: every not-found test calls expectNotFound.
const NOT_FOUND_BODY = { 'error-code': 'ERR_NOT_FOUND', 'error-message': 'Page not Found' };

export async function expectNotFound(response: APIResponse): Promise<void> {
  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toContain('application/json');
  expect((await response.json()) as unknown).toStrictEqual(NOT_FOUND_BODY);
}
