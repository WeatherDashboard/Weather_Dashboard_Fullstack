import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import { Box, Button, Stack, Typography } from '@mui/material'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import ListSkeleton from '../components/ListSkeleton'
import SavedLocationList from '../components/SavedLocationList'
import StatusSnackbar from '../components/StatusSnackbar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFetch } from '../hooks/useFetch'
import { usePreferences } from '../hooks/usePreferences'
import { deleteLocation, locationsPath } from '../api/locations'

function FavouritesPage() {
  const { defaultLocation, savePreferences, refreshPreferences } = usePreferences()
  const { response, loading, error, retry, reload } = useFetch(locationsPath({ sort: 'name', pageSize: 100 }))
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const locations = response?.data ?? []
  const total = response?.total ?? 0

  useDocumentTitle('Favourites')

  const handleSetHome = async (location) => {
    const isHome = location.id === defaultLocation?.id

    try {
      await savePreferences({ defaultLocationId: isHome ? null : location.id })
      setMessage({
        severity: 'success',
        text: isHome ? 'Home location cleared' : `${location.name} is now your home location`,
      })
    } catch (err) {
      setMessage({ severity: 'error', text: err.message })
    }
  }

  const handleDelete = async () => {
    setBusy(true)

    try {
      await deleteLocation(deleting.id)
      setMessage({ severity: 'success', text: `${deleting.name} was removed from favourites` })
      setDeleting(null)
      refreshPreferences()
      reload()
    } catch (err) {
      setMessage({ severity: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ mb: 1 }}>
          Favourite locations
        </Typography>
        <Typography role="status" sx={{ color: 'text.secondary' }}>
          {loading ? 'Loading favourites…' : `${total} ${total === 1 ? 'location' : 'locations'} saved`}
        </Typography>
      </Box>

      {loading && <ListSkeleton />}

      {error && <ErrorState title="We could not load your favourites" message={error.message} onRetry={retry} />}

      {response && total === 0 && (
        <EmptyState
          icon={<StarBorderIcon />}
          title="No favourites yet"
          description="Open the forecast for a place and select Add to favourites to find it here next time."
        >
          <Button component={RouterLink} to="/" variant="contained">
            Search for a place
          </Button>
        </EmptyState>
      )}

      {locations.length > 0 && (
        <SavedLocationList
          locations={locations}
          homeLocationId={defaultLocation?.id}
          onSetHome={handleSetHome}
          onDelete={setDeleting}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Remove this favourite?"
        description={deleting ? `${deleting.name} will be removed from your favourites.` : ''}
        confirmLabel="Remove"
        busy={busy}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />

      <StatusSnackbar message={message} onClose={() => setMessage(null)} />
    </Stack>
  )
}

export default FavouritesPage
