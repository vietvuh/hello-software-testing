import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';

import { Greeting } from './Greeting';

import { signedIn, type AuthStubValue } from '@/test/authStub';
import { server } from '@/test/mocks/server';
import { renderWithProviders } from '@/test/utils';

const unavailable = 'Your greeting is not available right now. Please try again later.';

const answer = (response: () => Response) => {
  server.use(http.get('*/backend/v0/greeting', response));
};

function renderGreeting(auth: AuthStubValue = {}) {
  const logout = vi.fn(() => Promise.resolve());
  const view = renderWithProviders(<Greeting />, { auth: { ...signedIn, logout, ...auth } });
  return { ...view, logout };
}

const tokenError = (error: string) =>
  ({
    getAccessTokenSilently: () => Promise.reject(Object.assign(new Error(error), { error })),
  }) as AuthStubValue;

describe('Greeting', () => {
  it('shows the message, sending the token only in the Authorization header', async () => {
    const seen: Request[] = [];
    server.use(
      http.get('*/backend/v0/greeting', ({ request }) => {
        seen.push(request);
        return HttpResponse.json({ message: 'Hello Test Student' });
      }),
    );
    const { queryClient } = renderGreeting();
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello Test Student' }),
    ).toBeInTheDocument();
    expect(seen.map((request) => request.headers.get('Authorization'))).toEqual([
      'Bearer test-access-token',
    ]);
    expect(seen.map((request) => request.url).join()).not.toContain('test-access-token');
    const keys = queryClient
      .getQueryCache()
      .getAll()
      .map((query) => query.queryKey);
    expect(keys).toEqual([['greeting', 'test|user']]);
  });

  it('shows markup in the name as text', async () => {
    const message = 'Hello <img src=x onerror=alert(1)>';
    answer(() => HttpResponse.json({ message }));
    renderGreeting();
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(message);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it.each(['ERR_ILLEGAL_TOKEN', 'ERR_TOKEN_REQUIRED'])(
    'signs out in the app and drops the greeting on 401 %s',
    async (code) => {
      answer(() =>
        HttpResponse.json({ 'error-code': code, 'error-message': 'secret' }, { status: 401 }),
      );
      const { logout, queryClient } = renderGreeting();
      await waitFor(() => {
        expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
      });
      expect(logout).toHaveBeenCalledWith({ openUrl: false });
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    },
  );

  it.each(['login_required', 'missing_refresh_token'])(
    'signs out when the SDK answers %s, without calling the backend',
    async (error) => {
      const fetchSpy = vi.spyOn(globalThis, 'fetch');
      const { logout } = renderGreeting(tokenError(error));
      await waitFor(() => {
        expect(logout).toHaveBeenCalledWith({ openUrl: false });
      });
      expect(fetchSpy).not.toHaveBeenCalled();
    },
  );

  it.each<[string, () => Response]>([
    ['500', () => HttpResponse.json({}, { status: 500 })],
    ['no connection', () => HttpResponse.error()],
    ['no message', () => HttpResponse.json({})],
    ['not JSON', () => new HttpResponse('<html>')],
  ])('shows the alert and stays signed in for %s', async (_, response) => {
    answer(response);
    const { logout } = renderGreeting();
    expect(await screen.findByRole('alert')).toHaveTextContent(unavailable);
    expect(logout).not.toHaveBeenCalled();
  });

  it('shows the alert when the token request fails for another reason', async () => {
    const { logout } = renderGreeting(tokenError('timeout'));
    expect(await screen.findByRole('alert')).toHaveTextContent(unavailable);
    expect(logout).not.toHaveBeenCalled();
  });
});
