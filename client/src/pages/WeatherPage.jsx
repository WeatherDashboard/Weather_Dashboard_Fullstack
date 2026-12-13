import { Link as RouterLink, useParams, useSearchParams } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import LocationOffIcon from '@mui/icons-material/LocationOff'
import CurrentWeatherCard from '../components/CurrentWeatherCard'
import ForecastList from '../components/ForecastList'
import WeatherSkeleton from '../components/WeatherSkeleton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import FavouriteButton from '../components/FavouriteButton'
import { useFetch } from '../hooks/useFetch'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'
import { buildForecastUrl, toForecast } from '../api/openMeteo'
import { parseLocation } from '../utils/location'
import { formatCoordinates, formatRegion } from '../utils/format'

function WeatherPage() {
  const { latitude, longitude } = useParams()
  const [searchParams] = useSearchParams()
  const { unit } = usePreferences()

  const location = parseLocation(latitude, longitude, searchParams)
  const forecastUrl = location ? buildForecastUrl(location, unit) : null
  const { data, loading, error, retry } = useFetch(forecastUrl)
  const forecast = data ? toForecast(data) : null

  useDocumentTitle(location ? location.name : 'Invalid location')

  if (!location) {
    return (
      <EmptyState
        icon={<LocationOffIcon />}
        title="This location is not valid"
        titleComponent="h1"
        description="The coordinates in the address are missing or out of range. Search for the place again."
      >
        <Button component={RouterLink} to="/" variant="contained">
          Search for a place
        </Button>
      </EmptyState>
    )
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography variant="h1">{location.name}</Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            {formatRegion(location) || formatCoordinates(location)}
          </Typography>
        </Box>
        <FavouriteButton location={location} />
      </Stack>

      {loading && <WeatherSkeleton />}

      {error && (
        <ErrorState
          title="We could not load the forecast"
          message="The weather service did not respond. Check your connection and try again."
          onRetry={retry}
        />
      )}

      {forecast && (
        <>
          <CurrentWeatherCard current={forecast.current} units={forecast.units} />
          <ForecastList days={forecast.daily} units={forecast.units} />
        </>
      )}
    </Stack>
  )
}

export default WeatherPage
