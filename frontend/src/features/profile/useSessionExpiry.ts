import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useState } from 'react';

/**
 * When the ID token expires (DEC-39): `null` while it is read, `undefined` if there is no
 * answer. Only the date leaves this hook: the claims object also holds the raw token.
 */
export function useSessionExpiry(): Date | null | undefined {
  const { getIdTokenClaims } = useAuth0();
  // `null` until the answer is there.
  const [expiry, setExpiry] = useState<Date | null | undefined>(null);

  useEffect(() => {
    let current = true;
    getIdTokenClaims().then(
      (claims) => {
        if (current) setExpiry(claims?.exp ? new Date(claims.exp * 1000) : undefined);
      },
      () => {
        if (current) setExpiry(undefined);
      },
    );
    return () => {
      current = false;
    };
  }, [getIdTokenClaims]);

  return expiry;
}
