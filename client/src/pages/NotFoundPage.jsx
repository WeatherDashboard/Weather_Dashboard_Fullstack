import { Link as RouterLink } from 'react-router'
import { Button } from '@mui/material'
import ExploreOffIcon from '@mui/icons-material/ExploreOff'
import SearchIcon from '@mui/icons-material/Search'
import StarIcon from '@mui/icons-material/Star'
import EmptyState from '../components/EmptyState'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <EmptyState
      icon={<ExploreOffIcon />}
      title="Page not found"
      titleComponent="h1"
      description="The address you opened does not match any page in Weather Dashboard."
    >
      <Button component={RouterLink} to="/" variant="contained" startIcon={<SearchIcon />}>
        Search for a place
      </Button>
      <Button component={RouterLink} to="/favourites" variant="outlined" startIcon={<StarIcon />}>
        Open favourites
      </Button>
    </EmptyState>
  )
}

export default NotFoundPage
