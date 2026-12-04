import { useState } from 'react'
import { Button, Card, Form, Pagination, Table } from 'react-bootstrap'
import { FiSearch } from 'react-icons/fi'
import { getPayrollHistory } from '../api/payrollApi'
import EmptyState from '../components/EmptyState'
import ErrorMessage from '../components/ErrorMessage'
import Loading from '../components/Loading'
import formatCurrency from '../utils/formatCurrency'
import { monthName } from '../utils/formatDate'

function PayrollHistory() {
  const pageSize = 10
  const [employeeId, setEmployeeId] = useState('')
  const [records, setRecords] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function searchHistory(event) {
    event.preventDefault()
    setError('')
    setRecords(null)
    setLoading(true)
    try {
      const { data } = await getPayrollHistory(employeeId)
      const result = Array.isArray(data) ? data : Array.isArray(data?.content) ? data.content : null
      if (!result) {
        throw new Error('The payroll history API returned an unsupported response shape.')
      }
      setRecords(result)
      setCurrentPage(1)
    } catch (requestError) {
      setError(requestError.userMessage || requestError.message || 'Could not load payroll history.')
    } finally {
      setLoading(false)
    }
  }

  const pageCount = records ? Math.ceil(records.length / pageSize) : 0
  const pageRecords = records?.slice((currentPage - 1) * pageSize, currentPage * pageSize) || []

  return (
    <>
      <div className="page-intro">
        <div>
          <div className="eyebrow">COMPENSATION</div>
          <h2>Payroll history</h2>
          <p>Search backend payroll records by employee ID.</p>
        </div>
      </div>

      <Card className="panel-card mb-4">
        <Card.Body>
          <Form onSubmit={searchHistory} className="lookup-form">
            <Form.Group className="flex-grow-1">
              <Form.Label htmlFor="history-employee-id">Employee ID</Form.Label>
              <Form.Control id="history-employee-id" type="number" min="1" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} required />
            </Form.Group>
            <Button className="lookup-submit" type="submit" disabled={loading}><FiSearch /> Search history</Button>
          </Form>
        </Card.Body>
      </Card>

      <ErrorMessage error={error} onDismiss={() => setError('')} />
      <Card className="panel-card">
        <Card.Body>
          <div className="table-heading">
            <div><h3 className="panel-title">Payroll records</h3><p className="panel-description mb-0">{records ? `${records.length} record${records.length === 1 ? '' : 's'} returned` : 'Search for an employee to view records.'}</p></div>
          </div>
          {loading && <Loading label="Loading payroll history…" />}
          {records && !loading && records.length > 0 && (
            <div className="table-responsive">
              <Table hover className="data-table align-middle mb-0">
                <thead>
                  <tr><th>Month</th><th>Year</th><th>Gross salary</th><th>Deductions</th><th>Net salary</th></tr>
                </thead>
                <tbody>
                  {pageRecords.map((record, index) => {
                    const totalDeductions = record.totalDeductions ?? record.deductions
                    const deductionBreakdown = [
                      ['Absent', record.absentDeduction],
                      ['PF', record.pf],
                      ['ESI', record.esi],
                    ]
                      .filter(([, value]) => value !== undefined && value !== null)
                      .map(([label, value]) => `${label}: ${formatCurrency(value)}`)
                    return (
                      <tr key={record.payrollId ?? record.id ?? `${record.year}-${record.month}-${index}`}>
                        <td>{monthName(record.month)}</td>
                        <td>{record.year ?? '—'}</td>
                        <td>{formatCurrency(record.grossSalary)}</td>
                        <td>{totalDeductions !== undefined && totalDeductions !== null
                          ? formatCurrency(totalDeductions)
                          : deductionBreakdown.join(' · ') || '—'}</td>
                        <td><strong>{formatCurrency(record.netSalary)}</strong></td>
                      </tr>
                    )
                  })}
                </tbody>
              </Table>
            </div>
          )}
          {records && pageCount > 1 && (
            <div className="pagination-wrap">
              <span>Page {currentPage} of {pageCount}</span>
              <Pagination className="mb-0">
                <Pagination.First onClick={() => setCurrentPage(1)} disabled={currentPage === 1} />
                <Pagination.Prev onClick={() => setCurrentPage((page) => page - 1)} disabled={currentPage === 1} />
                <Pagination.Next onClick={() => setCurrentPage((page) => page + 1)} disabled={currentPage === pageCount} />
                <Pagination.Last onClick={() => setCurrentPage(pageCount)} disabled={currentPage === pageCount} />
              </Pagination>
            </div>
          )}
          {records && !loading && records.length === 0 && <EmptyState title="No payroll history">No records were returned for this employee.</EmptyState>}
          {!records && !loading && !error && <EmptyState title="No payroll data loaded">Use the employee ID search above to retrieve history.</EmptyState>}
        </Card.Body>
      </Card>
    </>
  )
}

export default PayrollHistory
