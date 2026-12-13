// Load playwright/.env when it exists. Variables already set (for example CI secrets) win.
// A missing file is fine: public tests need no credentials.
try {
  process.loadEnvFile();
} catch {
  // no .env file
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

// Getters: a value is checked only when used, so public tests run without credentials.
export const env = {
  get appBaseUrl() {
    return process.env.APP_BASE_URL ?? 'http://localhost:5173';
  },
  get apiBaseUrl() {
    return process.env.API_BASE_URL ?? 'http://localhost:8000';
  },
  get auth0Domain() {
    return required('AUTH0_DOMAIN');
  },
  get tokenUrl() {
    return `https://${required('AUTH0_DOMAIN')}/oauth/token`;
  },
  get audience() {
    return required('AUTH0_AUDIENCE');
  },
  // Must be an allowed callback URL of the Auth0 application.
  get redirectUri() {
    return `${this.appBaseUrl}/`;
  },
  get clientId() {
    return required('AUTH0_CLIENT_ID');
  },
  get username() {
    return required('AUTH0_TEST_USERNAME');
  },
  get password() {
    return required('AUTH0_TEST_PASSWORD');
  },
};
