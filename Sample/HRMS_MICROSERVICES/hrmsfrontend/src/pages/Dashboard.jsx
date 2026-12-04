import { Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { FiArrowUpRight, FiCalendar, FiDollarSign, FiUsers } from 'react-icons/fi'

const modules = [
  {
    title: 'Employees',
    description: 'Add an employee or find a record by employee ID.',
    path: '/employees',
    action: 'Manage employees',
    icon: FiUsers,
    tone: 'blue',
  },
  {
    title: 'Attendance',
    description: 'Mark attendance and review monthly attendance totals.',
    path: '/attendance',
    action: 'Manage attendance',
    icon: FiCalendar,
    tone: 'green',
  },
  {
    title: 'Payroll',
    description: 'Set salary structures, calculate payroll, and review history.',
    path: '/payroll',
    action: 'Open payroll',
    icon: FiDollarSign,
    tone: 'purple',
  },
]

function Dashboard() {
  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <div className="eyebrow">PEOPLEDESK · HRMS</div>
          <h2>Manage your people, all in one place.</h2>
          <p>Choose a workspace to continue with your HR operations.</p>
        </div>
        <div className="dashboard-welcome-mark" aria-hidden="true">
          <FiUsers />
        </div>
      </section>

      <div className="dashboard-section-heading">
        <div>
          <h3>HR workspace</h3>
          <p>Core tools for your team</p>
        </div>
      </div>

      <Row className="g-3">
        {modules.map(({ title, description, path, action, icon: Icon, tone }) => (
          <Col key={title} md={6} xl={4}>
            <Card className="workspace-card h-100">
              <Card.Body>
                <span className={`workspace-icon workspace-icon-${tone}`}><Icon aria-hidden="true" /></span>
                <h4>{title}</h4>
                <p>{description}</p>
                <Link to={path} className="workspace-action">
                  {action}<FiArrowUpRight aria-hidden="true" />
                </Link>
              </Card.Body>
            </Card>
          </Col>
        ))}
        <Col md={6} xl={4}>
          <Card className="workspace-card h-100">
            <Card.Body>
              <span className="workspace-icon workspace-icon-orange"><FiDollarSign aria-hidden="true" /></span>
              <h4>Salary structure</h4>
              <p>Create or search salary components for an employee.</p>
              <Link to="/salary-structure" className="workspace-action">
                Manage salary structures<FiArrowUpRight aria-hidden="true" />
              </Link>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} xl={4}>
          <Card className="workspace-card h-100">
            <Card.Body>
              <span className="workspace-icon workspace-icon-slate"><FiCalendar aria-hidden="true" /></span>
              <h4>Payroll history</h4>
              <p>Review saved payroll results by employee ID.</p>
              <Link to="/payroll-history" className="workspace-action">
                View payroll history<FiArrowUpRight aria-hidden="true" />
              </Link>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
