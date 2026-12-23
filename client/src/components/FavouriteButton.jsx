import { useState } from 'react'
import { Button } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import StatusSnackbar from './StatusSnackbar'
import { useFetch } from '../hooks/useFetch'
import { usePreferences } from '../hooks/usePreferences'
import { createLocation, deleteLocation, locationsPath } from '../api/locations'

function FavouriteButton({ location }) {
  const { response, loading, reload } = useFetch(
    locationsPath({ latitude: location.latitude, longitude: location.longitude }),
  )
  const { refreshPreferences } = usePreferences()
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  const savedLocation = response?.data[0] ?? null

  const handleClick = async () => {
    setSaving(true)

    try {
      if (savedLocation) {
        await deleteLocation(savedLocation.id)
        refreshPreferences()
        setMessage({ severity: 'success', text: `${location.name} was removed from favourites` })
      } else {
        await createLocation(location)
        setMessage({ severity: 'success', text: `${location.name} was added to favourites` })
      }
    } catch (error) {
      const text = error.status === 409 ? 'This place is already in your favourites' : error.message
      setMessage({ severity: error.status === 409 ? 'info' : 'error', text })
    } finally {
      setSaving(false)
      reload()
    }
  }

  return (
    <>
      <Button
        variant={savedLocation ? 'contained' : 'outlined'}
        color="secondary"
        startIcon={savedLocation ? <StarIcon /> : <StarBorderIcon />}
        onClick={handleClick}
        disabled={loading || saving}
        sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, flexShrink: 0 }}
      >
        {savedLocation ? 'Remove from favourites' : 'Add to favourites'}
      </Button>
      <StatusSnackbar message={message} onClose={() => setMessage(null)} />
    </>
  )
}

export default FavouriteButton
