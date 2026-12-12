import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';

import { installMatchMedia, resetMatchMedia } from './matchMedia';
import { server } from './mocks/server';

beforeAll(() => {
  server.listen({ onUnhandledFrame: 'error' });
});

beforeEach(() => {
  installMatchMedia();
});

afterEach(() => {
  cleanup();
  window.location.hash = '';
  resetMatchMedia();
  server.resetHandlers();
});

afterAll(() => {
  server.close();
});
