import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { CorsClient } from '../api/clients/cors.client';
import { GreetingClient } from '../api/clients/greeting.client';
import { HealthClient } from '../api/clients/health.client';
import { HelloClient } from '../api/clients/hello.client';
import { PathClient } from '../api/clients/path.client';
import { loadTokens, type StoredTokens } from '../auth/token.store';
import { env } from '../config/env';

type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
  helloClient: HelloClient; // built on publicApi
  pathClient: PathClient; // built on publicApi, any path
  corsClient: CorsClient; // built on publicApi, preflights
  greetingClient: GreetingClient; // built on publicApi, the test sets Authorization
};

type WorkerFixtures = {
  tokens: StoredTokens; // from the setup project, so only for tests in api/secured/
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  tokens: [
    async ({}, use) => {
      await use(loadTokens());
    },
    { scope: 'worker' },
  ],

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

  greetingClient: async ({ publicApi }, use) => {
    await use(new GreetingClient(publicApi));
  },
});

export { expect };
