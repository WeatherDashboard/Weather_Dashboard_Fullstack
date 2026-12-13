import { Card, Skeleton, Stack } from '@mui/material'

function ListSkeleton({ rows = 4 }) {
  return (
    <Card role="status" aria-label="Loading results" sx={{ p: 2 }}>
      <Stack spacing={2}>
        {Array.from({ length: rows }, (_, index) => (
          <Stack key={index} spacing={0.5}>
            <Skeleton variant="text" width="35%" height={28} />
            <Skeleton variant="text" width="60%" />
          </Stack>
        ))}
      </Stack>
    </Card>
  )
}

export default ListSkeleton
