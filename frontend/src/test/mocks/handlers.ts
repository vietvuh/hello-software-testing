import { http, HttpResponse } from 'msw';

/** Valid runtime config. Matches the `AppConfig` shape added by TK-15. */
export const validConfig = {
  backendUrl: 'http://localhost:8000',
  idp: {
    auth0: {
      domain: 'test-tenant.auth0.com',
      clientId: 'test-client-id',
      audience: 'https://hello-software-testing/api',
      redirectUri: 'http://localhost:5173/',
      scope: 'openid profile email offline_access',
    },
  },
};

/** The message of the default `/hello` handler. */
export const welcomeMessage = 'Welcome to hello-software-testing';

// Wildcard prefixes match both relative URLs (jsdom) and absolute backend URLs.
export const handlers = [
  http.get('*/config.json', () => HttpResponse.json(validConfig)),
  http.get('*/backend/v0/hello', () => HttpResponse.json({ message: welcomeMessage })),
  http.get('*/backend/v0/greeting', () => HttpResponse.json({ message: 'Hello Test User' })),
];
