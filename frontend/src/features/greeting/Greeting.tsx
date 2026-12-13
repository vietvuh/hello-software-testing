import { useAuth0 } from '@auth0/auth0-react';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { isSessionOver } from './sessionOver';
import { useGreeting } from './useGreeting';

import { LoadingState } from '@/components/LoadingState';

/** The greeting as the page heading. A session that is over signs the user out (DEC-35). */
export function Greeting() {
  const { data, error, isPending } = useGreeting();
  const { logout } = useAuth0();
  const queryClient = useQueryClient();
  const sessionOver = isSessionOver(error);

  useEffect(() => {
    if (!sessionOver) return;
    // openUrl: false signs out in this app only, so the user is not sent to Auth0.
    void logout({ openUrl: false }).then(() => {
      queryClient.removeQueries({ queryKey: ['greeting'] });
    });
  }, [sessionOver, logout, queryClient]);

  // While signing out, keep the loading state: the visitor view follows.
  if (isPending || sessionOver) return <LoadingState />;
  if (error) {
    // A fixed sentence: no status, error code or response text reaches the page (DEC-36).
    return (
      <Alert severity="error">
        Your greeting is not available right now. Please try again later.
      </Alert>
    );
  }
  return (
    <Typography variant="h1" component="h1">
      {data}
    </Typography>
  );
}
