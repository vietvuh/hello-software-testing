/* eslint-disable react-refresh/only-export-components -- test helper exporting values and their provider together */
import { Auth0Context, initialContext, type Auth0ContextInterface, User } from '@auth0/auth0-react';
import type { ReactNode } from 'react';

// Fills the SDK's own context, so useAuth0() works with no identity provider and no network.
export type AuthStubValue = Partial<Auth0ContextInterface>;

export const signedOut: AuthStubValue = { isAuthenticated: false, isLoading: false };

export const signedIn: AuthStubValue = {
  isAuthenticated: true,
  isLoading: false,
  user: Object.assign(new User(), { sub: 'test|user' }),
  getAccessTokenSilently: (() =>
    Promise.resolve('test-access-token')) as Auth0ContextInterface['getAccessTokenSilently'],
  getIdTokenClaims: () => Promise.resolve(undefined),
};

export function AuthStubProvider({
  value = signedOut,
  children,
}: {
  value?: AuthStubValue;
  children: ReactNode;
}) {
  return (
    <Auth0Context.Provider value={{ ...initialContext, ...signedOut, ...value }}>
      {children}
    </Auth0Context.Provider>
  );
}
