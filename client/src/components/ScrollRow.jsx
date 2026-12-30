import { Stack } from '@mui/material'

function ScrollRow({ children, ...props }) {
  return (
    <Stack
      direction="row"
      sx={{
        gap: 1.5,
        m: 0,
        p: 0,
        pb: 2,
        listStyle: 'none',
        overflowX: 'auto',
        '&::-webkit-scrollbar': { height: 8 },
        '&::-webkit-scrollbar-track': { bgcolor: 'action.hover', borderRadius: 1 },
        '&::-webkit-scrollbar-thumb': { bgcolor: 'primary.main', borderRadius: 1 },
      }}
      {...props}
    >
      {children}
    </Stack>
  )
}

export default ScrollRow
