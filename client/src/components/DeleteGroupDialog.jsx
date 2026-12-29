import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
} from '@mui/material'

function DeleteGroupDialog({ group, groups, onConfirm, onClose }) {
  const [moveTo, setMoveTo] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const otherGroups = groups.filter((item) => item.id !== group.id)

  const handleConfirm = async () => {
    setSaving(true)

    try {
      await onConfirm(moveTo === '' ? null : moveTo)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} aria-labelledby="delete-group-title" fullWidth maxWidth="xs">
      <DialogTitle id="delete-group-title">Delete {group.name}?</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}
          <DialogContentText>
            {group.locationCount === 0
              ? 'This group has no locations.'
              : `This group has ${group.locationCount} ${group.locationCount === 1 ? 'location' : 'locations'}. Choose where to move them.`}
          </DialogContentText>
          {group.locationCount > 0 && (
            <FormControl fullWidth>
              <InputLabel id="move-to-label">Move locations to</InputLabel>
              <Select
                labelId="move-to-label"
                label="Move locations to"
                value={moveTo}
                onChange={(event) => setMoveTo(event.target.value)}
              >
                <MenuItem value="">No group</MenuItem>
                {otherGroups.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={handleConfirm} color="error" variant="contained" disabled={saving}>
          Delete group
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default DeleteGroupDialog
