import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { FiCalendar, FiClock } from 'react-icons/fi'
import { getMonthlyAttendance, markAttendance } from '../api/attendanceApi'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import { monthName } from '../utils/formatDate'

const today = new Date()
const currentMonth = String(today.getMonth() + 1)
const currentYear = String(today.getFullYear())
const todayInputValue = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

function Attendance() {
  const [form, setForm] = useState({
    employeeId: '',
    date: todayInputValue,
    inTime: '09:00',
    outTime: '18:00',
    comment: 'Present',
  })
  const [lookup, setLookup] = useState({ employeeId: '', month: currentMonth, year: currentYear })
  const [monthlyRecord, setMonthlyRecord] = useState(null)
  const [loadingMark, setLoadingMark] = useState(false)
  const [loadingMonthly, setLoadingMonthly] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function setFormField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submitAttendance(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (form.outTime <= form.inTime) {
      setError('Out time must be later than in time.')
      return
    }

    setLoadingMark(true)
    try {
      const timestamp = (time) => `${form.date}T${time}:00`
      await markAttendance({
        employee: { empId: Number(form.employeeId) },
        attendancedate: form.date,
        inTime: timestamp(form.inTime),
        outTime: timestamp(form.outTime),
        comment: form.comment.trim(),
      })
      setSuccess(`Attendance for employee ${form.employeeId} was recorded successfully.`)
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not mark attendance.')
    } finally {
      setLoadingMark(false)
    }
  }

  async function loadMonthlyAttendance(event) {
    event.preventDefault()
    setError('')
    setMonthlyRecord(null)
    setLoadingMonthly(true)
    try {
      const { data } = await getMonthlyAttendance(lookup.employeeId, Number(lookup.month), Number(lookup.year))
      setMonthlyRecord(data)
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not load monthly attendance.')
    } finally {
      setLoadingMonthly(false)
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">TIME & ATTENDANCE</div>
          <h2>Attendance management</h2>
          <p>Record an employee’s attendance or request their monthly attendance count.</p>
        </div>
      </div>
      <ErrorMessage error={error} onDismiss={() => setError('')} />
      {success && <Alert variant="success">{success}</Alert>}

      <Row className="g-3">
        <Col xl={7}>
          <Card className="panel-card h-100">
            <Card.Body>
              <div className="form-heading">
                <span className="section-icon"><FiClock /></span>
                <div><h3 className="panel-title">Mark attendance</h3><p className="panel-description">Submit the documented attendance record.</p></div>
              </div>
              <Form onSubmit={submitAttendance}>
                <Row className="g-3">
                  <Col sm={6}><Form.Group>
                    <Form.Label>Employee ID</Form.Label>
                    <Form.Control name="employeeId" type="number" min="1" value={form.employeeId} onChange={setFormField} required />
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>Attendance date</Form.Label>
                    <Form.Control name="date" type="date" value={form.date} onChange={setFormField} required />
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>In time</Form.Label>
                    <Form.Control name="inTime" type="time" value={form.inTime} onChange={setFormField} required />
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>Out time</Form.Label>
                    <Form.Control name="outTime" type="time" value={form.outTime} onChange={setFormField} required />
                  </Form.Group></Col>
                  <Col xs={12}><Form.Group>
                    <Form.Label>Comment</Form.Label>
                    <Form.Control name="comment" as="textarea" rows={3} maxLength="500" value={form.comment} onChange={setFormField} />
                  </Form.Group></Col>
                  <Col xs={12}><Button type="submit" disabled={loadingMark}>{loadingMark ? 'Submitting…' : 'Mark attendance'}</Button></Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col xl={5}>
          <Card className="panel-card h-100">
            <Card.Body>
              <div className="form-heading">
                <span className="section-icon section-icon-purple"><FiCalendar /></span>
                <div><h3 className="panel-title">Monthly attendance</h3><p className="panel-description">Look up attendance by employee and period.</p></div>
              </div>
              <Form onSubmit={loadMonthlyAttendance}>
                <Row className="g-3">
                  <Col xs={12}><Form.Group>
                    <Form.Label>Employee ID</Form.Label>
                    <Form.Control type="number" min="1" value={lookup.employeeId} onChange={(event) => setLookup((current) => ({ ...current, employeeId: event.target.value }))} required />
                  </Form.Group></Col>
                  <Col xs={6}><Form.Group>
                    <Form.Label>Month</Form.Label>
                    <Form.Select value={lookup.month} onChange={(event) => setLookup((current) => ({ ...current, month: event.target.value }))}>
                      {Array.from({ length: 12 }, (_, index) => (
                        <option key={index + 1} value={index + 1}>{monthName(index + 1)}</option>
                      ))}
                    </Form.Select>
                  </Form.Group></Col>
                  <Col xs={6}><Form.Group>
                    <Form.Label>Year</Form.Label>
                    <Form.Control type="number" min="2000" max="2100" value={lookup.year} onChange={(event) => setLookup((current) => ({ ...current, year: event.target.value }))} required />
                  </Form.Group></Col>
                  <Col xs={12}><Button type="submit" variant="outline-primary" disabled={loadingMonthly}>{loadingMonthly ? 'Loading…' : 'View monthly attendance'}</Button></Col>
                </Row>
              </Form>
              {loadingMonthly && <Loading label="Loading monthly summary…" />}
              {monthlyRecord && !loadingMonthly && (
                <div className="monthly-summary">
                  <div className="summary-number">{monthlyRecord.presentDays ?? '—'}</div>
                  <div className="summary-copy">
                    <strong>Present days</strong>
                    <span>{monthlyRecord.empName || `Employee ${monthlyRecord.empId ?? lookup.employeeId}`}</span>
                  </div>
                  <div className="monthly-summary-meta">
                    <span>Employee ID <strong>{monthlyRecord.empId ?? lookup.employeeId}</strong></span>
                    <span>Designation <strong>{monthlyRecord.designation || '—'}</strong></span>
                    <span>Period <strong>{monthName(monthlyRecord.month)} {monthlyRecord.year ?? lookup.year}</strong></span>
                  </div>
                </div>
              )}
              {!monthlyRecord && !loadingMonthly && (
                <EmptyState title="No monthly summary yet">Submit a lookup to show the backend response.</EmptyState>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Alert variant="info" className="mt-4">
        The monthly API returns the attendance count based on distinct attendance dates. It does not account for holidays, weekly offs, leave, or half-days.
      </Alert>
    </>
  )
}

export default Attendance
