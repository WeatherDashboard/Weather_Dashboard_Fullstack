import { Card, CardContent, Stack, Typography } from '@mui/material'
import WeatherIcon from './WeatherIcon'
import { getWeatherInfo } from '../utils/weather'
import {
  formatAmount,
  formatDay,
  formatProbability,
  formatTemperature,
  formatWindSpeed,
} from '../utils/format'

function DailyForecastCard({ day, index, units }) {
  const { label } = getWeatherInfo(day.weatherCode)

  return (
    <Card variant="outlined" sx={{ height: '100%', borderColor: index === 0 ? 'primary.main' : 'divider' }}>
      <CardContent>
        <Stack spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Typography variant="h3">{formatDay(day.date, index)}</Typography>
          <WeatherIcon code={day.weatherCode} sx={{ fontSize: 40 }} />
          <Typography variant="body2" sx={{ minHeight: 40 }}>
            {label}
          </Typography>
          <Typography sx={{ fontWeight: 700 }}>
            High {formatTemperature(day.temperatureMax, units.temperature)}
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            Low {formatTemperature(day.temperatureMin, units.temperature)}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Rain {formatAmount(day.precipitationSum, units.precipitation)}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {formatProbability(day.precipitationProbability)}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Wind {formatWindSpeed(day.windSpeedMax, units.windSpeed)}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default DailyForecastCard
