import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test as base, expect, type Page, type Route } from '@playwright/test';
import { TopBar } from '../ui/components/top-bar';
import { AppShellPage } from '../ui/pages/app-shell.page';
import { ConfigErrorPage } from '../ui/pages/config-error.page';

/** The shape of `/config.json`. Declared here, not imported from `frontend/`: black-box tests. */
export interface FrontendConfig {
  backendUrl: string;
  idp: {
    auth0: {
      domain: string;
      clientId: string;
      audience: string;
      redirectUri: string;
      scope: string;
    };
  };
}

// Read with fs so tsconfig needs no `resolveJsonModule`.
export const validConfig = JSON.parse(
  readFileSync(path.join(import.meta.dirname, '../../test-data/config/valid.json'), 'utf-8'),
) as FrontendConfig;

export interface StubAnswer {
  status: number;
  /** An object is sent as JSON; a string is sent as-is (raw body, e.g. truncated JSON or HTML). */
  body: unknown;
}

export interface ConfigStub {
  /** Answer every later request (and any held one on release) with this status and body. */
  set(answer: StubAnswer): Promise<void>;
  /** Hold every matching request unanswered until release() is called. */
  hold(): void;
  /** Answer all held requests with the current answer and stop holding. */
  release(): Promise<void>;
  /** Fail matching requests like a lost connection; held requests fail now. set() undoes it. */
  abort(): Promise<void>;
  /** Number of `/config.json` requests seen since the stub was installed. */
  readonly requestCount: number;
}

function sendAnswer(route: Route, answer: StubAnswer): Promise<void> {
  if (typeof answer.body === 'string') {
    return route.fulfill({ status: answer.status, body: answer.body });
  }
  return route.fulfill({
    status: answer.status,
    contentType: 'application/json',
    body: JSON.stringify(answer.body),
  });
}

export async function installConfigStub(page: Page): Promise<ConfigStub> {
  let answer: StubAnswer = { status: 200, body: validConfig };
  let held = false;
  let aborted = false;
  let requestCount = 0;
  const pending: Route[] = [];

  await page.route('**/config.json', async (route) => {
    requestCount += 1;
    if (held) {
      pending.push(route);
    } else if (aborted) {
      await route.abort();
    } else {
      await sendAnswer(route, answer);
    }
  });

  return {
    set(next) {
      answer = next;
      aborted = false;
      return Promise.resolve();
    },
    hold() {
      held = true;
    },
    async release() {
      held = false;
      const routes = pending.splice(0);
      await Promise.all(
        routes.map((route) => (aborted ? route.abort() : sendAnswer(route, answer))),
      );
    },
    async abort() {
      aborted = true;
      const routes = pending.splice(0);
      await Promise.all(routes.map((route) => route.abort()));
    },
    get requestCount() {
      return requestCount;
    },
  };
}

type UiFixtures = {
  configStub: ConfigStub;
  topBar: TopBar;
  appShellPage: AppShellPage;
  configErrorPage: ConfigErrorPage;
};

export const test = base.extend<UiFixtures>({
  configStub: async ({ page }, use) => {
    const stub = await installConfigStub(page);
    await use(stub);
    // Never leave a held request pending: it could hang the worker on teardown.
    await stub.release();
  },
  topBar: async ({ page }, use) => {
    await use(new TopBar(page));
  },
  appShellPage: async ({ page }, use) => {
    await use(new AppShellPage(page));
  },
  configErrorPage: async ({ page }, use) => {
    await use(new ConfigErrorPage(page));
  },
});

export { expect };
