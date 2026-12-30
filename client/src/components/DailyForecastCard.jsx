import { Card, CardActionArea, Stack, Typography } from '@mui/material'
import AirIcon from '@mui/icons-material/Air'
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward'
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward'
import UmbrellaIcon from '@mui/icons-material/Umbrella'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import WeatherIcon from './WeatherIcon'
import { getWeatherInfo } from '../utils/weather'
import {
  formatAmount,
  formatDay,
  formatProbability,
  formatTemperature,
  formatWindSpeed,
} from '../utils/format'

function DailyForecastCard({ day, index, units, selected, onSelect }) {
  const { label } = getWeatherInfo(day.weatherCode)

  const details = [
    { name: 'Chance of rain', Icon: UmbrellaIcon, value: formatProbability(day.precipitationProbability) },
    { name: 'Rain', Icon: WaterDropIcon, value: formatAmount(day.precipitationSum, units.precipitation) },
    { name: 'Wind', Icon: AirIcon, value: formatWindSpeed(day.windSpeedMax, units.windSpeed) },
  ]

  return (
    <Card
      sx={{
        flex: '1 0 148px',
        borderColor: selected ? 'primary.main' : 'divider',
        bgcolor: (theme) => (selected ? theme.alpha(theme.palette.primary.main, 0.16) : 'background.paper'),
      }}
    >
      <CardActionArea onClick={onSelect} aria-pressed={selected} sx={{ height: '100%', p: 2 }}>
        <Stack component="span" spacing={1} sx={{ alignItems: 'center', textAlign: 'center' }}>
          <Typography component="span" variant="h3">
            {formatDay(day.date, index)}
          </Typography>
          <WeatherIcon code={day.weatherCode} sx={{ fontSize: 48 }} />
          <Typography component="span" variant="body2" sx={{ minHeight: 40 }}>
            {label}
          </Typography>
          <Stack component="span" direction="row" spacing={0.25} sx={{ alignItems: 'center' }}>
            <ArrowUpwardIcon titleAccess="High" color="error" sx={{ fontSize: 16 }} />
            <Typography component="span" variant="h6" sx={{ fontWeight: 700 }}>
              {formatTemperature(day.temperatureMax, units.temperature)}
            </Typography>
            <ArrowDownwardIcon titleAccess="Low" color="primary" sx={{ fontSize: 16 }} />
            <Typography component="span" sx={{ color: 'text.secondary' }}>
              {formatTemperature(day.temperatureMin, units.temperature)}
            </Typography>
          </Stack>
          <Stack component="span" spacing={0.5} sx={{ alignItems: 'flex-start' }}>
            {details.map(({ name, Icon, value }) => (
              <Stack key={name} component="span" direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <Icon titleAccess={name} color="primary" sx={{ fontSize: 18 }} />
                <Typography component="span" variant="body2">
                  {value}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </CardActionArea>
    </Card>
  )
}

export default DailyForecastCard
