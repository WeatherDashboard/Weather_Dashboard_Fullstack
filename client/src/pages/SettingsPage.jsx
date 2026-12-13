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
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { usePreferences } from '../hooks/usePreferences'

function SettingsPage() {
  const { unit, setUnit } = usePreferences()
  const { mode, setMode } = useColorScheme()

  useDocumentTitle('Settings')

  return (
    <Stack spacing={3} sx={{ maxWidth: 560 }}>
      <Typography variant="h1">Settings</Typography>

      <Card variant="outlined">
        <CardContent>
          <FormControl>
            <FormLabel id="unit-label">Temperature unit</FormLabel>
            <RadioGroup
              aria-labelledby="unit-label"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
            >
              <FormControlLabel value="celsius" control={<Radio />} label="Celsius (°C)" />
              <FormControlLabel value="fahrenheit" control={<Radio />} label="Fahrenheit (°F)" />
            </RadioGroup>
          </FormControl>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          {mode ? (
            <FormControl>
              <FormLabel id="theme-label">Theme</FormLabel>
              <RadioGroup
                aria-labelledby="theme-label"
                value={mode}
                onChange={(event) => setMode(event.target.value)}
              >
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
    </Stack>
  )
}

export default SettingsPage
