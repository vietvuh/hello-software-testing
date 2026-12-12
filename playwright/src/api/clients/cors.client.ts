import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

// A CORS preflight: what a browser sends before a cross-origin request with extra headers.
export class CorsClient extends BaseClient {
  preflight(path: string, origin: string, requestHeaders?: string): Promise<APIResponse> {
    const headers: Record<string, string> = {
      Origin: origin,
      'Access-Control-Request-Method': 'GET',
    };
    if (requestHeaders) headers['Access-Control-Request-Headers'] = requestHeaders;
    return this.api.fetch(path, { method: 'OPTIONS', headers, maxRedirects: 0 });
  }
}
