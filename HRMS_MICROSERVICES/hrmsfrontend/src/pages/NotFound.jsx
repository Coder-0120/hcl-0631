import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="not-found">
      <div className="eyebrow">404 · PAGE NOT FOUND</div>
      <h2>This page isn’t in your workspace</h2>
      <p>The link may be incorrect or the page may have moved.</p>
      <Link to="/dashboard" className="btn btn-primary">Go to dashboard</Link>
    </div>
  )
}

export default NotFound
