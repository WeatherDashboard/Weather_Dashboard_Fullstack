import { Link as RouterLink } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import LocationList from '../components/LocationList'
import EmptyState from '../components/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'

function FavouritesPage() {
  const { favourites, removeFavourite } = usePreferences()

  useDocumentTitle('Favourites')

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ mb: 1 }}>
          Favourite locations
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          {favourites.length === 1 ? '1 saved location' : `${favourites.length} saved locations`}
        </Typography>
      </Box>

      {favourites.length === 0 ? (
        <EmptyState
          icon={<StarBorderIcon />}
          title="No favourites yet"
          description="Open the forecast for a place and select Add to favourites to find it here next time."
        >
          <Button component={RouterLink} to="/" variant="contained">
            Search for a place
          </Button>
        </EmptyState>
      ) : (
        <LocationList locations={favourites} onRemove={removeFavourite} />
      )}
    </Stack>
  )
}

export default FavouritesPage
