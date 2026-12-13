import { useEffect, useState } from 'react'
import { Alert, Card, Col, Row } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import { getEmployeeById } from '../api/employeeApi'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'

function EmployeeDetails() {
  const { employeeId } = useParams()
  const [response, setResponse] = useState(null)

  useEffect(() => {
    let active = true
    getEmployeeById(employeeId)
      .then(({ data }) => {
        if (active) setResponse({ employeeId, data, error: '' })
      })
      .catch((requestError) => {
        if (active) setResponse({ employeeId, data: null, error: requestError.userMessage || 'Could not load this employee.' })
      })
    return () => { active = false }
  }, [employeeId])
  const currentResponse = response?.employeeId === employeeId ? response : null
  const employee = currentResponse?.data
  const loading = !currentResponse
  const error = currentResponse?.error || ''

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">EMPLOYEE PROFILE</div>
          <h2>Employee details</h2>
          <p>Record lookup for employee ID {employeeId}.</p>
        </div>
        <Link to="/employees" className="btn btn-light">Back to employees</Link>
      </div>
      {loading && <Loading label="Loading employee…" />}
      <ErrorMessage error={error} />
      {employee && !loading && (
        <Card className="panel-card employee-profile">
          <Card.Body>
            <div className="profile-hero">
              <span className="profile-avatar profile-avatar-large">
                {String(employee.empName || 'E').slice(0, 1).toUpperCase()}
              </span>
              <div>
                <h3>{employee.empName || 'Employee'}</h3>
                <p>{employee.designation || '—'}{employee.stack ? ` · ${employee.stack}` : ''}</p>
              </div>
            </div>
            <Row className="g-3 mt-2">
              <Col sm={6}><div className="detail-field"><span>Employee ID</span><strong>{employee.empId ?? employeeId}</strong></div></Col>
              <Col sm={6}><div className="detail-field"><span>Email</span><strong>{employee.email || '—'}</strong></div></Col>
              <Col sm={6}><div className="detail-field"><span>Designation</span><strong>{employee.designation || '—'}</strong></div></Col>
              <Col sm={6}><div className="detail-field"><span>Stack</span><strong>{employee.stack || '—'}</strong></div></Col>
            </Row>
            <Alert variant="info" className="mt-4 mb-0">Employee passwords are never displayed in this profile.</Alert>
          </Card.Body>
        </Card>
      )}
    </>
  )
}

export default EmployeeDetails
