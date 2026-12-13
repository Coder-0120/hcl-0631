import { Alert } from 'react-bootstrap'

function ErrorMessage({ error, onDismiss }) {
  if (!error) return null

  return (
    <Alert variant="danger" dismissible={Boolean(onDismiss)} onClose={onDismiss} role="alert">
      {error}
    </Alert>
  )
}

export default ErrorMessage
