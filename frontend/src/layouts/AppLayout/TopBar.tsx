import { useAuth0 } from '@auth0/auth0-react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

import { ColorSchemeToggle } from './ColorSchemeToggle';

import { useConfig } from '@/config/useConfig';

export function TopBar({ busy = false }: { busy?: boolean }) {
  const { isAuthenticated, isLoading, logout } = useAuth0();
  const { redirectUri } = useConfig().idp.auth0;

  return (
    <AppBar position="static" color="default" elevation={0}>
      <Toolbar>
        <Typography variant="h6" component="div">
          Hello Software Testing
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <ColorSchemeToggle />
        {/* Neither button until the SDK knows who this is, so the label never flips. */}
        {!isLoading &&
          !busy &&
          (isAuthenticated ? (
            <>
              <Button component={RouterLink} to="/profile">
                Profile
              </Button>
              <Button onClick={() => void logout({ logoutParams: { returnTo: redirectUri } })}>
                Logout
              </Button>
            </>
          ) : (
            <Button component={RouterLink} to="/login">
              Login
            </Button>
          ))}
      </Toolbar>
    </AppBar>
  );
}
