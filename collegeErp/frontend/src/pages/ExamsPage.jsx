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
  const [sessions, setSessions] = useState([]);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [resultsExam, setResultsExam] = useState(null);
  const [results, setResults] = useState([]);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true); setError('');
    try { const [examData, sessionData] = await Promise.all([api.exams.list(), api.exams.sessions()]); setExams(listItems(examData)); setSessions(listItems(sessionData)); }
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
    try { const [resultRows, rosterRows] = await Promise.all([api.exams.results(exam.examId), api.exams.roster(exam.examId)]); setResults(listItems(resultRows)); setEligibleStudents(listItems(rosterRows)); }
    catch (requestError) { setResults([]); setEligibleStudents([]); toast.error(getErrorMessage(requestError)); }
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

  async function createSession(event) {
    event.preventDefault(); const fd = new FormData(event.currentTarget); const ids = fd.getAll('assignmentIds').map(Number);
    if (!ids.length) { toast.error('Select at least one subject assignment.'); return; }
    const semesterId = Number(fd.get('semesterId'));
    const body = { sessionName: fd.get('sessionName'), academicYear: fd.get('academicYear'), semesterId,
      exams: ids.map((assignmentId) => ({ assignmentId, examName: fd.get('sessionName'), examDate: fd.get('examDate'), maxMarks: Number(fd.get('maxMarks')), passMarks: Number(fd.get('passMarks')) })) };
    setSaving(true); try { await api.exams.createSession(body); toast.success('Semester examination session created.'); setSessionOpen(false); await load(); }
    catch (e) { toast.error(getErrorMessage(e)); } finally { setSaving(false); }
  }
  async function sessionAction(fn, success) { try { await fn(); toast.success(success); await load(); } catch (e) { toast.error(getErrorMessage(e)); } }

  return <div className="page-content">
    <PageTitle eyebrow="Assessment & evaluation" title="Examinations" description="Review the institutional schedule and access role-authorized exam operations." actions={admin && <><button className="button button-outline" onClick={() => setSessionOpen(true)}>Create semester session</button><button className="button button-primary" onClick={() => setCreateOpen(true)}><Plus size={16} /> Schedule exam</button></>} />
    {sessions.length > 0 && <section className="panel p-3 mb-4"><div className="d-flex justify-content-between align-items-center mb-3"><div><h2 className="h5 mb-1">Semester examination sessions</h2><p className="text-muted small mb-0">Subject-wise submissions, review and consolidated publication.</p></div></div>{sessions.map((session) => <div className="border rounded-3 p-3 mb-3" key={session.sessionId}><div className="d-flex justify-content-between flex-wrap gap-2 mb-2"><div><strong>{session.sessionName}</strong><div className="small text-muted">{session.semesterName} · {session.academicYear}</div></div><StatusBadge value={session.status}/></div><div className="table-responsive"><table className="table app-table table-sm align-middle"><thead><tr><th>Subject</th><th>Faculty</th><th>Marks submission</th>{admin && <th>Review</th>}</tr></thead><tbody>{(session.exams || []).map((item) => <tr key={item.examId}><td>{item.subjectName}</td><td>{item.facultyName}</td><td><StatusBadge value={item.submissionStatus}/></td>{admin && <td className="d-flex gap-2">{item.submissionStatus === 'SUBMITTED' && <><button className="button button-outline button-sm" onClick={() => sessionAction(() => api.exams.review(item.examId,'RETURNED'),'Returned to faculty for correction.')}>Return</button><button className="button button-primary button-sm" onClick={() => sessionAction(() => api.exams.review(item.examId,'APPROVED'),'Subject marks approved.')}>Approve</button></>}</td>}</tr>)}</tbody></table></div>{admin && <button className="button button-primary" disabled={session.status === 'PUBLISHED' || !(session.exams || []).length || session.exams.some(x => x.submissionStatus !== 'APPROVED')} onClick={() => sessionAction(() => api.exams.publishSession(session.sessionId),'All session results published.')}>Publish complete session</button>}{!admin && user?.role === 'FACULTY' && <p className="small text-muted mb-0">Open the corresponding examination below to enter marks, then submit the subject.</p>}</div>)}</section>}
    {loading ? <LoadingState label="Loading examinations…" /> : error ? <ErrorState error={error} retry={load} /> : exams.length === 0 ? <section className="panel"><EmptyState title="No examinations scheduled" text="Examinations will appear here when an administrator creates them." /></section> :
      <section className="exam-grid">{exams.map((exam) => <article className="panel exam-card" key={exam.examId}>
        <div className="exam-card-top"><span className="exam-icon"><ClipboardList size={19} /></span><StatusBadge value={exam.status} /></div>
        <div className="eyebrow">{exam.examType?.replaceAll('_', ' ') || 'EXAMINATION'}</div><h2>{exam.examName}</h2>
        <p className="exam-subject">{exam.subjectName || 'Subject details not available'}</p>
        <div className="exam-meta"><div><span>Date</span><strong>{exam.examDate || '—'}</strong></div><div><span>Academic year</span><strong>{exam.academicYear || '—'}</strong></div><div><span>Faculty</span><strong>{exam.facultyName || '—'}</strong></div><div><span>Marks · pass</span><strong>{exam.maxMarks ?? '—'} · {exam.passMarks ?? '—'}</strong></div></div>
        <div className="exam-card-actions">{staff && <button className="button button-outline" onClick={() => showResults(exam)}>View results</button>}{user?.role === 'FACULTY' && exam.sessionId && <button className="button button-primary" onClick={() => sessionAction(() => api.exams.submit(exam.examId),'Marks submitted to Admin.')}>Submit marks</button>}{admin && <select className="form-select status-select" value={exam.status} aria-label={`Set status for ${exam.examName}`} onChange={(event) => updateStatus(exam, event.target.value)}>{['SCHEDULED', 'COMPLETED', 'PUBLISHED'].map((status) => <option key={status}>{status}</option>)}</select>}</div>
      </article>)}</section>}

    {sessionOpen && <Modal title="Create semester examination session" onClose={() => setSessionOpen(false)} wide><form className="form-grid" onSubmit={createSession}>
      <label className="form-field"><span>Session name *</span><input className="form-control" name="sessionName" placeholder="Midterm 1" required/></label>
      <label className="form-field"><span>Academic year *</span><input className="form-control" name="academicYear" placeholder="2026-2027" required/></label>
      <label className="form-field"><span>Semester *</span><select className="form-select" name="semesterId" required defaultValue=""><option value="">Select semester</option>{[...new Map(assignments.map(a => [a.semesterId, a])).values()].map(a => <option key={a.semesterId} value={a.semesterId}>{a.semesterName || `Semester ${a.semesterNumber}`}</option>)}</select></label>
      <label className="form-field"><span>Subject assignments * (Ctrl/Cmd to select multiple)</span><select className="form-select" name="assignmentIds" multiple required size="5">{assignments.map(a => <option key={a.assignmentId} value={a.assignmentId}>{a.subjectName} · {a.facultyName} · {a.section} · {a.academicYear}</option>)}</select></label>
      <label className="form-field"><span>Exam date *</span><input className="form-control" type="date" name="examDate" required/></label>
      <label className="form-field"><span>Maximum marks *</span><input className="form-control" name="maxMarks" type="number" min="1" step="any" defaultValue="30" required/></label>
      <label className="form-field"><span>Passing marks *</span><input className="form-control" name="passMarks" type="number" min="0" step="any" defaultValue="12" required/></label>
      <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setSessionOpen(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Creating…' : 'Create session'}</button></div>
    </form><p className="small text-muted mt-2">This creates one exam record per selected assignment. Choose assignments belonging to the same semester and academic year.</p></Modal>}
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
      {staff && <form className="form-grid result-form" onSubmit={saveResult}><div className="field-span result-form-heading"><strong>Enter a student result</strong><small>The roster is loaded automatically for this subject, semester and academic year.</small></div><label className="form-field"><span>Eligible student *</span><select className="form-select" name="studentId" required defaultValue=""><option value="">Choose student…</option>{eligibleStudents.map(s => <option key={s.studentId} value={s.studentId}>{s.studentName} · {s.enrollmentNumber}</option>)}</select></label><label className="form-field"><span>Obtained marks *</span><input className="form-control" type="number" min="0" max={resultsExam.maxMarks} step="any" name="obtainedMarks" required /></label><label className="form-field field-span"><span>Remarks</span><input className="form-control" name="remarks" maxLength="500" /></label><div className="form-actions"><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save result'}</button></div></form>}
    </Modal>}
  </div>;
}

export default ExamsPage;
