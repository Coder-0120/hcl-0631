import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { FiActivity } from 'react-icons/fi'
import { calculatePayrollFromAttendance } from '../api/payrollApi'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import formatCurrency from '../utils/formatCurrency'
import { monthName } from '../utils/formatDate'

const now = new Date()

const resultFields = [
  ['employeeId', 'Employee ID'],
  ['month', 'Month'],
  ['year', 'Year'],
  ['totalWorkingDays', 'Total working days'],
  ['presentDays', 'Present days'],
  ['absentDays', 'Absent days'],
  ['grossSalary', 'Gross salary'],
  ['absentDeduction', 'Absent deduction'],
  ['pf', 'PF'],
  ['esi', 'ESI'],
  ['netSalary', 'Net salary'],
  ['calculatedAt', 'Calculated at'],
]

function Payroll() {
  const [form, setForm] = useState({
    employeeId: '',
    month: String(now.getMonth() + 1),
    year: String(now.getFullYear()),
    totalWorkingDays: '',
  })
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function submitPayroll(event) {
    event.preventDefault()
    setResult(null)
    setError('')
    setSuccess('')
    const workingDays = Number(form.totalWorkingDays)
    const daysInMonth = new Date(Number(form.year), Number(form.month), 0).getDate()
    if (!Number.isInteger(workingDays) || workingDays < 1 || workingDays > daysInMonth) {
      setError(`Total working days must be a whole number between 1 and ${daysInMonth} for the selected month.`)
      return
    }

    const params = {
      empId: Number(form.employeeId),
      month: Number(form.month),
      year: Number(form.year),
      totalWorkingDays: workingDays,
    }
    setLoading(true)
    try {
      const { data } = await calculatePayrollFromAttendance(params)
      setResult(data)
      setSuccess('Payroll was calculated successfully by the backend.')
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not calculate payroll.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">COMPENSATION</div>
          <h2>Payroll calculation</h2>
          <p>Attendance is retrieved by the payroll service. Enter the working-day count for the selected period.</p>
        </div>
      </div>
      <ErrorMessage error={error} onDismiss={() => setError('')} />
      {success && <Alert variant="success">{success}</Alert>}

      <Row className="g-3">
        <Col xl={7}>
          <Card className="panel-card">
            <Card.Body>
              <div className="form-heading">
                <span className="section-icon"><FiActivity /></span>
                <div><h3 className="panel-title">Payroll inputs</h3><p className="panel-description">Present days and all salary amounts come from backend services.</p></div>
              </div>
              <Form onSubmit={submitPayroll}>
                <Row className="g-3">
                  <Col sm={6}><Form.Group>
                    <Form.Label>Employee ID</Form.Label>
                    <Form.Control type="number" min="1" value={form.employeeId} onChange={(event) => setForm((current) => ({ ...current, employeeId: event.target.value }))} required />
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>Month</Form.Label>
                    <Form.Select value={form.month} onChange={(event) => setForm((current) => ({ ...current, month: event.target.value }))}>
                      {Array.from({ length: 12 }, (_, index) => (
                        <option key={index + 1} value={index + 1}>{monthName(index + 1)}</option>
                      ))}
                    </Form.Select>
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>Year</Form.Label>
                    <Form.Control type="number" min="2000" max="2100" value={form.year} onChange={(event) => setForm((current) => ({ ...current, year: event.target.value }))} required />
                  </Form.Group></Col>
                  <Col sm={6}><Form.Group>
                    <Form.Label>Total working days</Form.Label>
                    <Form.Control type="number" min="1" max={new Date(Number(form.year), Number(form.month), 0).getDate()} step="1" value={form.totalWorkingDays} onChange={(event) => setForm((current) => ({ ...current, totalWorkingDays: event.target.value }))} required />
                    <Form.Text>Attendance days are fetched automatically for this employee and month.</Form.Text>
                  </Form.Group></Col>
                  <Col xs={12}><Button type="submit" disabled={loading}>{loading ? 'Calculating…' : 'Calculate payroll'}</Button></Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col xl={5}>
          <Card className="panel-card h-100">
            <Card.Body>
              <div className="eyebrow">PAYROLL SERVICE</div>
              <h3 className="panel-title">Calculation breakdown</h3>
              <p className="panel-description">Final values are returned by the payroll service; no salary values are estimated here.</p>
              {loading && <Loading label="Calculating payroll…" />}
              {result && !loading ? <PayrollResult result={result} /> : !loading && (
                <EmptyState title="Ready to calculate">Submit the form to display attendance, deductions, and net pay returned by the backend.</EmptyState>
              )}
              {error && !loading && (
                <div className="payroll-help">
                  <strong>Before retrying</strong>
                  <span>Confirm the payroll service is running, the employee has a saved salary structure, and attendance exists for the selected month. The service’s response above may contain more specific validation details.</span>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  )
}

function PayrollResult({ result }) {
  const resultValue = (key) => {
    const value = result?.[key]
    if (value === undefined || value === null || value === '') return '—'
    if (['grossSalary', 'absentDeduction', 'pf', 'esi', 'netSalary'].includes(key)) return formatCurrency(value)
    if (key === 'month') return monthName(value)
    return String(value)
  }

  return (
    <div className="payroll-result">
      {result?.netSalary !== undefined && result?.netSalary !== null && (
        <div className="net-pay-card">
          <span>NET PAY</span>
          <strong>{formatCurrency(result.netSalary)}</strong>
          <small>{monthName(result.month)} {result.year}</small>
        </div>
      )}
      {resultFields.map(([key, label]) => (
        <div className={`result-row${key === 'netSalary' ? ' result-total' : ''}`} key={key}>
          <span>{label}</span><strong>{resultValue(key)}</strong>
        </div>
      ))}
    </div>
  )
}

export default Payroll
