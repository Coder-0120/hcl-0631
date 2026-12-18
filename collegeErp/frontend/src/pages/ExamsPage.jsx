import { useEffect, useState } from 'react';
import { ClipboardList, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, LoadingState, Modal, PageTitle, StatusBadge } from '../components/common.jsx';

export function ExamsPage() {
  const { user } = useAuth();
  const admin = user?.role === 'ADMIN';
  const staff = admin || user?.role === 'FACULTY';
  const [exams, setExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [resultsExam, setResultsExam] = useState(null);
  const [results, setResults] = useState([]);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try { setExams(listItems(await api.exams.list())); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (!admin) return;
    api.assignments.list().then((items) => setAssignments(listItems(items).filter((item) => item.isActive !== false))).catch((requestError) => toast.error(getErrorMessage(requestError)));
  }, [admin]);

  async function createExam(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const body = { ...values, assignmentId: Number(values.assignmentId), maxMarks: Number(values.maxMarks), passMarks: Number(values.passMarks) };
    setSaving(true);
    try { await api.exams.create(body); setCreateOpen(false); toast.success('Examination scheduled.'); await load(); }
    catch (requestError) { toast.error(getErrorMessage(requestError)); }
    finally { setSaving(false); }
  }

  async function updateStatus(exam, status) {
    try { await api.exams.setStatus(exam.examId, status); toast.success('Examination status updated.'); await load(); }
    catch (requestError) { toast.error(getErrorMessage(requestError)); }
  }

  async function showResults(exam) {
    setResultsExam(exam);
    try { setResults(listItems(await api.exams.results(exam.examId))); }
    catch (requestError) { setResults([]); toast.error(getErrorMessage(requestError)); }
  }

  async function saveResult(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    try {
      await api.exams.saveResult(resultsExam.examId, { studentId: Number(values.studentId), obtainedMarks: Number(values.obtainedMarks), remarks: values.remarks || null });
      toast.success('Examination result saved.');
      setResults(listItems(await api.exams.results(resultsExam.examId)));
      event.currentTarget.reset();
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
    finally { setSaving(false); }
  }

  return <div className="page-content">
    <PageTitle eyebrow="Assessment & evaluation" title="Examinations" description="Review the institutional schedule and access role-authorized exam operations." actions={admin && <button className="button button-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> Schedule exam</button>} />
    {loading ? <LoadingState label="Loading examinations…" /> : error ? <ErrorState error={error} retry={load} /> : exams.length === 0 ? <section className="panel"><EmptyState title="No examinations scheduled" text="Examinations will appear here when an administrator creates them." /></section> :
      <section className="exam-grid">{exams.map((exam) => <article className="panel exam-card" key={exam.examId}>
        <div className="exam-card-top"><span className="exam-icon"><ClipboardList size={19} /></span><StatusBadge value={exam.status} /></div>
        <div className="eyebrow">{exam.examType?.replaceAll('_', ' ') || 'EXAMINATION'}</div><h2>{exam.examName}</h2>
        <p className="exam-subject">{exam.subjectName || 'Subject details not available'}</p>
        <div className="exam-meta"><div><span>Date</span><strong>{exam.examDate || '—'}</strong></div><div><span>Academic year</span><strong>{exam.academicYear || '—'}</strong></div><div><span>Faculty</span><strong>{exam.facultyName || '—'}</strong></div><div><span>Marks · pass</span><strong>{exam.maxMarks ?? '—'} · {exam.passMarks ?? '—'}</strong></div></div>
        <div className="exam-card-actions">{staff && <button className="button button-outline" onClick={() => showResults(exam)}>View results</button>}{admin && <select className="form-select status-select" value={exam.status} aria-label={`Set status for ${exam.examName}`} onChange={(event) => updateStatus(exam, event.target.value)}>{['SCHEDULED', 'COMPLETED', 'PUBLISHED'].map((status) => <option key={status}>{status}</option>)}</select>}</div>
      </article>)}</section>}

    {createOpen && <Modal title="Schedule an examination" onClose={() => setCreateOpen(false)}><form className="form-grid" onSubmit={createExam}>
      <label className="form-field field-span"><span>Examination name *</span><input className="form-control" name="examName" maxLength="120" required /></label>
      <label className="form-field"><span>Type *</span><select className="form-select" name="examType" required defaultValue=""><option value="">Select type…</option>{['QUIZ', 'MIDTERM', 'ENDTERM', 'PRACTICAL', 'ASSIGNMENT'].map((type) => <option key={type}>{type}</option>)}</select></label>
      <label className="form-field"><span>Assignment *</span><select className="form-select" name="assignmentId" required defaultValue=""><option value="">Select assignment…</option>{assignments.map((item) => <option key={item.assignmentId} value={item.assignmentId}>{item.subjectName} · {item.facultyName} · {item.section} ({item.academicYear})</option>)}</select></label>
      <label className="form-field"><span>Exam date *</span><input className="form-control" type="date" name="examDate" min={new Date().toISOString().slice(0, 10)} required /></label>
      <label className="form-field"><span>Maximum marks *</span><input className="form-control" type="number" min="0.01" step="any" name="maxMarks" required /></label>
      <label className="form-field"><span>Passing marks *</span><input className="form-control" type="number" min="0" step="any" name="passMarks" required /></label>
      <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setCreateOpen(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Schedule examination'}</button></div>
    </form></Modal>}

    {resultsExam && <Modal title={`Results · ${resultsExam.examName}`} onClose={() => setResultsExam(null)} wide>
      {results.length ? <div className="table-responsive result-table"><table className="table app-table align-middle"><thead><tr><th>Student</th><th>Enrollment no.</th><th>Marks</th><th>Percentage</th><th>Grade</th><th>Outcome</th><th>Remarks</th></tr></thead><tbody>{results.map((result) => <tr key={result.resultId}><td>{result.studentName}</td><td>{result.enrollmentNumber}</td><td>{result.obtainedMarks} / {result.maxMarks}</td><td>{result.percentage}%</td><td>{result.grade}</td><td><StatusBadge value={result.passed ? 'PASSED' : 'FAILED'} /></td><td>{result.remarks || '—'}</td></tr>)}</tbody></table></div> : <EmptyState title="No results entered yet" text="Results will appear after a faculty member or administrator saves them." />}
      {staff && <form className="form-grid result-form" onSubmit={saveResult}><div className="field-span result-form-heading"><strong>Enter a student result</strong><small>Student ID must identify a student eligible for this exam. The backend validates marks and enrollment.</small></div><label className="form-field"><span>Student ID *</span><input className="form-control" type="number" name="studentId" min="1" required /></label><label className="form-field"><span>Obtained marks *</span><input className="form-control" type="number" min="0" max={resultsExam.maxMarks} step="any" name="obtainedMarks" required /></label><label className="form-field field-span"><span>Remarks</span><input className="form-control" name="remarks" maxLength="500" /></label><div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save result'}</button></div></form>}
    </Modal>}
  </div>;
}

export default ExamsPage;
