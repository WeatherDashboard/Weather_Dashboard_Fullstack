import { Box, Grid, Typography } from '@mui/material'
import DailyForecastCard from './DailyForecastCard'

function ForecastList({ days, units }) {
  return (
    <Box component="section" aria-labelledby="forecast-heading">
      <Typography id="forecast-heading" variant="h2" sx={{ mb: 2 }}>
        {days.length}-day forecast
      </Typography>
      <Grid container spacing={2}>
        {days.map((day, index) => (
          <Grid key={day.date} size={{ xs: 6, sm: 4, md: 3, lg: 'grow' }}>
            <DailyForecastCard day={day} index={index} units={units} />
          </Grid>
        ))}
      </Grid>
    </Box>
  )
}

export default ForecastList
