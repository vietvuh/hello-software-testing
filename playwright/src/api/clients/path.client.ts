import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface PathRequestOptions {
  headers?: Record<string, string>;
}

export interface PathSendOptions extends PathRequestOptions {
  data?: unknown;
}

// Sends a request to any path. The caller owns the path, so tests can send paths the API does not define.
export class PathClient extends BaseClient {
  get(path: string, options?: PathRequestOptions): Promise<APIResponse> {
    return this.send('GET', path, options);
  }

  /** Any method, including ones like PROPFIND. `data` is the request body. */
  send(method: string, path: string, options?: PathSendOptions): Promise<APIResponse> {
    // A redirect must not be followed because it would hide the answer for the path.
    return this.api.fetch(path, { ...options, method, maxRedirects: 0 });
  }
}
