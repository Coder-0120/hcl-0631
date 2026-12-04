import { useState } from 'react'
import { Alert, Button, Card, Col, Form, Row } from 'react-bootstrap'
import { FiDollarSign, FiSearch } from 'react-icons/fi'
import { addSalaryStructure, getSalaryStructure } from '../api/payrollApi'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import formatCurrency from '../utils/formatCurrency'

const initialStructure = { employeeId: '', basicSalary: '', hra: '', otherAllowance: '', pf: '', esi: '' }
const structureFields = [
  ['employeeId', 'Employee ID'],
  ['basicSalary', 'Basic salary'],
  ['hra', 'HRA'],
  ['otherAllowance', 'Other allowance'],
  ['pf', 'PF'],
  ['esi', 'ESI'],
]

function SalaryStructure() {
  const [form, setForm] = useState(initialStructure)
  const [searchId, setSearchId] = useState('')
  const [structure, setStructure] = useState(null)
  const [saving, setSaving] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function submitStructure(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([key, value]) => [key, Number(value)]),
      )
      await addSalaryStructure(payload)
      setSuccess(`Salary structure for employee ${form.employeeId} was saved successfully.`)
      setSearchId(form.employeeId)
      try {
        const { data } = await getSalaryStructure(form.employeeId)
        setStructure(data)
      } catch (requestError) {
        setError(`Saved successfully, but the structure could not be reloaded: ${requestError.userMessage || 'request failed.'}`)
      }
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not save the salary structure.')
    } finally {
      setSaving(false)
    }
  }

  async function searchStructure(event) {
    event.preventDefault()
    setError('')
    setStructure(null)
    setSearching(true)
    try {
      const { data } = await getSalaryStructure(searchId)
      setStructure(data)
    } catch (requestError) {
      setError(requestError.userMessage || 'Could not load the salary structure.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">COMPENSATION</div>
          <h2>Salary structure</h2>
          <p>Create a salary structure or search for one using an employee ID.</p>
        </div>
      </div>
      <ErrorMessage error={error} onDismiss={() => setError('')} />
      {success && <Alert variant="success">{success}</Alert>}

      <Row className="g-3">
        <Col xl={7}>
          <Card className="panel-card h-100">
            <Card.Body>
              <div className="form-heading">
                <span className="section-icon section-icon-green"><FiDollarSign /></span>
                <div><h3 className="panel-title">Add salary structure</h3><p className="panel-description">All amounts are entered in Indian rupees.</p></div>
              </div>
              <Form onSubmit={submitStructure}>
                <Row className="g-3">
                  {structureFields.map(([name, label]) => (
                    <Col sm={6} key={name}>
                      <Form.Group>
                        <Form.Label>{label}</Form.Label>
                        <Form.Control
                          type="number"
                          name={name}
                          min={name === 'employeeId' ? '1' : '0'}
                          step={name === 'employeeId' ? '1' : '0.01'}
                          value={form[name]}
                          onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
                          required
                        />
                      </Form.Group>
                    </Col>
                  ))}
                  <Col xs={12}><Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save salary structure'}</Button></Col>
                </Row>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col xl={5}>
          <Card className="panel-card h-100">
            <Card.Body>
              <div className="form-heading">
                <span className="section-icon section-icon-purple"><FiSearch /></span>
                <div><h3 className="panel-title">Find salary structure</h3><p className="panel-description">Load the saved structure by employee ID.</p></div>
              </div>
              <Form onSubmit={searchStructure}>
                <Form.Group className="mb-3">
                  <Form.Label>Employee ID</Form.Label>
                  <Form.Control type="number" min="1" value={searchId} onChange={(event) => setSearchId(event.target.value)} required />
                </Form.Group>
                <Button type="submit" variant="outline-primary" disabled={searching}>{searching ? 'Searching…' : 'Search structure'}</Button>
              </Form>
              {searching && <Loading label="Loading salary structure…" />}
              {structure && !searching && <SalaryDetails structure={structure} />}
              {!structure && !searching && <EmptyState title="No structure loaded">Search by employee ID to view its salary components.</EmptyState>}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  )
}

function SalaryDetails({ structure }) {
  const rows = [
    ['Employee ID', structure.employeeId],
    ['Basic salary', structure.basicSalary],
    ['HRA', structure.hra],
    ['Other allowance', structure.otherAllowance],
    ['PF', structure.pf],
    ['ESI', structure.esi],
  ]
  if (structure.grossSalary !== undefined && structure.grossSalary !== null) rows.push(['Gross salary', structure.grossSalary])

  return (
    <div className="salary-details">
      {rows.map(([label, value]) => (
        <div className="salary-row" key={label}>
          <span>{label}</span>
          <strong>{label === 'Employee ID' ? value ?? '—' : formatCurrency(value)}</strong>
        </div>
      ))}
    </div>
  )
}

export default SalaryStructure
