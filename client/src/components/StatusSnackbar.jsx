import { Alert, Snackbar } from '@mui/material'

function StatusSnackbar({ message, onClose }) {
  return (
    <Snackbar
      open={Boolean(message)}
      autoHideDuration={5000}
      onClose={onClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert onClose={onClose} severity={message?.severity ?? 'success'} variant="filled" sx={{ width: '100%' }}>
        {message?.text}
      </Alert>
    </Snackbar>
  )
}

export default StatusSnackbar
