import { screen } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';

import { WelcomeMessage } from './WelcomeMessage';

import { server } from '@/test/mocks/server';
import { renderWithProviders } from '@/test/utils';

const HELLO = 'http://localhost:8000/backend/v0/hello';
const ERROR = 'The welcome message is not available right now. Please try again later.';

const failures: [string, () => Response][] = [
  [
    'an error body',
    () =>
      HttpResponse.json(
        { 'error-code': 'ERR_NOT_FOUND', 'error-message': 'Page not Found' },
        { status: 404 },
      ),
  ],
  ['a server error', () => new HttpResponse('<h1>Internal Server Error</h1>', { status: 500 })],
  ['no answer', () => HttpResponse.error()],
  ['a body that is not JSON', () => new HttpResponse('not json')],
  ['a null body', () => HttpResponse.json(null)],
  ['no message', () => HttpResponse.json({})],
  ['a number as message', () => HttpResponse.json({ message: 1 })],
  ['a blank message', () => HttpResponse.json({ message: '  ' })],
];

describe('WelcomeMessage', () => {
  it('TC-LAND-01 shows the message of the configured backend as the heading', async () => {
    let authorization: string | null = 'not called';
    server.use(
      http.get(HELLO, ({ request }) => {
        authorization = request.headers.get('Authorization');
        return HttpResponse.json({ message: 'Welcome to Test' });
      }),
    );
    renderWithProviders(<WelcomeMessage />);

    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome to Test' })).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(authorization).toBeNull();
  });

  it('TC-LAND-02 shows a loading indicator while waiting', () => {
    server.use(http.get(HELLO, () => delay('infinite')));
    renderWithProviders(<WelcomeMessage />);

    expect(screen.getByRole('status', { name: 'Loading content' })).toBeVisible();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(failures)('TC-LAND-03/04 shows the fixed alert for %s', async (_name, respond) => {
    server.use(http.get(HELLO, respond));
    renderWithProviders(<WelcomeMessage />);

    expect((await screen.findByRole('alert')).textContent).toBe(ERROR);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('TC-LAND-07 shows markup as text', async () => {
    const message = 'Welcome to <img src=x onerror=alert(1)>';
    server.use(http.get(HELLO, () => HttpResponse.json({ message })));
    renderWithProviders(<WelcomeMessage />);

    expect(await screen.findByRole('heading', { level: 1, name: message })).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
