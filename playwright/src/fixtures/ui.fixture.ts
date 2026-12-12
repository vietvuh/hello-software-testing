import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test as base, expect, type Page, type Route } from '@playwright/test';
import { env } from '../config/env';
import { TopBar } from '../ui/components/top-bar';
import { AppShellPage } from '../ui/pages/app-shell.page';
import { ConfigErrorPage } from '../ui/pages/config-error.page';
import { LandingPage } from '../ui/pages/landing.page';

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

export interface RecordedRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
}

export interface RouteStub {
  /** Answer every later request (and any held one on release) with this status and body. */
  set(answer: StubAnswer): Promise<void>;
  /** Hold every matching request unanswered until release() is called. */
  hold(): void;
  /** Answer all held requests with the current answer and stop holding. */
  release(): Promise<void>;
  /** Fail matching requests like a lost connection; held requests fail now. set() undoes it. */
  abort(): Promise<void>;
  /** The matching requests seen since the stub was installed. */
  readonly requests: readonly RecordedRequest[];
  readonly requestCount: number;
}

async function installRouteStub(
  page: Page,
  url: string,
  firstAnswer: StubAnswer,
  headers: Record<string, string> = {},
): Promise<RouteStub> {
  let answer = firstAnswer;
  let held = false;
  let aborted = false;
  const requests: RecordedRequest[] = [];
  const pending: Route[] = [];

  function sendAnswer(route: Route): Promise<void> {
    const { status, body } = answer;
    if (typeof body === 'string') return route.fulfill({ status, headers, body });
    return route.fulfill({
      status,
      headers,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  }

  await page.route(url, async (route) => {
    const request = route.request();
    requests.push({ method: request.method(), url: request.url(), headers: request.headers() });
    if (held) {
      pending.push(route);
    } else if (aborted) {
      await route.abort();
    } else {
      await sendAnswer(route);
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
      await Promise.all(routes.map((route) => (aborted ? route.abort() : sendAnswer(route))));
    },
    async abort() {
      aborted = true;
      const routes = pending.splice(0);
      await Promise.all(routes.map((route) => route.abort()));
    },
    requests,
    get requestCount() {
      return requests.length;
    },
  };
}

/** The message the `/hello` stub answers with unless a test sets another. */
export const welcomeMessage = 'Welcome to Hello Testing';

type UiFixtures = {
  configStub: RouteStub;
  helloStub: RouteStub;
  landingPage: LandingPage;
  topBar: TopBar;
  appShellPage: AppShellPage;
  configErrorPage: ConfigErrorPage;
};

export const test = base.extend<UiFixtures>({
  configStub: async ({ page }, use) => {
    const stub = await installRouteStub(page, '**/config.json', {
      status: 200,
      body: validConfig,
    });
    await use(stub);
    // Never leave a held request pending: it could hang the worker on teardown.
    await stub.release();
  },
  // `/hello` on any host. The backend is another origin, so the answer needs the CORS header.
  helloStub: async ({ page }, use) => {
    const stub = await installRouteStub(
      page,
      '**/backend/v0/hello',
      { status: 200, body: { message: welcomeMessage } },
      { 'Access-Control-Allow-Origin': new URL(env.appBaseUrl).origin },
    );
    await use(stub);
    await stub.release();
  },
  landingPage: async ({ page }, use) => {
    await use(new LandingPage(page));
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
