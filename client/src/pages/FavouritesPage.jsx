import { useState } from 'react'
import { Link as RouterLink, useSearchParams } from 'react-router'
import { Box, Button, Pagination, Stack, Typography } from '@mui/material'
import SearchOffIcon from '@mui/icons-material/SearchOff'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import ConfirmDialog from '../components/ConfirmDialog'
import EditLocationDialog from '../components/EditLocationDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import FavouritesFilters from '../components/FavouritesFilters'
import ListSkeleton from '../components/ListSkeleton'
import SavedLocationList from '../components/SavedLocationList'
import StatusSnackbar from '../components/StatusSnackbar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFetch } from '../hooks/useFetch'
import { usePreferences } from '../hooks/usePreferences'
import { deleteLocation, locationsPath } from '../api/locations'
import { GROUPS_PATH } from '../api/groups'

const PAGE_SIZE = 5
const DEFAULT_FILTERS = { search: '', group: 'all', sort: 'name-asc', page: '1' }

function FavouritesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { defaultLocation, savePreferences, refreshPreferences } = usePreferences()
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)

  const search = searchParams.get('search') ?? DEFAULT_FILTERS.search
  const group = searchParams.get('group') ?? DEFAULT_FILTERS.group
  const sort = searchParams.get('sort') ?? DEFAULT_FILTERS.sort
  const page = Math.max(Number(searchParams.get('page')) || 1, 1)
  const [sortField, sortOrder] = sort.split('-')
  const hasFilters = search !== '' || group !== 'all'

  const { response, loading, error, retry, reload } = useFetch(
    locationsPath({
      search,
      groupId: group === 'all' ? undefined : group,
      sort: sortField,
      order: sortOrder,
      page,
      pageSize: PAGE_SIZE,
    }),
  )
  const groupsRequest = useFetch(GROUPS_PATH)

  const locations = response?.data ?? []
  const total = response?.total ?? 0
  const pageCount = Math.ceil(total / PAGE_SIZE)
  const groups = groupsRequest.response?.data ?? []

  useDocumentTitle('Favourites')

  const updateFilters = (changes) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous)

      for (const [key, value] of Object.entries(changes)) {
        if (value && value !== DEFAULT_FILTERS[key]) {
          next.set(key, value)
        } else {
          next.delete(key)
        }
      }

      if (!('page' in changes)) {
        next.delete('page')
      }

      return next
    })
  }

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
      groupsRequest.reload()
    } catch (err) {
      setMessage({ severity: 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const handleSaved = (location) => {
    setEditing(null)
    setMessage({ severity: 'success', text: `${location.name} was updated` })
    reload()
    groupsRequest.reload()
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h1" sx={{ mb: 1 }}>
          Favourite locations
        </Typography>
        {!error && (
          <Typography role="status" sx={{ color: 'text.secondary' }}>
            {loading ? 'Loading favourites…' : `${total} ${total === 1 ? 'location' : 'locations'}${hasFilters ? ' match your filters' : ' saved'}`}
          </Typography>
        )}
      </Box>

      <FavouritesFilters key={search} search={search} group={group} sort={sort} groups={groups} onChange={updateFilters} />

      {loading && <ListSkeleton rows={PAGE_SIZE} />}

      {error && <ErrorState title="We could not load your favourites" message={error.message} onRetry={retry} />}

      {response && total === 0 && !hasFilters && (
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

      {response && total === 0 && hasFilters && (
        <EmptyState
          icon={<SearchOffIcon />}
          title="No favourites match these filters"
          description="Try another search or show all groups."
        >
          <Button variant="outlined" onClick={() => setSearchParams({})}>
            Clear filters
          </Button>
        </EmptyState>
      )}

      {locations.length > 0 && (
        <SavedLocationList
          locations={locations}
          homeLocationId={defaultLocation?.id}
          onSetHome={handleSetHome}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      {pageCount > 1 && (
        <Pagination
          count={pageCount}
          page={Math.min(page, pageCount)}
          onChange={(event, value) => updateFilters({ page: String(value) })}
          color="primary"
          sx={{ alignSelf: 'center' }}
        />
      )}

      {editing && (
        <EditLocationDialog location={editing} groups={groups} onClose={() => setEditing(null)} onSaved={handleSaved} />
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
