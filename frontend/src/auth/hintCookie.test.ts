import { hasHintCookie } from './hintCookie';

const names = ['auth0.abc.is.authenticated', '_legacy_auth0.abc.is.authenticated'];

afterEach(() => {
  for (const name of names) document.cookie = `${name}=; max-age=0`;
});

describe('hasHintCookie', () => {
  it('is false without the cookie', () => {
    expect(hasHintCookie('abc')).toBe(false);
  });

  it.each(names)('finds %s', (name) => {
    document.cookie = `${name}=true`;
    expect(hasHintCookie('abc')).toBe(true);
  });

  it('ignores the cookie of another client', () => {
    document.cookie = 'auth0.abc.is.authenticated=true';
    expect(hasHintCookie('other')).toBe(false);
  });
});
