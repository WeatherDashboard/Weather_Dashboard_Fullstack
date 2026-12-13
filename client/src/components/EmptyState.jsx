import { Box, Stack, Typography } from '@mui/material'

function EmptyState({ icon, title, description, titleComponent = 'h2', children }) {
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', textAlign: 'center', py: { xs: 4, md: 6 }, px: 2 }}>
      <Box
        aria-hidden="true"
        sx={{
          color: 'primary.main',
          lineHeight: 0,
          p: 2,
          borderRadius: '50%',
          bgcolor: (theme) => theme.alpha(theme.palette.primary.main, 0.12),
          '& svg': { fontSize: 48 },
        }}
      >
        {icon}
      </Box>

      <Typography variant="h2" component={titleComponent}>
        {title}
      </Typography>

      {description && (
        <Typography sx={{ color: 'text.secondary', maxWidth: 480 }}>{description}</Typography>
      )}

      {children && (
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.5}
          useFlexGap
          sx={{ flexWrap: 'wrap', justifyContent: 'center' }}
        >
          {children}
        </Stack>
      )}
    </Stack>
  )
}

export default EmptyState
