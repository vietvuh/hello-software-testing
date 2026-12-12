/* eslint-disable react-refresh/only-export-components -- test helper exporting a context, its provider and hook together */
import { createContext, useContext, type ReactNode } from 'react';

// Stands in for @auth0/auth0-react until FT-8. No identity provider call, no network.
export interface AuthStubValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: Record<string, unknown> | undefined;
}

export const signedOut: AuthStubValue = {
  isAuthenticated: false,
  isLoading: false,
  user: undefined,
};

const AuthStubContext = createContext<AuthStubValue>(signedOut);

export function AuthStubProvider({
  value = signedOut,
  children,
}: {
  value?: AuthStubValue;
  children: ReactNode;
}) {
  return <AuthStubContext.Provider value={value}>{children}</AuthStubContext.Provider>;
}

export function useAuthStub(): AuthStubValue {
  return useContext(AuthStubContext);
}
