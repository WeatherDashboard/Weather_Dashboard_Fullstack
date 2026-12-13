import { Box, Paper, Stack, Typography } from '@mui/material'

function MetricTile({ icon, label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={{ xs: 1, sm: 1.5 }}
        sx={{ alignItems: { xs: 'flex-start', sm: 'center' } }}
      >
        <Box
          aria-hidden="true"
          sx={{
            display: 'flex',
            p: 1,
            borderRadius: 2,
            color: 'primary.main',
            bgcolor: (theme) => theme.alpha(theme.palette.primary.main, 0.12),
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {label}
          </Typography>
          <Typography variant="h6" component="p">
            {value}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  )
}

export default MetricTile
