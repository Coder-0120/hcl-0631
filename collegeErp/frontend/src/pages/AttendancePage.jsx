import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCheck, ClipboardList, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, LoadingState, PageTitle, StatusBadge } from '../components/common.jsx';

const statuses = ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'];

export default function AttendancePage() {
  const { user } = useAuth();
  const admin = user?.role === 'ADMIN';
  const student = user?.role === 'STUDENT';
  const faculty = user?.role === 'FACULTY';
  const [assignments, setAssignments] = useState([]);
  const [assignmentId, setAssignmentId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [roster, setRoster] = useState([]);
  const [records, setRecords] = useState([]);
  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadAssignments = useCallback(async () => {
    if (student) return;
    setLoading(true); setError('');
    try {
      const data = admin ? await api.assignments.list() : await api.assignments.mine();
      const active = listItems(data).filter((a) => a.isActive !== false);
      setAssignments(active);
      setAssignmentId((current) => current || (active[0] ? String(active[0].assignmentId) : ''));
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, [admin, student]);

  const loadRoster = useCallback(async () => {
    if (!assignmentId || student) return;
    setLoading(true); setError('');
    try {
      const data = await api.attendance.roster(assignmentId, date);
      const rows = listItems(data);
      setRoster(rows);
      setMarks(Object.fromEntries(rows.map((r) => [r.studentId, r.status || 'PRESENT'])));
      setRemarks(Object.fromEntries(rows.map((r) => [r.studentId, r.remarks || ''])));
    } catch (e) { setError(getErrorMessage(e)); setRoster([]); }
    finally { setLoading(false); }
  }, [assignmentId, date, student]);

  const loadStudentRecords = useCallback(async () => {
    setLoading(true); setError('');
    try { setRecords(listItems(await api.attendance.mine())); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { if (student) loadStudentRecords(); else loadAssignments(); }, [student, loadStudentRecords, loadAssignments]);
  useEffect(() => { if (!student && assignmentId) loadRoster(); }, [student, assignmentId, date, loadRoster]);

  const selectedAssignment = useMemo(() => assignments.find((a) => String(a.assignmentId) === assignmentId), [assignments, assignmentId]);
  const alreadyMarked = roster.filter((r) => r.status).length;
  const setAll = (status) => setMarks(Object.fromEntries(roster.map((r) => [r.studentId, status])));

  async function submitAttendance() {
    const pending = roster.filter((r) => !r.status);
    if (!pending.length) { toast('Attendance is already complete for this class and date.'); return; }
    setSaving(true);
    try {
      const result = await api.attendance.markBulk({
        assignmentId: Number(assignmentId), attendanceDate: date,
        records: pending.map((r) => ({ studentId: r.studentId, status: marks[r.studentId] || 'PRESENT', remarks: remarks[r.studentId] || null })),
      });
      toast.success(`Attendance saved for ${result.length} students.`);
      await loadRoster();
    } catch (e) { toast.error(getErrorMessage(e)); await loadRoster(); }
    finally { setSaving(false); }
  }

  return <div className="page-content">
    <PageTitle eyebrow="Academic operations" title={student ? 'My attendance' : 'Class attendance'} description={student ? 'Review your attendance history by subject and date.' : faculty ? 'Your assigned classes only. Select a class, review its roster and submit attendance for the whole class.' : 'Select a class and record attendance for all enrolled students in one submission.'} />
    {student ? <section className="panel data-panel">
      {loading ? <LoadingState label="Loading your attendance…" /> : error ? <ErrorState error={error} retry={loadStudentRecords} /> : records.length ? <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>Date</th><th>Subject</th><th>Faculty</th><th>Status</th><th>Remarks</th></tr></thead><tbody>{records.map((r) => <tr key={r.attendanceId}><td>{r.attendanceDate}</td><td>{r.subjectName}</td><td>{r.facultyName}</td><td><StatusBadge value={r.status} /></td><td>{r.remarks || '—'}</td></tr>)}</tbody></table></div> : <EmptyState title="No attendance yet" text="Your records will appear here after faculty marks attendance." />}
    </section> : <>
      {faculty && <div className="info-note"><ShieldCheck size={17} /> Faculty access is restricted on the server to assignments linked to your faculty account. You cannot open another faculty member's roster.</div>}
      <section className="panel p-3 mb-3">
        <div className="row g-3 align-items-end">
          <div className="col-lg-7"><label className="form-label">Assigned class / subject</label><select className="form-select" value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)} disabled={loading || !assignments.length}><option value="">Select a class</option>{assignments.map((a) => <option key={a.assignmentId} value={a.assignmentId}>{a.subjectName} · {a.courseName} · Sem {a.semesterNumber} · Section {a.section} · {a.academicYear}{admin ? ` · ${a.facultyName}` : ''}</option>)}</select></div>
          <div className="col-lg-3"><label className="form-label">Attendance date</label><input type="date" max={format(new Date(), 'yyyy-MM-dd')} className="form-control" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="col-lg-2"><button className="button button-secondary w-100" onClick={loadRoster} disabled={!assignmentId || loading}><RefreshCw size={15} /> Refresh</button></div>
        </div>
      </section>
      {selectedAssignment && <div className="stats-grid attendance-summary mb-3">
        <article className="stat-card mini-stat"><div className="stat-card-head"><Users size={16}/><span className="stat-label">Enrolled students</span></div><div className="stat-value">{roster.length}</div></article>
        <article className="stat-card mini-stat"><div className="stat-card-head"><CheckCheck size={16}/><span className="stat-label">Already marked</span></div><div className="stat-value">{alreadyMarked}</div></article>
        <article className="stat-card mini-stat"><div className="stat-card-head"><CalendarDays size={16}/><span className="stat-label">Pending</span></div><div className="stat-value">{roster.length - alreadyMarked}</div></article>
      </div>}
      <section className="panel data-panel">
        <div className="table-toolbar"><div><h3 className="panel-title mb-1">{selectedAssignment ? `${selectedAssignment.subjectName} · Section ${selectedAssignment.section}` : 'Class roster'}</h3><span className="text-muted small">{date} · {roster.length} enrolled students</span></div><div className="d-flex gap-2 flex-wrap"><button className="button button-secondary" onClick={() => setAll('PRESENT')} disabled={!roster.some((r) => !r.status)}>All present</button><button className="button button-secondary" onClick={() => setAll('ABSENT')} disabled={!roster.some((r) => !r.status)}>All absent</button><button className="button button-primary" onClick={submitAttendance} disabled={saving || !roster.some((r) => !r.status)}>{saving ? 'Saving…' : 'Save attendance'}</button></div></div>
        {loading ? <LoadingState label="Loading class roster…" /> : error ? <ErrorState error={error} retry={loadRoster} /> : !assignmentId ? <EmptyState title="Choose a class" text="Select one of your assigned subjects to load its student list." /> : roster.length === 0 ? <EmptyState title="No enrolled students found" text="Students must have an active enrollment in this course and semester before they appear here." /> : <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>Student</th><th>Enrollment no.</th><th>Attendance status</th><th>Remarks</th><th>Record</th></tr></thead><tbody>{roster.map((r) => <tr key={r.studentId}><td className="fw-semibold">{r.studentName}</td><td>{r.enrollmentNumber}</td><td><select className="form-select form-select-sm attendance-status-select" value={marks[r.studentId] || 'PRESENT'} onChange={(e) => setMarks((v) => ({ ...v, [r.studentId]: e.target.value }))} disabled={Boolean(r.status)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></td><td><input className="form-control form-control-sm" placeholder="Optional" value={remarks[r.studentId] || ''} onChange={(e) => setRemarks((v) => ({ ...v, [r.studentId]: e.target.value }))} disabled={Boolean(r.status)} /></td><td>{r.status ? <StatusBadge value={r.status} /> : <span className="text-muted small">Pending</span>}</td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </div>;
}
