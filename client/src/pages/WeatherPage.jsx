import { Link as RouterLink, useParams, useSearchParams } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import LocationOffIcon from '@mui/icons-material/LocationOff'
import CurrentWeatherCard from '../components/CurrentWeatherCard'
import ForecastList from '../components/ForecastList'
import WeatherSkeleton from '../components/WeatherSkeleton'
import ErrorState from '../components/ErrorState'
import EmptyState from '../components/EmptyState'
import FavouriteButton from '../components/FavouriteButton'
import StaleForecastAlert from '../components/StaleForecastAlert'
import { useFetch } from '../hooks/useFetch'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'
import { forecastPath } from '../api/weather'
import { parseLocation } from '../utils/location'
import { formatCoordinates, formatRegion } from '../utils/format'

function WeatherPage() {
  const { latitude, longitude } = useParams()
  const [searchParams] = useSearchParams()
  const { unit, preferencesLoading } = usePreferences()

  const location = parseLocation(latitude, longitude, searchParams)
  const path = location && !preferencesLoading ? forecastPath(location, unit) : null
  const { response, loading, error, retry } = useFetch(path)
  const forecast = response?.data ?? null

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

      {(loading || preferencesLoading) && <WeatherSkeleton />}

      {error && (
        <ErrorState title="We could not load the forecast" message={error.message} onRetry={retry} />
      )}

      {forecast?.isStale && <StaleForecastAlert fetchedAt={forecast.fetchedAt} onRetry={retry} />}

      {forecast && (
        <>
          <CurrentWeatherCard current={forecast.current} units={forecast.units} />
          <ForecastList days={forecast.daily} units={forecast.units} currentTime={forecast.current.time} />
        </>
      )}
    </Stack>
  )
}

export default WeatherPage
