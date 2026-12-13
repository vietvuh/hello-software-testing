import { User, type Auth0ContextInterface } from '@auth0/auth0-react';
import { screen, waitFor } from '@testing-library/react';

import { ProfileCard } from './ProfileCard';

import { signedIn } from '@/test/authStub';
import { renderWithProviders } from '@/test/utils';

const standard = {
  sub: 'test|user',
  name: 'Test Student',
  nickname: 'test.student',
  email: 'test.student@example.com',
  email_verified: true,
};

// 1 January 2100, noon UTC: the same calendar year in every time zone.
const exp = Date.UTC(2100, 0, 1, 12) / 1000;

const claimsOf = (answer: () => Promise<unknown>) =>
  answer as Auth0ContextInterface['getIdTokenClaims'];

function show(
  claims: Record<string, unknown> = standard,
  getIdTokenClaims = claimsOf(() => Promise.resolve({ exp, __raw: 'raw-id-token' })),
) {
  return renderWithProviders(<ProfileCard />, {
    auth: { ...signedIn, user: Object.assign(new User(), claims), getIdTokenClaims },
  });
}

const value = (label: string) => screen.getByRole('group', { name: label });
const picture = () => screen.getByRole('img', { name: 'Profile picture' });

/** jsdom loads no images, so MUI's probe is answered here. */
function stubImage(outcome: 'onload' | 'onerror') {
  vi.stubGlobal(
    'Image',
    class {
      onload?: () => void;
      onerror?: () => void;
      set src(_: string) {
        queueMicrotask(() => this[outcome]?.());
      }
    },
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProfileCard', () => {
  it('shows the claims of the ID token and calls no fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    show();
    expect(screen.getByRole('heading', { level: 2, name: 'Test Student' })).toBeInTheDocument();
    expect(value('Email')).toHaveTextContent('test.student@example.com');
    expect(value('Email')).toHaveTextContent('Verified');
    expect(value('Nickname')).toHaveTextContent('test.student');
    expect(value('User ID')).toHaveTextContent('test|user');
    await waitFor(() => {
      expect(value('Session expires')).toHaveTextContent('2100');
    });
    expect(picture()).toHaveTextContent('TS');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('never renders the raw token', async () => {
    const { container } = show();
    await waitFor(() => {
      expect(value('Session expires')).toHaveTextContent('2100');
    });
    expect(container.innerHTML).not.toContain('raw-id-token');
  });

  it('shows Not provided for missing claims, with no badge and no initials', async () => {
    show(
      { sub: 'test|user' },
      claimsOf(() => Promise.resolve(undefined)),
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Not provided' })).toBeInTheDocument();
    expect(value('Email')).toHaveTextContent(/^Not provided$/);
    expect(value('Nickname')).toHaveTextContent('Not provided');
    await waitFor(() => {
      expect(value('Session expires')).toHaveTextContent('Not provided');
    });
    expect(picture()).toHaveTextContent('');
    expect(document.body.textContent).not.toMatch(/undefined|null/);
  });

  it('shows Not provided when the expiry cannot be read', async () => {
    show(
      standard,
      claimsOf(() => Promise.reject(new Error('secret detail'))),
    );
    await waitFor(() => {
      expect(value('Session expires')).toHaveTextContent('Not provided');
    });
  });

  it('says when the email is not verified', () => {
    show({ ...standard, email_verified: false });
    expect(value('Email')).toHaveTextContent('Not verified');
  });

  it('shows the picture of the token', async () => {
    stubImage('onload');
    show({ ...standard, picture: 'https://images.example.com/test.png' });
    await waitFor(() => {
      expect(picture().querySelector('img')).toHaveAttribute(
        'src',
        'https://images.example.com/test.png',
      );
    });
    expect(picture()).not.toHaveTextContent('TS');
  });

  it('shows the initials when the picture does not load', async () => {
    stubImage('onerror');
    show({ ...standard, picture: 'https://images.example.com/test.png' });
    await waitFor(() => {
      expect(picture()).toHaveTextContent('TS');
    });
    expect(picture().querySelector('img')).not.toBeInTheDocument();
  });

  it('shows markup in a claim as text', () => {
    const markup = '<img src=x onerror="window.__injected=true">';
    show({ ...standard, name: markup, nickname: markup });
    expect(screen.getByRole('heading', { level: 2, name: markup })).toBeInTheDocument();
    expect(value('Nickname')).toHaveTextContent(markup);
    expect(document.querySelector('img')).not.toBeInTheDocument();
  });
});
