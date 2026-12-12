import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { CorsClient } from '../api/clients/cors.client';
import { HealthClient } from '../api/clients/health.client';
import { HelloClient } from '../api/clients/hello.client';
import { PathClient } from '../api/clients/path.client';
import { env } from '../config/env';

type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
  helloClient: HelloClient; // built on publicApi
  pathClient: PathClient; // built on publicApi, any path
  corsClient: CorsClient; // built on publicApi, preflights
};

export const test = base.extend<TestFixtures>({
  publicApi: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({ baseURL: env.apiBaseUrl });
    await use(context);
    await context.dispose();
  },

  healthClient: async ({ publicApi }, use) => {
    await use(new HealthClient(publicApi));
  },

  helloClient: async ({ publicApi }, use) => {
    await use(new HelloClient(publicApi));
  },

  pathClient: async ({ publicApi }, use) => {
    await use(new PathClient(publicApi));
  },

  corsClient: async ({ publicApi }, use) => {
    await use(new CorsClient(publicApi));
  },
});

export { expect };
