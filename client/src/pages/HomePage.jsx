import { useEffect } from 'react'
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router'
import { Box, Chip, Stack, Typography } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import TravelExploreIcon from '@mui/icons-material/TravelExplore'
import SearchForm from '../components/SearchForm'
import SearchResults from '../components/SearchResults'
import EmptyState from '../components/EmptyState'
import { useFetch } from '../hooks/useFetch'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'
import { buildSearchUrl, toLocations } from '../api/openMeteo'
import { createWeatherPath } from '../utils/location'

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { favourites } = usePreferences()

  const query = (searchParams.get('q') ?? '').trim()
  const searchUrl = query.length >= 2 ? buildSearchUrl(query) : null
  const { data, loading, error, retry } = useFetch(searchUrl)
  const locations = data ? toLocations(data) : []

  useDocumentTitle(searchUrl ? `Results for ${query}` : 'Search')

  useEffect(() => {
    if (!data) {
      return
    }

    const results = toLocations(data)

    if (results.length === 1) {
      navigate(createWeatherPath(results[0]), { replace: true })
    }
  }, [data, navigate])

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

      {searchUrl ? (
        <SearchResults
          query={query}
          loading={loading}
          error={error}
          locations={locations}
          onRetry={retry}
        />
      ) : (
        <EmptyState
          icon={<TravelExploreIcon />}
          title="No location selected"
          description="Search for a place above to see its current conditions and a 7-day forecast."
        >
          {favourites.map((favourite) => (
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
