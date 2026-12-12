import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface HealthRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export class HealthClient extends BaseClient {
  get(options?: HealthRequestOptions): Promise<APIResponse> {
    return this.api.get('/backend/v0/health', options);
  }
}
