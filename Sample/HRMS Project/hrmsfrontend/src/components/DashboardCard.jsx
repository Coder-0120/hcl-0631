import { Card } from 'react-bootstrap'

function DashboardCard({ title, value, detail, icon: Icon, tone = 'blue' }) {
  return (
    <Card className="metric-card h-100">
      <Card.Body>
        <div className={`metric-icon metric-icon-${tone}`} aria-hidden="true">
          {Icon && <Icon />}
        </div>
        <div className="metric-title">{title}</div>
        <div className="metric-value">{value}</div>
        {detail && <div className="metric-detail">{detail}</div>}
      </Card.Body>
    </Card>
  )
}

export default DashboardCard
