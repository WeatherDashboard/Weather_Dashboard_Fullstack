import { NavLink, Outlet, Link as RouterLink } from 'react-router'
import { AppBar, Box, Button, Container, Link, Toolbar, Typography } from '@mui/material'
import WbSunnyIcon from '@mui/icons-material/WbSunny'
import SearchIcon from '@mui/icons-material/Search'
import StarIcon from '@mui/icons-material/Star'
import FolderIcon from '@mui/icons-material/Folder'
import SettingsIcon from '@mui/icons-material/Settings'

const navItems = [
  { to: '/', label: 'Search', icon: <SearchIcon /> },
  { to: '/favourites', label: 'Favourites', icon: <StarIcon /> },
  { to: '/groups', label: 'Groups', icon: <FolderIcon /> },
  { to: '/settings', label: 'Settings', icon: <SettingsIcon /> },
]

function AppLayout() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Link
        href="#main-content"
        sx={{
          position: 'absolute',
          left: 16,
          top: -64,
          zIndex: (theme) => theme.zIndex.appBar + 1,
          px: 2,
          py: 1,
          borderRadius: 1,
          bgcolor: 'background.paper',
          '&:focus': { top: 16 },
        }}
      >
        Skip to main content
      </Link>

      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <WbSunnyIcon aria-hidden="true" sx={{ display: { xs: 'none', sm: 'block' } }} />
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{
              flexGrow: 1,
              color: 'inherit',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: { xs: '1.125rem', sm: '1.25rem' },
            }}
          >
            Weather Dashboard
          </Typography>

          <Box component="nav" aria-label="Main navigation" sx={{ display: 'flex', gap: 0.5 }}>
            {navItems.map((item) => (
              <Button
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.to === '/'}
                color="inherit"
                startIcon={item.icon}
                aria-label={item.label}
                sx={{
                  minWidth: 0,
                  '& .MuiButton-startIcon': { mr: { xs: 0, sm: 1 } },
                  '&.active': { bgcolor: 'rgba(255, 255, 255, 0.18)' },
                }}
              >
                <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                  {item.label}
                </Box>
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      <Container
        component="main"
        id="main-content"
        tabIndex={-1}
        maxWidth="lg"
        sx={{ flexGrow: 1, py: { xs: 3, md: 4 }, '&:focus': { outline: 'none' } }}
      >
        <Outlet />
      </Container>

      <Box
        component="footer"
        sx={{ py: 3, textAlign: 'center', color: 'text.secondary', borderTop: 1, borderColor: 'divider' }}
      >
        <Typography variant="body2">
          Weather data by{' '}
          <Link href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo.com
          </Link>
        </Typography>
      </Box>
    </Box>
  )
}

export default AppLayout
