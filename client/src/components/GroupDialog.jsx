import { useState } from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material'

function validateName(value) {
  const trimmed = value.trim()

  if (trimmed.length === 0) {
    return 'Enter a group name.'
  }

  if (trimmed.length > 40) {
    return 'Use 40 characters or fewer.'
  }

  return ''
}

function GroupDialog({ title, initialName = '', submitLabel, onSubmit, onClose }) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const message = validateName(name)
    setError(message)

    if (message) {
      return
    }

    setSaving(true)

    try {
      await onSubmit(name.trim())
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={saving ? undefined : onClose} aria-labelledby="group-dialog-title" fullWidth maxWidth="xs">
      <form noValidate onSubmit={handleSubmit}>
        <DialogTitle id="group-dialog-title">{title}</DialogTitle>
        <DialogContent>
          <TextField
            label="Group name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            error={Boolean(error)}
            helperText={error || 'For example: Home, Trips or Family.'}
            autoFocus
            fullWidth
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {submitLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default GroupDialog
