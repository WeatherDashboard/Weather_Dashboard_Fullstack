import { useState } from 'react'
import { Box, Typography } from '@mui/material'
import DailyForecastCard from './DailyForecastCard'
import HourlyForecast from './HourlyForecast'
import ScrollRow from './ScrollRow'
import { formatDay } from '../utils/format'

function ForecastList({ days, units, currentTime }) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const selectedDay = days[selectedIndex]

  return (
    <>
      <Box component="section" aria-labelledby="forecast-heading">
        <Typography id="forecast-heading" variant="h2" sx={{ mb: 2 }}>
          {days.length}-day forecast
        </Typography>
        <ScrollRow>
          {days.map((day, index) => (
            <DailyForecastCard
              key={day.date}
              day={day}
              index={index}
              units={units}
              selected={index === selectedIndex}
              onSelect={() => setSelectedIndex(index)}
            />
          ))}
        </ScrollRow>
      </Box>

      <HourlyForecast
        day={selectedDay}
        dayName={formatDay(selectedDay.date, selectedIndex)}
        units={units}
        currentTime={currentTime}
      />
    </>
  )
}

export default ForecastList
