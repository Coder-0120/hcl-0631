import { FiInbox } from 'react-icons/fi'

function EmptyState({ title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon"><FiInbox /></span>
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

export default EmptyState
