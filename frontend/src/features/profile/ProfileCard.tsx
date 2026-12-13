import { useAuth0 } from '@auth0/auth0-react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useId, type ReactNode } from 'react';

import { toProfile } from './toProfile';
import { useSessionExpiry } from './useSessionExpiry';

const NOT_PROVIDED = 'Not provided';

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date);

/**
 * A label and its value. The group around the value takes the label as its name, for screen
 * readers and tests: a `dd` itself gets no accessible name in browsers.
 */
function Row({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div>
      <Typography id={id} component="dt" variant="subtitle2">
        {label}
      </Typography>
      <Typography component="dd" variant="body1" sx={{ m: 0 }}>
        <div role="group" aria-labelledby={id}>
          {children}
        </div>
      </Typography>
    </div>
  );
}

/** Who is signed in, from the ID token. No backend call, and never the token itself. */
export function ProfileCard() {
  const { user } = useAuth0();
  const expiry = useSessionExpiry();
  const { name, nickname, email, emailVerified, userId, pictureUrl, initials } = toProfile(user);

  return (
    <Card sx={{ width: '100%', maxWidth: 560 }}>
      <CardContent sx={{ overflowWrap: 'anywhere' }}>
        <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
          {/* MUI shows the initials, else a person icon, when there is no picture or it fails. */}
          <Avatar
            role="img"
            aria-label="Profile picture"
            src={pictureUrl}
            alt=""
            sx={{ width: 64, height: 64 }}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography component="h2" variant="h5">
              {name ?? NOT_PROVIDED}
            </Typography>
          </Box>
        </Stack>
        <Stack component="dl" spacing={2} sx={{ m: 0 }}>
          <Row label="Email">
            {email ?? NOT_PROVIDED}
            {emailVerified !== undefined && (
              <Chip
                component="span"
                size="small"
                label={emailVerified ? 'Verified' : 'Not verified'}
                color={emailVerified ? 'primary' : 'default'}
                sx={{ ml: 1 }}
              />
            )}
          </Row>
          <Row label="Nickname">{nickname ?? NOT_PROVIDED}</Row>
          <Row label="User ID">{userId ?? NOT_PROVIDED}</Row>
          <Row label="Session expires">
            {expiry === null ? '…' : expiry ? formatDate(expiry) : NOT_PROVIDED}
          </Row>
        </Stack>
      </CardContent>
    </Card>
  );
}
