import { useAuth0 } from '@auth0/auth0-react';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { Navigate, useLocation } from 'react-router';

import { isLoginFailedState, LOGIN_FAILED_MESSAGE } from '@/auth/loginFailure';
import { returnPathFrom } from '@/auth/returnPath';
import { LoadingState } from '@/components/LoadingState';

export function LoginPage() {
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const location = useLocation();
  const [startFailed, setStartFailed] = useState(false);
  const failed = startFailed || isLoginFailedState(location.state);

  function login() {
    const from = returnPathFrom(location.state);
    loginWithRedirect(from && { appState: { from } }).catch(() => {
      setStartFailed(true);
    });
  }

  // Signed in already (by the silent login): there is nothing to do on this page.
  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  return (
    <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
      <Typography variant="h1" component="h1">
        Login
      </Typography>
      {isLoading && <LoadingState />}
      {!isLoading && (
        <>
          {failed && <Alert severity="error">{LOGIN_FAILED_MESSAGE}</Alert>}
          <Button variant="contained" onClick={login}>
            Login
          </Button>
        </>
      )}
    </Stack>
  );
}
