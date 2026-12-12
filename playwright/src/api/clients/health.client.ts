import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export class HealthClient extends BaseClient {
  get(): Promise<APIResponse> {
    return this.api.get('/backend/v0/health');
  }
}
