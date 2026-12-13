import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface GreetingRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

// The private greeting. The caller sets the headers, because the Authorization value is the test data.
export class GreetingClient extends BaseClient {
  get(options?: GreetingRequestOptions): Promise<APIResponse> {
    return this.api.get('/backend/v0/greeting', options);
  }
}
