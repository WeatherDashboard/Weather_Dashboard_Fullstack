import { useEffect } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import HomeIcon from '@mui/icons-material/Home'
import StarIcon from '@mui/icons-material/Star'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import SearchForm from '../components/SearchForm'
import SearchResults from '../components/SearchResults'
import EmptyState from '../components/EmptyState'
import { useFetch } from '../hooks/useFetch'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'
import { searchPath } from '../api/weather'
import { locationsPath } from '../api/locations'
import { createWeatherPath } from '../utils/location'

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { defaultLocation } = usePreferences()

  const query = (searchParams.get('q') ?? '').trim()
  const path = query.length >= 2 ? searchPath(query) : null
  const { response, loading, error, retry } = useFetch(path)
  const locations = response?.data ?? []

  const favourites = useFetch(path ? null : locationsPath({ sort: 'name', pageSize: 6 }))
  const quickLinks = favourites.response?.data ?? []

  useDocumentTitle(path ? `Results for ${query}` : 'Search')

  useEffect(() => {
    const results = response?.data ?? []

    if (results.length === 1) {
      navigate(createWeatherPath(results[0]), { replace: true })
    }
  }, [response, navigate])

  const handleSearch = (value) => {
    setSearchParams({ q: value })
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ mb: 1 }}>
          Search the weather
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Find a city or place, then check current conditions and the next 7 days.
        </Typography>
      </Box>

      <SearchForm key={query} initialQuery={query} onSearch={handleSearch} />

      {path ? (
        <SearchResults query={query} loading={loading} error={error} locations={locations} onRetry={retry} />
      ) : (
        <EmptyState
          icon={<TravelExploreIcon />}
          title="No location selected"
          description="Search for a place above, open your home location or pick one of your favourites."
        >
          {defaultLocation && (
            <Button
              component={RouterLink}
              to={createWeatherPath(defaultLocation)}
              variant="contained"
              startIcon={<HomeIcon />}
            >
              Open {defaultLocation.name}
            </Button>
          )}
          {quickLinks.map((favourite) => (
            <Chip
              key={favourite.id}
              component={RouterLink}
              to={createWeatherPath(favourite)}
              clickable
              icon={<StarIcon />}
              label={favourite.name}
              color="secondary"
              variant="outlined"
            />
          ))}
        </EmptyState>
      )}
    </Stack>
  )
}

export default HomePage
