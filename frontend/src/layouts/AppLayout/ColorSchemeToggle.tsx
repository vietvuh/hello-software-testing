import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import IconButton from '@mui/material/IconButton';
import { useColorScheme } from '@mui/material/styles';

export function ColorSchemeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  if (!mode) {
    return null;
  }
  const scheme = mode === 'system' ? systemMode : mode;
  const isDark = scheme === 'dark';
  return (
    <IconButton
      color="inherit"
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={() => {
        setMode(isDark ? 'light' : 'dark');
      }}
    >
      {isDark ? <LightModeIcon /> : <DarkModeIcon />}
    </IconButton>
  );
}
