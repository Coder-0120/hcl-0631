import { Spinner } from 'react-bootstrap'

function Loading({ label = 'Loading data…', size = 'sm' }) {
  return (
    <div className="loading-state" role="status" aria-live="polite">
      <Spinner animation="border" size={size} />
      <span>{label}</span>
    </div>
  )
}

export default Loading
