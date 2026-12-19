import { useEffect, useState } from 'react';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, LoadingState, PageTitle, StatusBadge } from '../components/common.jsx';

export function ResultsPage() {
  const { user } = useAuth();
  const student = user?.role === 'STUDENT';
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadMine() {
    setLoading(true); setError('');
    try { setResults(listItems(await api.exams.mine())); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => {
    if (student) loadMine();
    else {
      api.exams.list().then((items) => setExams(listItems(items))).catch((requestError) => setError(getErrorMessage(requestError))).finally(() => setLoading(false));
    }
  }, [student]);

  async function selectExam(id) {
    setSelectedExam(id);
    if (!id) { setResults([]); return; }
    setLoading(true); setError('');
    try { setResults(listItems(await api.exams.results(id))); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }

  const sessionGroups = student ? Object.values(results.reduce((groups, result) => { const key = result.sessionId ? `session-${result.sessionId}` : `legacy-${result.examId}`; (groups[key] ||= { name: result.sessionName || result.examName, rows: [] }).rows.push(result); return groups; }, {})) : [];
  return <div className="page-content">
    <PageTitle eyebrow="Assessment & evaluation" title={student ? 'My results' : 'Results'} description={student ? 'Published semester-session marksheets and legacy examination results associated with your account.' : 'Review results for an examination using the results API.'} />
    {!student && <div className="panel result-selector"><label className="form-field"><span>Select an examination</span><select className="form-select" value={selectedExam} onChange={(event) => selectExam(event.target.value)}><option value="">Choose an examination…</option>{exams.map((exam) => <option key={exam.examId} value={exam.examId}>{exam.examName} · {exam.subjectName || 'Subject pending'}</option>)}</select></label><p>Results are scoped to one exam by the backend; there is no institution-wide results endpoint.</p></div>}
    {loading ? <LoadingState label="Loading results…" /> : error ? <ErrorState error={error} retry={student ? loadMine : () => selectExam(selectedExam)} /> : results.length === 0 ? <section className="panel"><EmptyState title="No results to display" text={student ? 'Results will appear after they are entered and released.' : selectedExam ? 'No results have been saved for this examination yet.' : 'Choose an examination to review its results.'} /></section> :
      <section className="panel data-panel">
        {student ? sessionGroups.map((group, index) => { const total = group.rows.reduce((sum, r) => sum + Number(r.obtainedMarks || 0), 0); const maximum = group.rows.reduce((sum, r) => sum + Number(r.maxMarks || 0), 0); const average = group.rows.length ? total / group.rows.length : 0; const passed = group.rows.every(r => r.passed); return <section className="mb-4" key={`${group.name}-${index}`}><div className="d-flex justify-content-between align-items-center flex-wrap mb-2"><div><h2 className="h5 mb-1">{group.name}</h2><span className="small text-muted">Consolidated subject-wise marksheet</span></div><StatusBadge value={passed ? 'PASSED' : 'FAILED'}/></div><div className="stats-grid mb-3"><article className="stat-card mini-stat"><div className="stat-label">Total marks</div><div className="stat-value">{total.toFixed(2)} / {maximum.toFixed(2)}</div></article><article className="stat-card mini-stat"><div className="stat-label">Percentage</div><div className="stat-value">{maximum ? `${(total / maximum * 100).toFixed(2)}%` : '—'}</div></article><article className="stat-card mini-stat"><div className="stat-label">Average marks / subject</div><div className="stat-value">{average.toFixed(2)}</div></article><article className="stat-card mini-stat"><div className="stat-label">Subjects</div><div className="stat-value">{group.rows.length}</div></article></div><div className="table-responsive"><table className="table app-table align-middle"><thead><tr><th>Subject</th><th>Marks</th><th>Percentage</th><th>Grade</th><th>Outcome</th><th>Remarks</th></tr></thead><tbody>{group.rows.map(r => <tr key={r.resultId}><td>{r.subjectName || r.examName}</td><td>{r.obtainedMarks} / {r.maxMarks}</td><td>{r.percentage}%</td><td>{r.grade}</td><td><StatusBadge value={r.passed ? 'PASSED' : 'FAILED'}/></td><td>{r.remarks || '—'}</td></tr>)}</tbody></table></div></section>; }) : <div className="result-cards">{results.map((result) => <article className="result-card" key={result.resultId}><div className="result-card-top"><span className="result-grade">{result.grade || '—'}</span><StatusBadge value={result.passed ? 'PASSED' : 'FAILED'} /></div><h2>{result.examName}</h2><p>{student ? 'Your result' : result.studentName} · {result.enrollmentNumber}</p><div className="result-score"><strong>{result.obtainedMarks ?? '—'}</strong><span> / {result.maxMarks ?? '—'} marks</span></div><div className="result-meter"><span style={{ width: `${Math.min(100, Math.max(0, result.percentage || 0))}%` }} /></div><div className="result-card-bottom"><span>Percentage</span><strong>{result.percentage ?? '—'}%</strong></div>{result.remarks && <div className="result-remarks">{result.remarks}</div>}</article>)}</div>}
      </section>}
  </div>;
}

export default ResultsPage;
