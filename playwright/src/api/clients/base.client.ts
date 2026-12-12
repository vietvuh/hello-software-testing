import type { APIRequestContext } from '@playwright/test';

export abstract class BaseClient {
  constructor(protected readonly api: APIRequestContext) {}
}
