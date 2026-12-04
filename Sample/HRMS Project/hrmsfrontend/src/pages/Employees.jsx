import { useState } from 'react'
import { Button, Card, Col, Form, Modal, Row } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { FiSearch, FiUserPlus } from 'react-icons/fi'
import { addEmployee } from '../api/employeeApi'
import ErrorMessage from '../components/ErrorMessage'

const emptyEmployee = { empId: '', empName: '', designation: '', stack: '', email: '', password: '' }

function Employees() {
  const [showCreate, setShowCreate] = useState(false)
  const [employee, setEmployee] = useState(emptyEmployee)
  const [lookupId, setLookupId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  function updateEmployee(event) {
    setEmployee((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submitEmployee(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      await addEmployee({ ...employee, empId: Number(employee.empId) })
      setSuccess(`Employee ${employee.empName} was added successfully.`)
      setEmployee(emptyEmployee)
      setShowCreate(false)
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not add the employee.')
    } finally {
      setLoading(false)
    }
  }

  function lookupEmployee(event) {
    event.preventDefault()
    if (lookupId && Number(lookupId) > 0) navigate(`/employees/${encodeURIComponent(lookupId)}`)
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">PEOPLE</div>
          <h2>Employee management</h2>
          <p>Create employee records and look up an employee by ID.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}><FiUserPlus className="button-icon" /> Add employee</Button>
      </div>

      {error && <ErrorMessage error={error} onDismiss={() => setError('')} />}
      {success && <div className="alert alert-success" role="status">{success}</div>}

      <Card className="panel-card employee-search-card">
        <Card.Body>
          <div className="eyebrow">EMPLOYEE RECORD</div>
          <h3 className="panel-title">Find an employee</h3>
          <p className="panel-description">Search using an employee ID to view the record.</p>
          <Form onSubmit={lookupEmployee} className="lookup-form">
            <Form.Group className="flex-grow-1">
              <Form.Label htmlFor="lookup-employee-id">Employee ID</Form.Label>
              <Form.Control
                id="lookup-employee-id"
                type="number"
                min="1"
                value={lookupId}
                onChange={(event) => setLookupId(event.target.value)}
                placeholder="Enter employee ID"
                required
              />
            </Form.Group>
            <Button type="submit" className="lookup-submit"><FiSearch /> Find employee</Button>
          </Form>
          <div className="supported-operations">
            <span>Available</span> Create employee · Find by ID
          </div>
        </Card.Body>
      </Card>

      <Modal show={showCreate} onHide={() => setShowCreate(false)} centered>
        <Form onSubmit={submitEmployee}>
          <Modal.Header closeButton>
            <Modal.Title>Add employee</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <ErrorMessage error={error} />}
            <Row className="g-3">
              <Col sm={6}><Form.Group>
                <Form.Label>Employee ID</Form.Label>
                <Form.Control name="empId" type="number" min="1" value={employee.empId} onChange={updateEmployee} required />
              </Form.Group></Col>
              <Col sm={6}><Form.Group>
                <Form.Label>Full name</Form.Label>
                <Form.Control name="empName" value={employee.empName} onChange={updateEmployee} maxLength="100" required />
              </Form.Group></Col>
              <Col sm={6}><Form.Group>
                <Form.Label>Designation</Form.Label>
                <Form.Control name="designation" value={employee.designation} onChange={updateEmployee} maxLength="100" required />
              </Form.Group></Col>
              <Col sm={6}><Form.Group>
                <Form.Label>Stack</Form.Label>
                <Form.Control name="stack" value={employee.stack} onChange={updateEmployee} maxLength="100" required />
              </Form.Group></Col>
              <Col xs={12}><Form.Group>
                <Form.Label>Email</Form.Label>
                <Form.Control name="email" type="email" value={employee.email} onChange={updateEmployee} required />
              </Form.Group></Col>
              <Col xs={12}><Form.Group>
                <Form.Label>Password</Form.Label>
                <Form.Control name="password" type="password" value={employee.password} onChange={updateEmployee} minLength="8" autoComplete="new-password" required />
                <Form.Text className="text-muted">Sensitive field. It is sent only to the API and is never displayed in employee views.</Form.Text>
              </Form.Group></Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" onClick={() => setShowCreate(false)} disabled={loading}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving…' : 'Create employee'}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  )
}

export default Employees
