import { Box, Card, Stack, Typography } from '@mui/material'
import WaterDropIcon from '@mui/icons-material/WaterDrop'
import ScrollRow from './ScrollRow'
import WeatherIcon from './WeatherIcon'
import { formatLocalTime, formatTemperature } from '../utils/format'

function HourlyForecast({ day, dayName, units, currentTime }) {
  const currentHour = currentTime.slice(0, 13)
  const hours = (day.hours ?? []).filter((hour) => hour.time.slice(0, 13) >= currentHour)

  return (
    <Box component="section" aria-labelledby="hourly-heading">
      <Typography id="hourly-heading" variant="h2" sx={{ mb: 2 }}>
        Hourly forecast · {dayName}
      </Typography>

      {hours.length === 0 ? (
        <Typography sx={{ color: 'text.secondary' }}>Hourly data is not available for this day.</Typography>
      ) : (
        <Card sx={{ p: 2 }}>
          <ScrollRow key={day.date} component="ul" tabIndex={0} aria-labelledby="hourly-heading">
            {hours.map((hour) => {
              const isNow = hour.time.slice(0, 13) === currentHour

              return (
                <Stack
                  key={hour.time}
                  component="li"
                  spacing={1}
                  sx={{
                    alignItems: 'center',
                    flexShrink: 0,
                    width: 76,
                    py: 1.5,
                    borderRadius: 2,
                    bgcolor: (theme) => theme.alpha(theme.palette.primary.main, isNow ? 0.24 : 0.06),
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: isNow ? 700 : 400 }}>
                    {isNow ? 'Now' : formatLocalTime(hour.time)}
                  </Typography>
                  <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} sx={{ fontSize: 32 }} />
                  <Typography variant="h6" component="p">
                    {hour.temperature === null ? '–' : formatTemperature(hour.temperature, units.temperature)}
                  </Typography>
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                    <WaterDropIcon titleAccess="Chance of rain" color="primary" sx={{ fontSize: 16 }} />
                    <Typography variant="body2">
                      {hour.precipitationProbability === null ? '–' : `${hour.precipitationProbability}%`}
                    </Typography>
                  </Stack>
                </Stack>
              )
            })}
          </ScrollRow>
        </Card>
      )}
    </Box>
  )
}

export default HourlyForecast
