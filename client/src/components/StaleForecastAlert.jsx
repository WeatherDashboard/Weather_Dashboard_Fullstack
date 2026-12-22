import { Alert, AlertTitle, Button } from '@mui/material'
import RefreshIcon from '@mui/icons-material/Refresh'
import { formatClockTime } from '../utils/format'

function StaleForecastAlert({ fetchedAt, onRetry }) {
  return (
    <Alert
      severity="warning"
      variant="outlined"
      action={
        <Button color="inherit" size="small" startIcon={<RefreshIcon />} onClick={onRetry}>
          Try again
        </Button>
      }
    >
      <AlertTitle>Showing saved data from {formatClockTime(fetchedAt)}</AlertTitle>
      The weather service is not responding right now, so this forecast may be out of date.
    </Alert>
  )
}

export default StaleForecastAlert
