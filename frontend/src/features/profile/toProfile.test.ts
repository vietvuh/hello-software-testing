import { User } from '@auth0/auth0-react';

import { toProfile } from './toProfile';

const user = (claims: Record<string, unknown>) => Object.assign(new User(), claims);

describe('toProfile', () => {
  it('reads every claim', () => {
    expect(
      toProfile(
        user({
          sub: 'test|user',
          name: 'Test Student',
          nickname: 'test.student',
          email: 'test.student@example.com',
          email_verified: true,
          picture: 'https://images.example.com/test.png',
        }),
      ),
    ).toEqual({
      userId: 'test|user',
      name: 'Test Student',
      nickname: 'test.student',
      email: 'test.student@example.com',
      emailVerified: true,
      pictureUrl: 'https://images.example.com/test.png',
      initials: 'TS',
    });
  });

  it.each([undefined, '', '  ', 42, {}, null])('treats the claim %j as missing', (claim) => {
    const profile = toProfile(
      user({ name: claim, nickname: claim, email: claim, sub: claim, picture: claim }),
    );
    expect(Object.values(profile).filter((value) => value !== undefined)).toEqual([]);
  });

  it('copes with no user', () => {
    expect(toProfile(undefined).name).toBeUndefined();
  });

  it.each([
    ['Ada', 'A'],
    ['maria de la cruz', 'MC'],
    ['Nguyễn Thị Ánh', 'NÁ'],
    ['Nguyễn Thị Ánh'.normalize('NFD'), 'NÁ'],
    ['test@example.com', 'T'],
    ['𝒜da Byron', '𝒜B'],
  ])('gives %s the initials %s', (name, initials) => {
    expect(toProfile(user({ name })).initials).toBe(initials);
  });

  it.each([
    'http://example.com/a.png',
    'javascript:alert(1)',
    'data:image/png;base64,AA==',
    'a.png',
  ])('does not use %s as the picture', (picture) => {
    expect(toProfile(user({ picture })).pictureUrl).toBeUndefined();
  });

  it.each<[Record<string, unknown>, boolean | undefined]>([
    [{ email: 'a@example.com', email_verified: false }, false],
    [{ email: 'a@example.com' }, undefined],
    [{ email: 'a@example.com', email_verified: 'true' }, undefined],
    [{ email_verified: true }, undefined],
  ])('reads the verification of %j as %s', (claims, expected) => {
    expect(toProfile(user(claims)).emailVerified).toBe(expected);
  });
});
