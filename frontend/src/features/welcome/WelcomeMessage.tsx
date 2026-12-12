import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import { useWelcomeMessage } from './useWelcomeMessage';

import { LoadingState } from '@/components/LoadingState';

/** The welcome message as the page heading, with its loading and error states (DEC-28). */
export function WelcomeMessage() {
  const { data, isPending, isError } = useWelcomeMessage();

  if (isPending) return <LoadingState />;
  if (isError) {
    // A fixed sentence: no status, error code or response text reaches the visitor.
    return (
      <Alert severity="error">
        The welcome message is not available right now. Please try again later.
      </Alert>
    );
  }
  return (
    <Typography variant="h1" component="h1">
      {data}
    </Typography>
  );
}
