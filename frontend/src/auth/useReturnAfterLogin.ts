import { use, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { ReturnPathContext } from './returnPath';

/**
 * Goes to the page a finished login should end on. Returns true until the router is there, so
 * the landing page is not shown (and no greeting fetched) on the way.
 */
export function useReturnAfterLogin(): boolean {
  const { returnPath, clear } = use(ReturnPathContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!returnPath) return;
    if (pathname === returnPath) clear();
    else void navigate(returnPath, { replace: true });
  }, [returnPath, pathname, navigate, clear]);

  return returnPath !== undefined;
}
