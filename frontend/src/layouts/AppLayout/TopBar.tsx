import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Link as RouterLink } from 'react-router';

import { ColorSchemeToggle } from './ColorSchemeToggle';

export function TopBar() {
  return (
    <AppBar position="static" color="default" elevation={0}>
      <Toolbar>
        <Typography variant="h6" component="div">
          Hello Software Testing
        </Typography>
        <Box sx={{ flexGrow: 1 }} />
        <ColorSchemeToggle />
        <Button component={RouterLink} to="/login">
          Login
        </Button>
      </Toolbar>
    </AppBar>
  );
}
