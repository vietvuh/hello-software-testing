import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';

/** Placeholder shown while a lazy page loads. */
export function LoadingState() {
  return (
    <Box
      role="status"
      aria-label="Loading content"
      sx={{ display: 'flex', justifyContent: 'center', p: 4 }}
    >
      <CircularProgress aria-hidden />
    </Box>
  );
}
