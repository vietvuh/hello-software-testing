import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { HealthClient } from '../api/clients/health.client';
import { env } from '../config/env';

type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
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
});

export { expect };
