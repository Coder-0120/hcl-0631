import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Landmark, UsersRound } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { format } from 'date-fns';
import { api, listItems } from '../api/services.js';
import { getErrorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { EmptyState, ErrorState, LoadingState, PageTitle, StatusBadge } from '../components/common.jsx';

const cards = [
  ['totalStudents', 'Total students', UsersRound, 'Enrolled student records'],
  ['totalFaculty', 'Total faculty', GraduationCap, 'Faculty profiles'],
  ['totalDepartments', 'Departments', Landmark, 'Academic departments'],
  ['totalCourses', 'Courses', BookOpen, 'Programs offered'],
  ['totalSubjects', 'Subjects', ClipboardCheck, 'Subjects configured'],
  ['totalEnrollments', 'Enrollments', CalendarDays, 'Academic registrations'],
  ['totalAttendance', 'Attendance records', ClipboardCheck, 'Recorded attendance'],
];

const palette = ['#486581', '#c5a46d', '#769789', '#a96e72'];

export default function DashboardPage() {
  const { user } = useAuth();
  const role = user?.role;
  if (role === 'ADMIN') return <AdminDashboard />;
  if (role === 'FACULTY') return <FacultyDashboard />;
  return <StudentDashboard />;
}

function AdminDashboard() {
  const { theme } = useTheme();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try { setSummary(await api.dashboard()); }
    catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const attendance = useMemo(() => summary ? [
    { name: 'Present', value: summary.presentCount || 0 },
    { name: 'Absent', value: summary.absentCount || 0 },
    { name: 'Late', value: summary.lateCount || 0 },
    { name: 'Leave', value: summary.leaveCount || 0 },
  ] : [], [summary]);
  const institutional = useMemo(() => summary ? [
    { name: 'Students', total: summary.totalStudents || 0 },
    { name: 'Faculty', total: summary.totalFaculty || 0 },
    { name: 'Departments', total: summary.totalDepartments || 0 },
    { name: 'Courses', total: summary.totalCourses || 0 },
    { name: 'Subjects', total: summary.totalSubjects || 0 },
  ] : [], [summary]);

  return <div className="page-content">
    <PageTitle eyebrow={format(new Date(), 'EEEE, MMMM d, yyyy')} title="Institution overview" description="A clear view of academic operations across your institution." />
    {loading ? <div className="stats-grid">{cards.map(([, title]) => <div className="stat-card skeleton-card" key={title}><span className="skeleton-line" /><span className="skeleton-block" /></div>)}</div>
      : error ? <ErrorState error={error} retry={load} />
        : <div className="stats-grid">{cards.map(([key, title, Icon, caption]) => <article className="stat-card" key={key}>
          <div className="stat-card-head"><span className="stat-icon"><Icon size={19} /></span><span className="stat-label">{title}</span></div>
          <div className="stat-value"><AnimatedNumber value={summary?.[key] ?? 0} /></div><div className="stat-caption">{caption}</div>
        </article>)}</div>}

    {error ? null : loading ? <div className="dashboard-chart-grid"><div className="panel chart-panel"><LoadingState /></div><div className="panel chart-panel"><LoadingState /></div></div> : <div className="dashboard-chart-grid">
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Attendance distribution</h2><p>Recorded attendance by status · all time</p></div><span className="chart-caption">Current aggregate</span></div>
        {attendance.every((item) => item.value === 0) ? <EmptyState title="No attendance records" text="Distribution will appear after attendance is recorded." />
          : <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><PieChart>
            <Pie data={attendance} dataKey="value" nameKey="name" innerRadius={66} outerRadius={94} paddingAngle={3}>
              {attendance.map((entry, index) => <Cell key={entry.name} fill={palette[index]} />)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle(theme)} /><Legend />
          </PieChart></ResponsiveContainer></div>}
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Attendance comparison</h2><p>Aggregate records by backend status</p></div><span className="chart-caption">Current totals</span></div>
        {attendance.every((item) => item.value === 0) ? <EmptyState title="No attendance records" text="Status totals will appear after attendance is recorded." />
          : <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={attendance} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'} />
            <XAxis dataKey="name" tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle(theme)} /><Bar dataKey="value" name="Records" radius={[4, 4, 0, 0]}>{attendance.map((item, index) => <Cell key={item.name} fill={palette[index]} />)}</Bar>
          </BarChart></ResponsiveContainer></div>}
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Institutional totals</h2><p>Current aggregate records</p></div><span className="chart-caption">No historical trend data</span></div>
        {institutional.every((item) => item.total === 0) ? <EmptyState title="No institutional totals yet" text="Add departments, courses, students, or faculty to see an overview." />
          : <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={institutional} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'} />
            <XAxis dataKey="name" tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle(theme)} /><Bar dataKey="total" name="Records" radius={[4, 4, 0, 0]}>{institutional.map((item, index) => <Cell key={item.name} fill={palette[index % palette.length]} />)}</Bar>
          </BarChart></ResponsiveContainer></div>}
      </section>
      <section className="panel chart-panel student-faculty-chart">
        <div className="panel-heading"><div><h2>Student & faculty comparison</h2><p>Current people records</p></div></div>
        {summary?.totalStudents === 0 && summary?.totalFaculty === 0 ? <EmptyState title="No people records yet" text="Student and faculty totals will appear here." />
          : <div className="chart-wrap"><ResponsiveContainer width="100%" height={210}><BarChart data={[{ name: 'Institution', Students: summary?.totalStudents || 0, Faculty: summary?.totalFaculty || 0 }]} margin={{ top: 8, right: 16, left: -15, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'} />
            <XAxis dataKey="name" tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle(theme)} /><Legend /><Bar dataKey="Students" fill="#486581" radius={[4, 4, 0, 0]} /><Bar dataKey="Faculty" fill="#c5a46d" radius={[4, 4, 0, 0]} />
          </BarChart></ResponsiveContainer></div>}
      </section>
    </div>}
  </div>;
}

function FacultyDashboard() {
  const [exams, setExams] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [examData, noticeData] = await Promise.all([api.exams.list(), api.notices.list()]);
      setExams(listItems(examData)); setNotices(listItems(noticeData));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <div className="page-content">
    <PageTitle eyebrow="Faculty workspace" title="Welcome back" description="Your teaching workspace, schedules, and institutional announcements." />
    {error ? <ErrorState error={error} retry={load} /> : loading ? <LoadingState /> : <>
      <div className="notice-banner"><div className="notice-banner-icon"><GraduationCap size={22} /></div><div><strong>Academic records, in one place</strong><p>Use the sidebar to review examinations, mark attendance for assigned classes, and read published notices.</p></div><ArrowUpRight size={19} /></div>
      <div className="portal-grid">
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Examination schedule</h2><p>Schedules available to your role</p></div><span className="subtle-count">{exams.length}</span></div>
          {exams.length ? <div className="compact-list">{exams.slice(0, 5).map((exam) => <div className="compact-row" key={exam.examId}><div><strong>{exam.examName}</strong><p>{exam.subjectName || 'Subject not specified'} · {exam.examDate || 'Date pending'}</p></div><StatusBadge value={exam.status} /></div>)}</div> : <EmptyState title="No examinations scheduled" text="Examinations will appear here when the institution publishes them." />}
        </section>
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Published notices</h2><p>Updates from your institution</p></div><span className="subtle-count">{notices.length}</span></div>
          {notices.length ? <div className="compact-list">{notices.slice(0, 5).map((notice) => <div className="compact-row" key={notice.noticeId}><div><strong>{notice.title}</strong><p>{notice.publishDate || 'Recently published'}</p></div><ArrowUpRight size={15} /></div>)}</div> : <EmptyState title="No visible notices" text="Published announcements will appear here." />}
        </section>
          <section className="panel portal-panel"><div className="panel-heading"><div><h2>Assigned subjects</h2><p>Faculty subject assignments</p></div></div><EmptyState title="Assignment list unavailable" text="The current backend restricts faculty-subject assignment listings to administrators. Ask an administrator to share your assignment details." /></section>
        </div>
        <div className="info-note">Faculty attendance entry remains available; assignment authorization is enforced by the backend.</div>
    </>}
  </div>;
}

function StudentDashboard() {
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [exams, setExams] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [attendanceData, resultData, examData, noticeData] = await Promise.all([
        api.attendance.mine(), api.exams.mine(), api.exams.list(), api.notices.list(),
      ]);
      setAttendance(listItems(attendanceData)); setResults(listItems(resultData));
      setExams(listItems(examData)); setNotices(listItems(noticeData));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <div className="page-content">
    <PageTitle eyebrow="Student workspace" title="Your academic overview" description="Attendance, examination results, upcoming schedules, and notices." />
    {loading ? <LoadingState /> : error ? <ErrorState error={error} retry={load} /> : <>
      <div className="stats-grid student-stats">
        <StatOverview title="Attendance records" count={attendance.length} caption="Personal attendance history" icon={ClipboardCheck} />
        <StatOverview title="Published results" count={results.length} caption="Results released for you" icon={BookOpen} />
        <StatOverview title="Available exams" count={exams.length} caption="Institution examination list" icon={CalendarDays} />
        <StatOverview title="Visible notices" count={notices.length} caption="Published announcements" icon={Landmark} />
      </div>
      <div className="portal-grid">
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Recent results</h2><p>Marks returned by the examination API</p></div></div>
          {results.length ? <div className="compact-list">{results.slice(0, 5).map((item) => <div className="compact-row" key={item.resultId}><div><strong>{item.examName}</strong><p>{item.obtainedMarks ?? '—'} / {item.maxMarks ?? '—'} marks · {item.grade ?? 'Grade pending'}</p></div><StatusBadge value={item.passed ? 'PASSED' : 'NOT_PASSED'} /></div>)}</div> : <EmptyState title="No results released" text="Your results will appear here after they are published." />}
        </section>
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Attendance overview</h2><p>Your recorded attendance</p></div></div>
          {attendance.length ? <div className="compact-list">{attendance.slice(0, 5).map((item) => <div className="compact-row" key={item.attendanceId}><div><strong>{item.subjectName || 'Subject'}</strong><p>{item.attendanceDate || '—'} · {item.facultyName || 'Faculty not listed'}</p></div><StatusBadge value={item.status} /></div>)}</div> : <EmptyState title="No attendance recorded" text="Attendance will appear when it is marked for your classes." />}
        </section>
      </div>
    </>}
  </div>;
}

function StatOverview({ title, count, caption, icon: Icon }) {
  return <article className="stat-card"><div className="stat-card-head"><span className="stat-icon"><Icon size={19} /></span><span className="stat-label">{title}</span></div><div className="stat-value">{count}</div><div className="stat-caption">{caption}</div></article>;
}

function AnimatedNumber({ value }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) { setShown(value); return undefined; }
    let frame;
    const start = performance.now();
    const duration = 550;
    const update = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(Number(value) * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [reduce, value]);
  return new Intl.NumberFormat().format(shown);
}

function tooltipStyle(theme) {
  return { background: theme === 'academic-dark' ? '#192b40' : '#ffffff', border: `1px solid ${theme === 'academic-dark' ? '#30445a' : '#e1e6e9'}`, borderRadius: 4, color: theme === 'academic-dark' ? '#edf1f4' : '#243b53' };
}
