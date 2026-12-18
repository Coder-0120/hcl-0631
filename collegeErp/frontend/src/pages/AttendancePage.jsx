import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Plus, Search, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { EmptyState, ErrorState, LoadingState, Modal, PageTitle, StatusBadge } from '../components/common.jsx';
import { format } from 'date-fns';

const attendanceStatuses = ['PRESENT', 'ABSENT', 'LATE', 'LEAVE'];
const chartColors = ['#688b78', '#b86b70', '#c5a46d', '#486581'];

function chartTooltipStyle(theme) {
  const dark = theme === 'academic-dark';
  return {
    background: dark ? '#192b40' : '#ffffff',
    border: `1px solid ${dark ? '#30445a' : '#e1e6e9'}`,
    borderRadius: 4,
    color: dark ? '#edf1f4' : '#243b53',
  };
}

export function AttendancePage() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const admin = user?.role === 'ADMIN';
  const student = user?.role === 'STUDENT';
  const [records, setRecords] = useState([]);
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [assignmentFilter, setAssignmentFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  async function load() {
    setLoading(true); setError('');
    try {
      let data = [];
      if (student) data = await api.attendance.mine();
      else if (admin && !assignmentFilter) data = await api.attendance.list();
      else if (assignmentFilter) data = await api.attendance.byAssignment(assignmentFilter, dateFilter || undefined);
      setRecords(listItems(data));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [student, admin, assignmentFilter, dateFilter]);

  useEffect(() => {
    if (!admin || student) return;
    Promise.all([api.students.list(), api.assignments.list()]).then(([studentData, assignmentData]) => {
      setStudents(listItems(studentData).filter((studentRecord) => studentRecord.status === 'ACTIVE'));
      setAssignments(listItems(assignmentData).filter((assignmentRecord) => assignmentRecord.isActive !== false));
    }).catch((requestError) => toast.error(getErrorMessage(requestError)));
  }, [admin, student]);

  const distribution = useMemo(() => attendanceStatuses.map((status) => ({ name: status, total: records.filter((row) => row.status === status).length })), [records]);
  const visibleRecords = useMemo(() => !dateFilter || !admin || assignmentFilter ? records.filter((row) => !dateFilter || row.attendanceDate === dateFilter) : records, [admin, assignmentFilter, dateFilter, records]);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const body = {
      studentId: Number(form.get('studentId')),
      assignmentId: Number(form.get('assignmentId')),
      attendanceDate: form.get('attendanceDate'),
      status: form.get('status'),
      remarks: form.get('remarks') || null,
    };
    if (!Number.isInteger(body.studentId) || body.studentId < 1 || !Number.isInteger(body.assignmentId) || body.assignmentId < 1) {
      toast.error('Enter valid student and assignment IDs.'); return;
    }
    setSaving(true);
    try {
      await api.attendance.mark(body);
      toast.success('Attendance recorded.');
      setModal(false);
      setAssignmentFilter(String(body.assignmentId));
      setDateFilter(body.attendanceDate);
      await load();
    } catch (requestError) { toast.error(getErrorMessage(requestError)); }
    finally { setSaving(false); }
  }

  return <div className="page-content">
    <PageTitle eyebrow="Attendance management" title={student ? 'My attendance' : 'Attendance'} description={student ? 'Review attendance records returned for your account.' : 'Record attendance for an authorized class and review recorded entries.'}
      actions={!student && <button className="button button-primary" onClick={() => setModal(true)}><Plus size={16} /> Mark attendance</button>} />
    {!student && <div className="info-note"><ShieldCheck size={17} /> Attendance permissions are checked by the backend. Faculty can submit attendance for permitted assignments; this backend does not expose a faculty assignment-list endpoint.</div>}
    <div className="stats-grid attendance-summary">
      {attendanceStatuses.map((status, index) => <article className="stat-card mini-stat" key={status}><div className="stat-card-head"><span className={`attendance-dot dot-${status.toLowerCase()}`} /><span className="stat-label">{status}</span></div><div className="stat-value">{loading ? '—' : distribution[index].total}</div><div className="stat-caption">Records in this view</div></article>)}
    </div>
    <section className="panel data-panel">
      <div className="table-toolbar">
        {!student && <label className="search-field filter-id"><Search size={16} /><input type="number" min="1" value={assignmentFilter} onChange={(event) => setAssignmentFilter(event.target.value)} placeholder="Assignment ID" aria-label="Filter by assignment ID" /></label>}
        <label className="filter-date"><span>Date</span><input type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} aria-label="Filter attendance by date" /></label>
        <span className="record-count">{visibleRecords.length} entries</span>
      </div>
      {loading ? <LoadingState label="Loading attendance…" /> : error ? <ErrorState error={error} retry={load} /> : visibleRecords.length === 0
        ? <EmptyState title="No attendance records" text={student ? 'Attendance will appear when it is marked for your classes.' : admin ? 'No entries match this view. Mark attendance or adjust your filters.' : 'Enter an assignment ID to load its attendance. You can record attendance for permitted assignments.'} />
        : <div className="table-responsive"><table className="table app-table align-middle mb-0"><thead><tr><th>Date</th>{!student && <th>Student</th>}<th>Subject</th><th>Faculty</th><th>Assignment</th><th>Status</th><th>Remarks</th></tr></thead><tbody>
          {visibleRecords.map((record) => <tr key={record.attendanceId}><td>{record.attendanceDate || '—'}</td>{!student && <td><strong>{record.studentName || 'Student'}</strong><small className="table-subline">{record.enrollmentNumber || ''}</small></td>}<td>{record.subjectName || '—'}</td><td>{record.facultyName || '—'}</td><td>{record.assignmentId}</td><td><StatusBadge value={record.status} /></td><td>{record.remarks || '—'}</td></tr>)}
        </tbody></table></div>}
    </section>
    {distribution.some((item) => item.total > 0) && <section className="panel chart-panel attendance-chart-panel"><div className="panel-heading"><div><h2>Attendance distribution</h2><p>Current records in this view</p></div></div><div className="attendance-visualizations">
      <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={distribution.filter((item) => item.total > 0)} dataKey="total" nameKey="name" innerRadius={62} outerRadius={90} paddingAngle={3}>{distribution.filter((item) => item.total > 0).map((item) => <Cell key={item.name} fill={chartColors[attendanceStatuses.indexOf(item.name)]} />)}</Pie><Tooltip contentStyle={chartTooltipStyle(theme)} /></PieChart></ResponsiveContainer></div>
      <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}><BarChart data={distribution} margin={{ left: -18, right: 12, top: 10 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'} /><XAxis dataKey="name" tick={{ fontSize: 11, fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a' }} /><YAxis allowDecimals={false} tick={{ fontSize: 11, fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a' }} /><Tooltip contentStyle={chartTooltipStyle(theme)} /><Bar dataKey="total" fill="#486581" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
    </div></section>}

    {modal && <Modal title="Mark attendance" onClose={() => setModal(false)}><form className="form-grid" onSubmit={submit}>
      {admin ? <label className="form-field field-span"><span>Student *</span><select name="studentId" className="form-select" required defaultValue=""><option value="">Select student…</option>{students.map((record) => <option value={record.studentId} key={record.studentId}>{record.enrollmentNumber} · {[record.firstName, record.lastName].filter(Boolean).join(' ')}</option>)}</select></label>
        : <label className="form-field field-span"><span>Student ID *</span><input className="form-control" type="number" name="studentId" min="1" required placeholder="Student record ID" /></label>}
      {admin ? <label className="form-field field-span"><span>Faculty assignment *</span><select name="assignmentId" className="form-select" required defaultValue=""><option value="">Select assignment…</option>{assignments.map((item) => <option value={item.assignmentId} key={item.assignmentId}>{item.subjectName} · {item.facultyName} · {item.section} ({item.academicYear})</option>)}</select></label>
        : <label className="form-field field-span"><span>Assignment ID *</span><input className="form-control" type="number" name="assignmentId" min="1" required placeholder="Assignment ID provided by your institution" /></label>}
      <label className="form-field"><span>Attendance date *</span><input className="form-control" type="date" name="attendanceDate" required defaultValue={format(new Date(), 'yyyy-MM-dd')} /></label>
      <label className="form-field"><span>Status *</span><select className="form-select" name="status" required defaultValue="PRESENT">{attendanceStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
      <label className="form-field field-span"><span>Remarks</span><textarea className="form-control" name="remarks" maxLength="500" rows="3" placeholder="Optional note for this record" /></label>
      <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setModal(false)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? 'Saving…' : 'Record attendance'}</button></div>
    </form></Modal>}
  </div>;
}

export default AttendancePage;
