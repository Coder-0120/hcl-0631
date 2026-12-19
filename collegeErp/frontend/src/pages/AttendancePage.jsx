import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, CheckCheck, RefreshCw, ShieldCheck, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { EmptyState, ErrorState, LoadingState, PageTitle, StatusBadge } from '../components/common.jsx';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../context/ThemeContext.jsx';

// Keep these values aligned with AttendanceStatus in the backend enum.
const statuses = ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'];
const palette = ['#769789', '#a96e72', '#c5a46d', '#7895b5'];

export default function AttendancePage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const admin = user?.role === 'ADMIN';
  const student = user?.role === 'STUDENT';
  const faculty = user?.role === 'FACULTY';
  const [assignments, setAssignments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [departmentId, setDepartmentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [assignmentId, setAssignmentId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [roster, setRoster] = useState([]);
  const [records, setRecords] = useState([]);
  const [marks, setMarks] = useState({});
  const [remarks, setRemarks] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [studentSubject, setStudentSubject] = useState('');
  const [studentDate, setStudentDate] = useState('');
  const [studentStatus, setStudentStatus] = useState('');

  const loadSetup = useCallback(async () => {
    if (student) return;
    setLoading(true); setError('');
    try {
      const [assignmentData, departmentData, courseData, semesterData] = await Promise.all([
        admin ? api.assignments.list() : api.assignments.mine(),
        admin ? api.departments.list({ page: 0, size: 100 }) : Promise.resolve([]),
        admin ? api.courses.list({ page: 0, size: 100 }) : Promise.resolve([]),
        admin ? api.semesters.list({ page: 0, size: 200 }) : Promise.resolve([]),
      ]);
      setAssignments(listItems(assignmentData).filter((a) => a.isActive !== false));
      setDepartments(listItems(departmentData)); setCourses(listItems(courseData)); setSemesters(listItems(semesterData));
    } catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, [admin, student]);

  const loadStudentRecords = useCallback(async () => {
    setLoading(true); setError('');
    try { setRecords(listItems(await api.attendance.mine())); }
    catch (e) { setError(getErrorMessage(e)); }
    finally { setLoading(false); }
  }, []);

  const loadRoster = useCallback(async () => {
    if (!assignmentId || student) return;
    setLoading(true); setError('');
    try {
      const rows = listItems(await api.attendance.roster(assignmentId, date));
      setRoster(rows);
      setMarks(Object.fromEntries(rows.map((r) => [r.studentId, r.status || 'PRESENT'])));
      setRemarks(Object.fromEntries(rows.map((r) => [r.studentId, r.remarks || ''])));
    } catch (e) { setError(getErrorMessage(e)); setRoster([]); }
    finally { setLoading(false); }
  }, [assignmentId, date, student]);

  useEffect(() => { if (student) loadStudentRecords(); else loadSetup(); }, [student, loadStudentRecords, loadSetup]);
  useEffect(() => { if (!student && assignmentId) loadRoster(); else if (!student) setRoster([]); }, [student, assignmentId, date, loadRoster]);

  const filteredCourses = courses.filter((c) => !departmentId || String(c.departmentId) === departmentId);
  const filteredSemesters = semesters.filter((s) => !courseId || String(s.courseId) === courseId);
  const filteredAssignments = useMemo(() => assignments.filter((a) => {
    if (admin && departmentId && String(a.departmentId) !== departmentId) return false;
    if (admin && courseId && String(a.courseId) !== courseId) return false;
    if (semesterId && String(a.semesterId) !== semesterId) return false;
    if (subjectId && String(a.subjectId) !== subjectId) return false;
    return true;
  }), [assignments, admin, departmentId, courseId, semesterId, subjectId]);
  const subjectOptions = useMemo(() => {
    const scoped = assignments.filter((a) => {
      if (admin && departmentId && String(a.departmentId) !== departmentId) return false;
      if (admin && courseId && String(a.courseId) !== courseId) return false;
      if (semesterId && String(a.semesterId) !== semesterId) return false;
      return true;
    });
    return [...new Map(scoped.map((a) => [a.subjectId, a])).values()];
  }, [assignments, admin, departmentId, courseId, semesterId]);
  const selectedAssignment = filteredAssignments.find((a) => String(a.assignmentId) === assignmentId);
  const alreadyMarked = roster.filter((r) => r.status).length;
  const setAll = (status) => setMarks(Object.fromEntries(roster.map((r) => [r.studentId, status])));

  async function submitAttendance() {
    if (!roster.length) return;
    setSaving(true);
    try {
      const result = await api.attendance.markBulk({
        assignmentId: Number(assignmentId), attendanceDate: date,
        records: roster.map((r) => ({ studentId: r.studentId, status: marks[r.studentId] || 'PRESENT', remarks: remarks[r.studentId] || null })),
      });
      toast.success(`Attendance saved/updated for ${result.length} students.`);
      await loadRoster();
    } catch (e) { toast.error(getErrorMessage(e)); await loadRoster(); }
    finally { setSaving(false); }
  }

  const studentSubjects = [...new Set(records.map((r) => r.subjectName).filter(Boolean))];
  const filteredStudentRecords = records.filter((r) => (!studentSubject || r.subjectName === studentSubject)
    && (!studentDate || r.attendanceDate === studentDate) && (!studentStatus || r.status === studentStatus));
  const studentDistribution = statuses.map((status, i) => ({ name: status === 'LEAVE' ? 'Leave' : status[0] + status.slice(1).toLowerCase(), value: records.filter((r) => r.status === status).length, color: palette[i] }));
  const studentPresent = records.filter((r) => r.status === 'PRESENT' || r.status === 'LATE').length;
  const studentRate = records.length ? Math.round(studentPresent / records.length * 100) : 0;

  return <div className="page-content">
    <PageTitle eyebrow="Academic operations" title={student ? 'My attendance' : 'Class attendance'} description={student ? 'Review and filter your personal attendance history.' : faculty ? 'Choose a semester and one of your assigned subjects, then mark or update its roster.' : 'Choose department, course, semester and subject before loading the class roster.'} />
    {student ? <>
      <div className="stats-grid attendance-summary mb-3">
        <article className="stat-card mini-stat"><div className="stat-label">Attendance rate</div><div className="stat-value">{studentRate}%</div></article>
        <article className="stat-card mini-stat"><div className="stat-label">Present</div><div className="stat-value">{studentDistribution[0].value}</div></article>
        <article className="stat-card mini-stat"><div className="stat-label">Absent</div><div className="stat-value">{studentDistribution[1].value}</div></article>
        <article className="stat-card mini-stat"><div className="stat-label">Late / Leave</div><div className="stat-value">{studentDistribution[2].value} / {studentDistribution[3].value}</div></article>
      </div>
      <section className="panel p-3 mb-3"><div className="row g-3 align-items-end">
        <div className="col-md-4"><label className="form-label">Subject</label><select className="form-select" value={studentSubject} onChange={(e) => setStudentSubject(e.target.value)}><option value="">All subjects</option>{studentSubjects.map((s) => <option key={s}>{s}</option>)}</select></div>
        <div className="col-md-4"><label className="form-label">Attendance date</label><input type="date" className="form-control" value={studentDate} onChange={(e) => setStudentDate(e.target.value)} /></div>
        <div className="col-md-4"><label className="form-label">Status</label><select className="form-select" value={studentStatus} onChange={(e) => setStudentStatus(e.target.value)}><option value="">All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
      </div></section>
      <div className="dashboard-chart-grid mb-3"><section className="panel chart-panel"><div className="panel-heading"><div><h2>My attendance distribution</h2><p>All recorded attendance entries</p></div></div>{loading ? <LoadingState /> : error ? <ErrorState error={error} retry={loadStudentRecords} /> : records.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={studentDistribution.filter((x) => x.value > 0)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>{studentDistribution.filter((x) => x.value > 0).map((x) => <Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div> : <EmptyState title="No attendance yet" text="Your chart will appear when attendance is recorded."/>}</section></div>
      <section className="panel data-panel">{loading ? <LoadingState /> : error ? <ErrorState error={error} retry={loadStudentRecords} /> : filteredStudentRecords.length ? <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>Date</th><th>Subject</th><th>Faculty</th><th>Status</th><th>Remarks</th></tr></thead><tbody>{filteredStudentRecords.map((r) => <tr key={r.attendanceId}><td>{r.attendanceDate}</td><td>{r.subjectName}</td><td>{r.facultyName}</td><td><StatusBadge value={r.status}/></td><td>{r.remarks || '—'}</td></tr>)}</tbody></table></div> : <EmptyState title="No matching attendance" text="Try changing or clearing your filters."/>}</section>
    </> : <>
      {faculty && <div className="info-note"><ShieldCheck size={17}/> Faculty access is restricted on the server to assignments linked to your account.</div>}
      <section className="panel p-3 mb-3"><div className="row g-3 align-items-end">
        {admin && <><div className="col-lg-3"><label className="form-label">Department</label><select className="form-select" value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setCourseId(''); setSemesterId(''); setSubjectId(''); setAssignmentId(''); }}><option value="">Choose department</option>{departments.map((d) => <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>)}</select></div>
        <div className="col-lg-3"><label className="form-label">Course</label><select className="form-select" value={courseId} onChange={(e) => { setCourseId(e.target.value); setSemesterId(''); setSubjectId(''); setAssignmentId(''); }} disabled={!departmentId}><option value="">Choose course</option>{filteredCourses.map((c) => <option key={c.courseId} value={c.courseId}>{c.courseName}</option>)}</select></div></>}
        <div className="col-lg-2"><label className="form-label">Semester</label><select className="form-select" value={semesterId} onChange={(e) => { setSemesterId(e.target.value); setSubjectId(''); setAssignmentId(''); }} disabled={admin ? !courseId : !assignments.length}><option value="">Choose semester</option>{(admin ? filteredSemesters : [...new Map(assignments.map((a) => [a.semesterId, a])).values()]).map((s) => <option key={s.semesterId} value={s.semesterId}>{s.semesterName || `Semester ${s.semesterNumber}`}</option>)}</select></div>
        <div className="col-lg-3"><label className="form-label">Subject</label><select className="form-select" value={subjectId} onChange={(e) => { setSubjectId(e.target.value); setAssignmentId(''); }} disabled={!semesterId}><option value="">Choose subject</option>{subjectOptions.map((a) => <option key={a.subjectId} value={a.subjectId}>{a.subjectName} · {a.subjectCode}</option>)}</select></div>
        {admin && <div className="col-lg-4"><label className="form-label">Faculty assignment / section</label><select className="form-select" value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)} disabled={!subjectId}><option value="">Choose assigned class</option>{filteredAssignments.map((a) => <option key={a.assignmentId} value={a.assignmentId}>{a.facultyName} · Section {a.section} · {a.academicYear}</option>)}</select></div>}
        {!admin && <div className="col-lg-4"><label className="form-label">Assigned subject / class</label><select className="form-select" value={assignmentId} onChange={(e) => setAssignmentId(e.target.value)} disabled={!subjectId}><option value="">Choose assigned class</option>{filteredAssignments.map((a) => <option key={a.assignmentId} value={a.assignmentId}>{a.subjectName} · Section {a.section} · {a.academicYear}</option>)}</select></div>}
        <div className="col-lg-3"><label className="form-label">Attendance date</label><input type="date" max={format(new Date(), 'yyyy-MM-dd')} className="form-control" value={date} onChange={(e) => setDate(e.target.value)}/></div>
        <div className="col-lg-2"><button className="button button-secondary w-100" onClick={loadRoster} disabled={!assignmentId || loading}><RefreshCw size={15}/> Load roster</button></div>
      </div></section>
      {selectedAssignment && <div className="stats-grid attendance-summary mb-3"><article className="stat-card mini-stat"><div className="stat-card-head"><Users size={16}/><span className="stat-label">Enrolled students</span></div><div className="stat-value">{roster.length}</div></article><article className="stat-card mini-stat"><div className="stat-card-head"><CheckCheck size={16}/><span className="stat-label">Already marked</span></div><div className="stat-value">{alreadyMarked}</div></article><article className="stat-card mini-stat"><div className="stat-card-head"><CalendarDays size={16}/><span className="stat-label">Not yet marked</span></div><div className="stat-value">{roster.length - alreadyMarked}</div></article></div>}
      <section className="panel data-panel"><div className="table-toolbar"><div><h3 className="panel-title mb-1">{selectedAssignment ? `${selectedAssignment.subjectName} · Section ${selectedAssignment.section}` : (admin ? 'Attendance register' : 'Class roster')}</h3><span className="text-muted small">{date} · {roster.length} enrolled students</span></div><div className="d-flex gap-2 flex-wrap"><button className="button button-secondary" onClick={() => setAll('PRESENT')} disabled={!roster.length}>All present</button><button className="button button-secondary" onClick={() => setAll('ABSENT')} disabled={!roster.length}>All absent</button><button className="button button-primary" onClick={submitAttendance} disabled={saving || !roster.length}>{saving ? 'Saving…' : alreadyMarked ? 'Save / update attendance' : 'Save attendance'}</button></div></div>
        {loading ? <LoadingState label={admin ? "Loading attendance register…" : "Loading class roster…"}/> : error ? <ErrorState error={error} retry={loadRoster}/> : !assignmentId ? <EmptyState title={admin ? "Choose an assigned class" : "Choose a class"} text="Select the department/course/semester/subject and assigned class to load attendance records."/> : !roster.length ? <EmptyState title="No enrolled students found" text="Students need an active enrollment in this course and semester."/> : <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>Student</th><th>Enrollment no.</th><th>Attendance status</th><th>Remarks</th><th>Record</th></tr></thead><tbody>{roster.map((r) => <tr key={r.studentId}><td className="fw-semibold">{r.studentName}</td><td>{r.enrollmentNumber}</td><td><select className="form-select form-select-sm attendance-status-select" value={marks[r.studentId] || 'PRESENT'} onChange={(e) => setMarks((v) => ({...v, [r.studentId]: e.target.value}))}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></td><td><input className="form-control form-control-sm" placeholder="Optional" value={remarks[r.studentId] || ''} onChange={(e) => setRemarks((v) => ({...v, [r.studentId]: e.target.value}))}/></td><td>{r.status ? <StatusBadge value="RECORDED"/> : <span className="text-muted small">Pending</span>}</td></tr>)}</tbody></table></div>}
      </section>
    </>}
  </div>;
}
