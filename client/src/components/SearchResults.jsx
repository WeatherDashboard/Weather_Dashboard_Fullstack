import { Box, Typography } from '@mui/material'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import ListSkeleton from './ListSkeleton'
import ErrorState from './ErrorState'
import EmptyState from './EmptyState'
import LocationList from './LocationList'

function SearchResults({ query, loading, error, locations, onRetry }) {
  if (loading) {
    return <ListSkeleton />
  }

  if (error) {
    return (
      <ErrorState
        title="Search is not available right now"
        message="We could not reach the location service. Check your connection and try again."
        onRetry={onRetry}
      />
    )
  }

  if (locations.length === 0) {
    return (
      <EmptyState
        icon={<SearchOffIcon />}
        title={`No places found for "${query}"`}
        description="Check the spelling or try a larger city nearby."
      />
    )
  }

  return (
    <Box component="section" aria-labelledby="results-heading">
      <Typography id="results-heading" variant="h2" sx={{ mb: 0.5 }}>
        Choose a location
      </Typography>
      <Typography role="status" sx={{ color: 'text.secondary', mb: 2 }}>
        {locations.length} {locations.length === 1 ? 'place matches' : 'places match'} "{query}".
        Check the region and country to pick the right one.
      </Typography>
      <LocationList locations={locations} />
    </Box>
  )
}

export default SearchResults
