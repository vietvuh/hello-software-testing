import { useAuth0 } from '@auth0/auth0-react';

import { LoadingState } from '@/components/LoadingState';
import { Greeting } from '@/features/greeting';
import { WelcomeMessage } from '@/features/welcome';

export function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth0();
  // Wait for the silent login, so that the page does not change under the visitor.
  if (isLoading) return <LoadingState />;
  return isAuthenticated ? <Greeting /> : <WelcomeMessage />;
}
