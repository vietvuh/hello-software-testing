import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface PathRequestOptions {
  headers?: Record<string, string>;
}

// Sends GET to any path. The caller owns the path, so tests can send paths the API does not define.
export class PathClient extends BaseClient {
  get(path: string, options?: PathRequestOptions): Promise<APIResponse> {
    // A redirect must not be followed because it would hide the answer for the path.
    return this.api.get(path, { ...options, maxRedirects: 0 });
  }
}
