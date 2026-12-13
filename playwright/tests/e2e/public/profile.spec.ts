// The profile card with a stubbed tenant. Cases: docs/test/FT-11/test-cases/
import { readFileSync } from 'node:fs';
import path from 'node:path';
import type { IdTokenClaims } from '../../../src/fixtures/auth0.stub';
import { STUB_ACCESS_TOKEN } from '../../../src/fixtures/auth0.stub';
import {
  expect,
  greetingMessage,
  test,
  validConfig,
  welcomeMessage,
} from '../../../src/fixtures/ui.fixture';

/** The standard claims of the test design. The expiry is 1 January 2100, 00:00 UTC. */
const standard = {
  sub: 'stub|user',
  name: 'Test Student',
  nickname: 'test.student',
  email: 'test.student@example.com',
  email_verified: true,
  exp: 4102444800,
};

const pictureUrl = 'https://images.example.com/test.png';
const pixel = readFileSync(path.join(import.meta.dirname, '../../../test-data/images/pixel.png'));

// So the expiry reads the same everywhere.
test.use({ locale: 'en-GB', timezoneId: 'UTC' });

// Every stub is wanted, so no test can reach a real backend or tenant.
test.beforeEach(async ({ configStub, helloStub, greetingStub, auth0Stub }) => {
  await configStub.set({ status: 200, body: validConfig });
  await helloStub.set({ status: 200, body: { message: welcomeMessage } });
  await greetingStub.set({ status: 200, body: { message: greetingMessage } });
  expect(auth0Stub.silentRequests).toHaveLength(0);
});

test('TC-PROF-01 the profile shows the claims of the ID token @e2e', async ({
  signedIn,
  profilePage,
}) => {
  await signedIn(standard);

  await profilePage.goto();

  await expect(profilePage.heading).toBeVisible();
  await expect(profilePage.name).toHaveText(standard.name);
  await expect(profilePage.value('Email')).toContainText(standard.email);
  await expect(profilePage.value('Email').getByText('Verified', { exact: true })).toBeVisible();
  await expect(profilePage.value('Nickname')).toHaveText(standard.nickname);
  await expect(profilePage.value('User ID')).toHaveText(standard.sub);
  await expect(profilePage.value('Session expires')).toHaveText('1 Jan 2100, 00:00');
});

test.describe('TC-PROF-02 initials are shown without a picture', () => {
  const rows = [
    { name: 'Test Student', initials: 'TS' },
    { name: 'Ada', initials: 'A' },
    { name: 'maria de la cruz', initials: 'MC' },
  ];

  for (const { name, initials } of rows) {
    test(`TC-PROF-02 initials are shown without a picture: ${name} @e2e`, async ({
      signedIn,
      profilePage,
    }) => {
      await signedIn({ ...standard, name });

      await profilePage.goto();

      await expect(profilePage.picture).toHaveText(initials);
      await expect(profilePage.picture.locator('img')).toHaveCount(0);
    });
  }
});

test('TC-PROF-03 the picture of the token is shown @e2e', async ({
  page,
  signedIn,
  profilePage,
}) => {
  await page.route(pictureUrl, (route) => route.fulfill({ contentType: 'image/png', body: pixel }));
  await signedIn({ ...standard, picture: pictureUrl });

  await profilePage.goto();

  const image = profilePage.picture.locator('img');
  await expect(image).toHaveAttribute('src', pictureUrl);
  await expect(image).toHaveJSProperty('naturalWidth', 1);
  await expect(profilePage.picture).toHaveText('');
});

test('TC-PROF-04 a picture that does not load is replaced by initials @e2e', async ({
  page,
  signedIn,
  profilePage,
}) => {
  await page.route(pictureUrl, (route) => route.fulfill({ status: 404 }));
  await signedIn({ ...standard, picture: pictureUrl });

  await profilePage.goto();

  await expect(profilePage.picture).toHaveText('TS');
  await expect(profilePage.picture.locator('img')).toHaveCount(0);
  await expect(profilePage.value('Email')).toContainText(standard.email);
});

test.describe('TC-PROF-05 missing claims are shown as Not provided', () => {
  const missing = 'Not provided';
  const rows: {
    label: string;
    claims: IdTokenClaims;
    name: string;
    email: string;
    nickname: string;
    initials: string;
  }[] = [
    {
      label: 'only sub',
      claims: { exp: standard.exp },
      name: missing,
      email: missing,
      nickname: missing,
      initials: '',
    },
    {
      label: 'blank name',
      claims: { ...standard, name: '  ' },
      name: missing,
      email: `${standard.email}Verified`,
      nickname: standard.nickname,
      initials: '',
    },
    {
      label: 'no nickname',
      claims: { ...standard, nickname: undefined },
      name: standard.name,
      email: `${standard.email}Verified`,
      nickname: missing,
      initials: 'TS',
    },
    {
      label: 'no email',
      claims: { ...standard, email: undefined },
      name: standard.name,
      email: missing,
      nickname: standard.nickname,
      initials: 'TS',
    },
  ];

  for (const { label, claims, name, email, nickname, initials } of rows) {
    test(`TC-PROF-05 missing claims are shown as Not provided: ${label} @e2e`, async ({
      signedIn,
      profilePage,
    }) => {
      await signedIn(claims);

      await profilePage.goto();

      await expect(profilePage.name).toHaveText(name);
      await expect(profilePage.value('Email')).toHaveText(email);
      await expect(profilePage.value('Nickname')).toHaveText(nickname);
      // Without a name the picture is MUI's person icon: no letters.
      await expect(profilePage.picture).toHaveText(initials);
      await expect(profilePage.value('Session expires')).toHaveText('1 Jan 2100, 00:00');
      await expect(profilePage.main.getByRole('alert')).toHaveCount(0);
      await expect(profilePage.main).not.toContainText(/undefined|null/);
    });
  }
});

test.describe('TC-PROF-06 the email badge follows email_verified', () => {
  const rows = [
    { verified: true, badge: 'Verified' },
    { verified: false, badge: 'Not verified' },
    { verified: undefined, badge: '' },
  ];

  for (const { verified, badge } of rows) {
    test(`TC-PROF-06 the email badge follows email_verified: ${String(verified)} @e2e`, async ({
      signedIn,
      profilePage,
    }) => {
      await signedIn({ ...standard, email_verified: verified });

      await profilePage.goto();

      // The whole text of the value: the address, then the badge or nothing.
      await expect(profilePage.value('Email')).toHaveText(`${standard.email}${badge}`);
    });
  }
});

test.describe('TC-PROF-07 long and non-ASCII values stay readable', () => {
  const long = 'x'.repeat(200);
  const rows = [
    { label: 'long name', claims: { name: long }, shown: long, initials: 'X' },
    { label: 'long email', claims: { email: long }, shown: long, initials: 'TS' },
    {
      label: 'Vietnamese name',
      claims: { name: 'Nguyễn Thị Ánh' },
      shown: 'Nguyễn Thị Ánh',
      initials: 'NÁ',
    },
  ];

  test.use({ viewport: { width: 360, height: 800 } });

  for (const { label, claims, shown, initials } of rows) {
    test(`TC-PROF-07 long and non-ASCII values stay readable: ${label} @e2e`, async ({
      page,
      signedIn,
      profilePage,
    }) => {
      await signedIn({ ...standard, ...claims });

      await profilePage.goto();

      await expect(profilePage.main).toContainText(shown);
      await expect(profilePage.picture).toHaveText(initials);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, 'horizontal scrolling').toBe(0);
    });
  }
});

test('TC-PROF-08 markup in a claim is shown as text @e2e', async ({
  page,
  signedIn,
  profilePage,
}) => {
  const markup = '<img src=x onerror="window.__injected=true">';
  await signedIn({ ...standard, name: markup, nickname: markup });

  await profilePage.goto();

  await expect(profilePage.name).toHaveText(markup);
  await expect(profilePage.value('Nickname')).toHaveText(markup);
  await expect(profilePage.main.locator('img')).toHaveCount(0);
  expect(await page.evaluate(() => '__injected' in window)).toBe(false);
});

test('TC-PROF-09 no raw token is on the page @e2e', async ({
  page,
  context,
  signedIn,
  profilePage,
}) => {
  await signedIn(standard);
  const tokenResponse = context.waitForEvent('response', (r) => r.url().endsWith('/oauth/token'));

  await profilePage.goto();

  await expect(profilePage.value('Session expires')).toHaveText('1 Jan 2100, 00:00');
  const tokens = (await (await tokenResponse).json()) as Record<string, string>;
  expect(tokens.access_token).toBe(STUB_ACCESS_TOKEN);
  const html = await page.content();
  for (const kind of ['access_token', 'refresh_token', 'id_token']) {
    const token = tokens[kind];
    expect(token, kind).toBeTruthy();
    expect(html, kind).not.toContain(token);
  }
});

test('TC-PROF-10 the profile page calls no API @e2e', async ({ page, signedIn, profilePage }) => {
  const backendCalls: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/backend/')) backendCalls.push(request.url());
  });
  await signedIn(standard);

  await profilePage.goto();

  await expect(profilePage.name).toHaveText(standard.name);
  await expect(profilePage.value('Session expires')).toHaveText('1 Jan 2100, 00:00');
  expect(backendCalls).toEqual([]);
});

test('TC-PROF-11 the information is shown again after a reload @e2e', async ({
  page,
  signedIn,
  profilePage,
}) => {
  await signedIn(standard);
  await profilePage.goto();
  await expect(profilePage.name).toHaveText(standard.name);

  await page.reload();

  await expect(page).toHaveURL(/\/#\/profile$/);
  await expect(profilePage.name).toHaveText(standard.name);
  await expect(profilePage.value('Email')).toContainText(standard.email);
  await expect(profilePage.value('Nickname')).toHaveText(standard.nickname);
  await expect(profilePage.value('User ID')).toHaveText(standard.sub);
});
