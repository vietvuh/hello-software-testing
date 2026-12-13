import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ProfileCard } from '@/features/profile';

export function ProfilePage() {
  return (
    <Stack spacing={3} sx={{ alignItems: 'flex-start' }}>
      <Typography variant="h1" component="h1">
        Profile
      </Typography>
      <ProfileCard />
    </Stack>
  );
}
