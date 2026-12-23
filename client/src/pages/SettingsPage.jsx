import { useState } from 'react'
import {
  Card,
  CardContent,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useColorScheme } from '@mui/material/styles'
import ErrorState from '../components/ErrorState'
import StatusSnackbar from '../components/StatusSnackbar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'

function SettingsPage() {
  const { unit, preferencesLoading, preferencesError, retryPreferences, savePreferences } = usePreferences()
  const { mode, setMode } = useColorScheme()
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useDocumentTitle('Settings')

  const handleUnitChange = async (event) => {
    setSaving(true)

    try {
      await savePreferences({ unit: event.target.value })
      setMessage({ severity: 'success', text: 'Temperature unit saved' })
    } catch (error) {
      setMessage({ severity: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={3} sx={{ maxWidth: 560 }}>
      <Typography variant="h1">Settings</Typography>

      <Card variant="outlined">
        <CardContent>
          {preferencesLoading && (
            <Skeleton variant="rounded" height={96} role="status" aria-label="Loading your preferences" />
          )}

          {preferencesError && (
            <ErrorState
              title="We could not load your preferences"
              message={preferencesError.message}
              onRetry={retryPreferences}
            />
          )}

          {!preferencesLoading && !preferencesError && (
            <FormControl disabled={saving}>
              <FormLabel id="unit-label">Temperature unit</FormLabel>
              <RadioGroup aria-labelledby="unit-label" value={unit} onChange={handleUnitChange}>
                <FormControlLabel value="celsius" control={<Radio />} label="Celsius (°C)" />
                <FormControlLabel value="fahrenheit" control={<Radio />} label="Fahrenheit (°F)" />
              </RadioGroup>
            </FormControl>
          )}
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          {mode ? (
            <FormControl>
              <FormLabel id="theme-label">Theme</FormLabel>
              <RadioGroup aria-labelledby="theme-label" value={mode} onChange={(event) => setMode(event.target.value)}>
                <FormControlLabel value="system" control={<Radio />} label="Follow system" />
                <FormControlLabel value="light" control={<Radio />} label="Light" />
                <FormControlLabel value="dark" control={<Radio />} label="Dark" />
              </RadioGroup>
            </FormControl>
          ) : (
            <Skeleton variant="rounded" height={120} role="status" aria-label="Loading theme options" />
          )}
        </CardContent>
      </Card>

      <StatusSnackbar message={message} onClose={() => setMessage(null)} />
    </Stack>
  )
}

export default SettingsPage
