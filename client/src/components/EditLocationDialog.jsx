import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material'
import { updateLocation } from '../api/locations'

function validateLabel(value) {
  return value.trim().length > 60 ? 'Use 60 characters or fewer.' : ''
}

function EditLocationDialog({ location, groups, onClose, onSaved }) {
  const [label, setLabel] = useState(location.label ?? '')
  const [groupId, setGroupId] = useState(location.groupId ?? '')
  const [labelError, setLabelError] = useState('')
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const message = validateLabel(label)
    setLabelError(message)

    if (message) {
      return
    }

    setSaving(true)
    setServerError('')

    try {
      const result = await updateLocation(location.id, {
        label: label.trim() || null,
        groupId: groupId === '' ? null : groupId,
      })
      onSaved(result.data)
    } catch (error) {
      setServerError(error.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} aria-labelledby="edit-location-title" fullWidth maxWidth="xs">
      <form noValidate onSubmit={handleSubmit}>
        <DialogTitle id="edit-location-title">Edit {location.name}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ pt: 1 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}
            <TextField
              label="Label"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              error={Boolean(labelError)}
              helperText={labelError || 'Optional, for example "Home" or "Grandparents".'}
              autoFocus
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="edit-group-label">Group</InputLabel>
              <Select
                labelId="edit-group-label"
                label="Group"
                value={groupId}
                onChange={(event) => setGroupId(event.target.value)}
              >
                <MenuItem value="">No group</MenuItem>
                {groups.map((group) => (
                  <MenuItem key={group.id} value={group.id}>
                    {group.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default EditLocationDialog
