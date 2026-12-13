import { returnPathFrom } from './returnPath';

describe('returnPathFrom', () => {
  it.each([{ from: '/profile' }, { from: '/profile', silent: true }])('accepts %j', (value) => {
    expect(returnPathFrom(value)).toBe('/profile');
  });

  it.each([
    undefined,
    null,
    '/profile',
    {},
    { from: '/' },
    { from: '/login' },
    { from: '//evil.example' },
    { from: 'https://evil.example/profile' },
    { from: ['/profile'] },
  ])('rejects %j', (value) => {
    expect(returnPathFrom(value)).toBeUndefined();
  });
});
