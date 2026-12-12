import { expect, type APIResponse } from '@playwright/test';

/** The answer to an origin that is not allowed: no `Access-Control-Allow-*` header at all. */
export function expectNoCorsAllowHeaders(response: APIResponse): void {
  const names = Object.keys(response.headers()); // Playwright lower-cases header names
  expect(names.filter((name) => name.startsWith('access-control-allow-'))).toEqual([]);
}
