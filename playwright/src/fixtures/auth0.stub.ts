// A stand-in for the Auth0 tenant of test-data/config/valid.json. No real tenant is contacted.
import type { BrowserContext, Request, Route } from '@playwright/test';

/** What `/authorize` sends back to the app, for example `{ code, state }`. */
export type CallbackParams = Record<string, string>;

export interface Auth0Stub {
  /** The query parameters of every full-page `/authorize` request. */
  readonly authorizeRequests: readonly URLSearchParams[];
  /** The query parameters of every hidden (iframe, `response_mode=web_message`) request. */
  readonly silentRequests: readonly URLSearchParams[];
  /** Every `POST /oauth/token` request. */
  readonly tokenRequests: readonly Request[];
  /** Requests the test did not arrange. The fixture fails the test when there are any. */
  readonly unexpected: readonly string[];
  /** Send the browser back to the app. Without it the browser stays on the stub page. */
  onAuthorize(answer: (params: URLSearchParams) => CallbackParams): void;
  /** Answer `POST /oauth/token`. Without it the request is unexpected. */
  onToken(status: number, body: unknown): void;
  /**
   * Answer `POST /oauth/token` with tokens the SDK accepts for the last `/authorize`. `claims`
   * are added to the ID token, replacing the default ones of the same name.
   */
  onTokenSuccess(claims?: IdTokenClaims): void;
  /** Answer the hidden request. Without it, and without a hold, the request is unexpected. */
  onSilentAuthorize(answer: (params: URLSearchParams) => CallbackParams): void;
  /** Leave hidden requests unanswered until `releaseSilent()`. */
  holdSilent(): void;
  releaseSilent(): Promise<void>;
}

export type IdTokenClaims = Record<string, unknown>;

/** The access token `onTokenSuccess` hands out. */
export const STUB_ACCESS_TOKEN = 'stub-access-token';

/** An ID token the SPA SDK accepts. It does not check the signature. */
function idToken(domain: string, authorize: URLSearchParams, extra: IdTokenClaims): string {
  const now = Math.floor(Date.now() / 1000);
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const claims = {
    iss: `https://${domain}/`,
    aud: authorize.get('client_id'),
    sub: 'stub|user',
    nonce: authorize.get('nonce'),
    iat: now,
    exp: now + 3600,
    ...extra,
  };
  return `${part({ alg: 'RS256', typ: 'JWT' })}.${part(claims)}.stub-signature`;
}

export async function installAuth0Stub(
  context: BrowserContext,
  domain: string,
  appOrigin: string,
): Promise<Auth0Stub> {
  const authorizeRequests: URLSearchParams[] = [];
  const tokenRequests: Request[] = [];
  const silentRequests: URLSearchParams[] = [];
  const held: { route: Route; params: URLSearchParams }[] = [];
  let silentAnswer: ((params: URLSearchParams) => CallbackParams) | undefined;
  let holding = false;
  let lastAuthorize = new URLSearchParams();
  const unexpected: string[] = [];
  let authorizeAnswer: ((params: URLSearchParams) => CallbackParams) | undefined;
  let tokenAnswer: { status: number; body: () => unknown } | undefined;

  const cors = { 'Access-Control-Allow-Origin': appOrigin, 'Access-Control-Allow-Headers': '*' };

  function authorize(route: Route, params: URLSearchParams): Promise<void> {
    authorizeRequests.push(params);
    let script = '';
    if (authorizeAnswer) {
      const back = new URL(params.get('redirect_uri') ?? appOrigin);
      back.search = new URLSearchParams(authorizeAnswer(params)).toString();
      script = `<script>location.replace(${JSON.stringify(back.href)})</script>`;
    }
    // A script and not a 302: a fulfilled redirect is not followed reliably.
    return route.fulfill({ contentType: 'text/html', body: `<title>Auth0 stub</title>${script}` });
  }

  // As Auth0 does with response_mode=web_message: the page in the iframe posts the answer.
  function answerSilent(route: Route, params: URLSearchParams): Promise<void> {
    const response = silentAnswer?.(params);
    const message = JSON.stringify({ type: 'authorization_response', response });
    const body = `<script>parent.postMessage(${message}, ${JSON.stringify(appOrigin)})</script>`;
    return route.fulfill({ contentType: 'text/html', body });
  }

  async function silent(route: Route, params: URLSearchParams): Promise<void> {
    silentRequests.push(params);
    if (holding) {
      held.push({ route, params });
    } else if (silentAnswer) {
      await answerSilent(route, params);
    } else {
      unexpected.push('GET /authorize (hidden)');
      await route.abort();
    }
  }

  // On the context, not the page: the SDK calls /oauth/token from a web worker.
  await context.route(`https://${domain}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.pathname === '/authorize') {
      lastAuthorize = url.searchParams;
      const hidden = url.searchParams.get('response_mode') === 'web_message';
      await (hidden ? silent : authorize)(route, url.searchParams);
    } else if (url.pathname === '/oauth/token' && request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: cors });
    } else if (url.pathname === '/oauth/token' && tokenAnswer) {
      tokenRequests.push(request);
      const { status, body } = tokenAnswer;
      await route.fulfill({ status, headers: cors, json: body() });
    } else {
      if (url.pathname === '/oauth/token') tokenRequests.push(request);
      unexpected.push(`${request.method()} ${url.pathname}`);
      await route.abort();
    }
  });

  return {
    authorizeRequests,
    tokenRequests,
    unexpected,
    onAuthorize(answer) {
      authorizeAnswer = answer;
    },
    silentRequests,
    onToken(status, body) {
      tokenAnswer = { status, body: () => body };
    },
    onTokenSuccess(claims = {}) {
      tokenAnswer = {
        status: 200,
        body: () => ({
          access_token: STUB_ACCESS_TOKEN,
          refresh_token: 'stub-refresh-token',
          id_token: idToken(domain, lastAuthorize, claims),
          expires_in: 3600,
          token_type: 'Bearer',
        }),
      };
    },
    onSilentAuthorize(answer) {
      silentAnswer = answer;
    },
    holdSilent() {
      holding = true;
    },
    async releaseSilent() {
      holding = false;
      await Promise.all(held.splice(0).map(({ route, params }) => answerSilent(route, params)));
    },
  };
}
