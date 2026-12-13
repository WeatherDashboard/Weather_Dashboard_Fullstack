import { Box, Card, CardContent, Grid, Stack, Typography } from '@mui/material'
import ThermostatIcon from '@mui/icons-material/Thermostat'
import AirIcon from '@mui/icons-material/Air'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import OpacityIcon from '@mui/icons-material/Opacity'
import WeatherIcon from './WeatherIcon'
import MetricTile from './MetricTile'
import { getWeatherInfo } from '../utils/weather'
import {
  formatAmount,
  formatLocalTime,
  formatTemperature,
  formatWindDirection,
  formatWindSpeed,
} from '../utils/format'

function CurrentWeatherCard({ current, units }) {
  const { label } = getWeatherInfo(current.weatherCode)

  return (
    <Card
      component="section"
      aria-labelledby="current-heading"
      sx={{
        backgroundImage: (theme) =>
          `linear-gradient(135deg, ${theme.alpha(theme.palette.primary.main, 0.14)} 0%, transparent 65%)`,
      }}
    >
      <CardContent sx={{ p: { xs: 2, md: 3 } }}>
        <Grid container spacing={3} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Typography id="current-heading" variant="h2">
              Current conditions
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Updated at {formatLocalTime(current.time)} local time
            </Typography>

            <Stack direction="row" spacing={2} sx={{ alignItems: 'center', mt: 2 }}>
              <WeatherIcon
                code={current.weatherCode}
                isDay={current.isDay}
                sx={{ fontSize: 72 }}
              />
              <Box>
                <Typography
                  component="p"
                  sx={{ fontSize: { xs: '3rem', md: '3.75rem' }, fontWeight: 700, lineHeight: 1 }}
                >
                  {formatTemperature(current.temperature, units.temperature)}
                </Typography>
                <Typography variant="h6" component="p">
                  {label}
                </Typography>
              </Box>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <MetricTile
                  icon={<ThermostatIcon />}
                  label="Feels like"
                  value={formatTemperature(current.apparentTemperature, units.temperature)}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <MetricTile
                  icon={<AirIcon />}
                  label="Wind"
                  value={`${formatWindSpeed(current.windSpeed, units.windSpeed)} ${formatWindDirection(current.windDirection)}`}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <MetricTile
                  icon={<WaterDropIcon />}
                  label="Precipitation"
                  value={formatAmount(current.precipitation, units.precipitation)}
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <MetricTile icon={<OpacityIcon />} label="Humidity" value={`${current.humidity}%`} />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  )
}

export default CurrentWeatherCard
