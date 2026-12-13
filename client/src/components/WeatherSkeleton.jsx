import { Grid, Skeleton, Stack } from '@mui/material'

function WeatherSkeleton() {
  return (
    <Stack spacing={3} role="status" aria-label="Loading weather">
      <Skeleton variant="rounded" height={240} />
      <Skeleton variant="text" width={180} height={36} />
      <Grid container spacing={2}>
        {Array.from({ length: 7 }, (_, index) => (
          <Grid key={index} size={{ xs: 6, sm: 4, md: 3, lg: 'grow' }}>
            <Skeleton variant="rounded" height={200} />
          </Grid>
        ))}
      </Grid>
    </Stack>
  )
}

export default WeatherSkeleton
