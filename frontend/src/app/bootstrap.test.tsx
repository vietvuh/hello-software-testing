import { within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';

import { start } from './bootstrap';

import { server } from '@/test/mocks/server';
import { validConfig, welcomeMessage } from '@/test/mocks/handlers';

const noBackendUrl: Record<string, unknown> = structuredClone(validConfig);
delete noBackendUrl.backendUrl;
const noClientId = structuredClone(validConfig) as { idp: { auth0: Record<string, unknown> } };
delete noClientId.idp.auth0.clientId;

const badConfigs: [string, () => Response][] = [
  ['404', () => new HttpResponse(null, { status: 404 })],
  ['HTTP 500', () => new HttpResponse(null, { status: 500 })],
  ['invalid JSON', () => new HttpResponse('{not json')],
  ['no backendUrl', () => HttpResponse.json(noBackendUrl)],
  ['backendUrl not a URL', () => HttpResponse.json({ ...validConfig, backendUrl: 'nope' })],
  ['no idp.auth0.clientId', () => HttpResponse.json(noClientId)],
  ['network error', () => HttpResponse.error()],
];

function makeRoot(): HTMLElement {
  const el = document.createElement('div');
  document.body.append(el);
  return el;
}

describe('start', () => {
  it('renders App when the config is valid', async () => {
    const root = makeRoot();
    await start(root);
    expect(
      await within(root).findByRole(
        'heading',
        { level: 1, name: welcomeMessage },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument();
  });

  it.each(badConfigs)('renders the error screen for %s', async (_name, respond) => {
    server.use(http.get('*/config.json', respond));
    const root = makeRoot();
    await start(root);
    expect(await within(root).findByRole('alert')).toBeInTheDocument();
    expect(within(root).getByRole('heading', { name: 'Configuration error' })).toBeInTheDocument();
    expect(within(root).queryByRole('main')).not.toBeInTheDocument();
    expect(within(root).queryByText('Hello Software Testing')).not.toBeInTheDocument();
  });
});
