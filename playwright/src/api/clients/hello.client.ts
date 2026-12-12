import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface HelloRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export class HelloClient extends BaseClient {
  get(options?: HelloRequestOptions): Promise<APIResponse> {
    return this.api.get('/backend/v0/hello', options);
  }
}
