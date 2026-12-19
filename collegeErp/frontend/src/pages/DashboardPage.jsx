import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowUpRight, BookOpen, CalendarDays, ClipboardCheck, GraduationCap, Landmark, UsersRound, Mail, Phone, Briefcase, BookOpenCheck, Building2, UserRound, Award } from 'lucide-react';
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
  ['averageAttendanceRate', 'Average attendance', Award, 'Present and late records'],
];

const palette = ['#3977D5', '#16A085', '#E39B36', '#8B5CF6', '#E05D7A', '#0891B2'];
const departmentPalette = ['#3977D5', '#16A085', '#E39B36', '#8B5CF6', '#E05D7A', '#0891B2'];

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
  const [departmentStudents, setDepartmentStudents] = useState([]);
  const [departmentFaculty, setDepartmentFaculty] = useState([]);
  const [departmentPerformance, setDepartmentPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [summaryData, studentData, facultyData, courseData, sessionData] = await Promise.all([api.dashboard(), api.students.list({ page: 0, size: 500 }), api.faculty.list({ page: 0, size: 500 }), api.courses.list({ page: 0, size: 100 }), api.exams.sessions().catch(() => [])]);
      const attendanceTotal = Number(summaryData.presentCount||0)+Number(summaryData.absentCount||0)+Number(summaryData.lateCount||0)+Number(summaryData.leaveCount||0);
      setSummary({...summaryData, averageAttendanceRate: attendanceTotal ? Math.round((Number(summaryData.presentCount||0)+Number(summaryData.lateCount||0))*100/attendanceTotal) : 0});
      const courses = listItems(courseData);
      const courseDepartment = new Map(courses.map((c) => [String(c.courseId), c.departmentName || 'Unassigned']));
      const studentsByDepartment = new Map();
      listItems(studentData).filter((st) => st.status === 'ACTIVE').forEach((st) => { const name = courseDepartment.get(String(st.courseId)) || 'Unassigned'; studentsByDepartment.set(name, (studentsByDepartment.get(name) || 0) + 1); });
      const facultyByDepartment = new Map();
      listItems(facultyData).filter((f) => f.status === 'ACTIVE').forEach((f) => { const name = f.departmentName || 'Unassigned'; facultyByDepartment.set(name, (facultyByDepartment.get(name) || 0) + 1); });
      setDepartmentStudents([...studentsByDepartment].map(([department, total]) => ({ department, total })));
      setDepartmentFaculty([...facultyByDepartment].map(([department, total]) => ({ department, total })));
      const sessions = listItems(sessionData);
      const examGroups = await Promise.all(sessions.flatMap(session => (session.exams||[]).filter(exam => session.status === 'PUBLISHED' || exam.submissionStatus === 'APPROVED').map(async exam => ({ department: session.departmentName || 'Unassigned', rows: listItems(await api.exams.results(exam.examId).catch(() => [])) }))));
      const performance = new Map();
      examGroups.forEach(group => group.rows.forEach(row => { const item=performance.get(group.department)||{department:group.department,total:0,count:0}; item.total += Number(row.percentage||0); item.count += 1; performance.set(group.department,item); }));
      setDepartmentPerformance([...performance.values()].map(x=>({department:x.department,average:Number((x.total/x.count).toFixed(1))}))); 
    }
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
    <div className="admin-dashboard-intro">
      <div><span className="admin-dashboard-kicker">ADMINISTRATOR CONSOLE</span><h2>Academic operations at a glance</h2><p>Monitor student strength, faculty distribution and attendance across every department.</p></div>
      <div className="admin-dashboard-date"><CalendarDays size={16}/><span>{format(new Date(), 'EEEE, MMMM d, yyyy')}</span></div>
    </div>
    {loading ? <div className="stats-grid">{cards.map(([, title]) => <div className="stat-card skeleton-card" key={title}><span className="skeleton-line" /><span className="skeleton-block" /></div>)}</div>
      : error ? <ErrorState error={error} retry={load} />
        : <div className="stats-grid">{cards.map(([key, title, Icon, caption]) => <article className="stat-card" key={key}>
          <div className="stat-card-head"><span className="stat-icon"><Icon size={19} /></span><span className="stat-label">{title}</span></div>
          <div className="stat-value"><AnimatedNumber value={summary?.[key] ?? 0} /></div><div className="stat-caption">{caption}</div>
        </article>)}</div>}

    {error ? null : loading ? <div className="dashboard-chart-grid"><div className="panel chart-panel"><LoadingState /></div><div className="panel chart-panel"><LoadingState /></div></div> : <div className="dashboard-chart-grid">
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Student enrollment by department</h2><p>Active student records grouped through their course department</p></div></div>
        {departmentStudents.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={departmentStudents} margin={{ top: 8, right: 18, left: 6, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'}/><XAxis dataKey="department" tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 10 }} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltipStyle(theme)}/><Bar dataKey="total" name="Students" radius={[6,6,0,0]}>{departmentStudents.map((item, index) => <Cell key={item.department} fill={departmentPalette[index % departmentPalette.length]} />)}</Bar></BarChart></ResponsiveContainer></div> : <EmptyState title="No student records" text="Add students to see department enrollment."/>}
      </section>
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Faculty distribution by department</h2><p>Faculty headcount across academic departments</p></div></div>
        {departmentFaculty.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={departmentFaculty} layout="vertical" margin={{ top: 8, right: 18, left: 16, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'}/><XAxis type="number" allowDecimals={false} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 11 }} axisLine={false} tickLine={false}/><YAxis type="category" dataKey="department" width={125} tick={{ fill: theme === 'academic-dark' ? '#a9b8c8' : '#66788a', fontSize: 10 }} axisLine={false} tickLine={false}/><Tooltip contentStyle={tooltipStyle(theme)}/><Bar dataKey="total" name="Faculty" radius={[0,6,6,0]}>{departmentFaculty.map((item, index) => <Cell key={item.department} fill={departmentPalette[(index + 2) % departmentPalette.length]} />)}</Bar></BarChart></ResponsiveContainer></div> : <EmptyState title="No faculty records" text="Add faculty to see department distribution."/>}
      </section>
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
      <section className="panel chart-panel">
        <div className="panel-heading"><div><h2>Average examination performance by department</h2><p>Average percentage from recorded examination results</p></div></div>
        {departmentPerformance.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={260}><BarChart data={departmentPerformance} margin={{top:8,right:18,left:4,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'academic-dark' ? '#30445a' : '#e5e9ec'}/><XAxis dataKey="department" tick={{fill:theme === 'academic-dark'?'#a9b8c8':'#66788a',fontSize:10}}/><YAxis domain={[0,100]} tickFormatter={v=>`${v}%`}/><Tooltip contentStyle={tooltipStyle(theme)} formatter={v=>`${v}%`}/><Bar dataKey="average" name="Average performance" fill="#8B5CF6" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div> : <EmptyState title="No examination performance yet" text="Department comparison will appear after faculty submits marks and Admin approves them."/>}
      </section>
    </div>}
  </div>;
}

function FacultyDashboard() {
  const [profile, setProfile] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [exams, setExams] = useState([]);
  const [notices, setNotices] = useState([]);
  const [myAttendance, setMyAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [profileData, assignmentData, examData, noticeData] = await Promise.all([
        api.faculty.me(), api.assignments.mine(), api.exams.list(), api.notices.list(),
      ]);
      setProfile(profileData);
      setAssignments(listItems(assignmentData).filter((a) => a.isActive !== false));
      setExams(listItems(examData)); setNotices(listItems(noticeData));
      const activeAssignments = listItems(assignmentData).filter((a) => a.isActive !== false);
      const attendanceSets = await Promise.all(activeAssignments.map((a) => api.attendance.byAssignment(a.assignmentId).catch(() => [])));
      setMyAttendance(attendanceSets.flatMap((rows) => listItems(rows)));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || profile?.fullName || 'Faculty member';
  const uniqueSubjects = new Set(assignments.map((a) => a.subjectId)).size;
  const uniqueClasses = new Set(assignments.map((a) => `${a.courseId}-${a.semesterId}-${a.section}-${a.academicYear}`)).size;
  return <div className="page-content">
    <PageTitle eyebrow="Faculty workspace" title={`Welcome, ${profile?.firstName || 'Faculty'}`} description="Your teaching profile, assigned classes and academic updates." />
    {loading ? <LoadingState /> : error ? <ErrorState error={error} retry={load} /> : <>
      <section className="profile-hero panel">
        <div className="profile-avatar"><GraduationCap size={27}/></div>
        <div className="profile-hero-copy"><span className="eyebrow">Faculty profile</span><h2>{fullName}</h2><p>{profile?.designation || 'Faculty'} · {profile?.departmentName || 'Department not assigned'}</p></div>
        <div className="profile-code"><span>EMPLOYEE CODE</span><strong>{profile?.employeeCode || '—'}</strong></div>
      </section>
      <div className="profile-detail-grid">
        <ProfileDetail icon={Mail} label="Email" value={profile?.email}/>
        <ProfileDetail icon={Phone} label="Phone" value={profile?.phone}/>
        <ProfileDetail icon={Building2} label="Department" value={profile?.departmentName}/>
        <ProfileDetail icon={Briefcase} label="Qualification" value={profile?.qualification}/>
        <ProfileDetail icon={BookOpen} label="Specialization" value={profile?.specialization}/>
        <ProfileDetail icon={CalendarDays} label="Experience" value={profile?.experience != null ? `${profile.experience} years` : null}/>
      </div>
      <div className="stats-grid student-stats">
        <StatOverview title="Assigned subjects" count={uniqueSubjects} caption="Distinct subjects assigned" icon={BookOpenCheck}/>
        <StatOverview title="Teaching classes" count={uniqueClasses} caption="Course, semester and section groups" icon={UsersRound}/>
        <StatOverview title="Examinations" count={exams.length} caption="Institution examination schedule" icon={CalendarDays}/>
        <StatOverview title="Notices" count={notices.length} caption="Published announcements" icon={Landmark}/>
      </div>
      <div className="dashboard-chart-grid">
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>My students' attendance</h2><p>Attendance records for your assigned classes only</p></div></div>
          {myAttendance.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={['PRESENT','ABSENT','LATE','LEAVE'].map((status, i) => ({ name: status[0] + status.slice(1).toLowerCase(), value: myAttendance.filter((a) => a.status === status).length, color: ['#769789','#a96e72','#c5a46d','#7895b5'][i] })).filter((x) => x.value)} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84} paddingAngle={3}>{['PRESENT','ABSENT','LATE','LEAVE'].map((status, i) => ({name: status, color: ['#769789','#a96e72','#c5a46d','#7895b5'][i]})).filter((x) => myAttendance.some((a) => a.status === x.name)).map((x) => <Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div> : <EmptyState title="No attendance recorded" text="Attendance distribution will appear after you mark attendance."/>}
        </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Weekly attendance trend</h2><p>Attendance rate by weekday across your classes</p></div></div>
          {myAttendance.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><LineChart data={['Mon','Tue','Wed','Thu','Fri','Sat'].map((day, i) => { const rows = myAttendance.filter((a) => { const d = new Date(`${a.attendanceDate}T00:00:00`).getDay(); return (d === 0 ? 6 : d - 1) === i; }); const presentRows = rows.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length; return { day, rate: rows.length ? Math.round(presentRows / rows.length * 100) : 0 }; })}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day"/><YAxis domain={[0,100]} tickFormatter={(v) => `${v}%`}/><Tooltip formatter={(v) => `${v}%`}/><Line type="monotone" dataKey="rate" name="Attendance" stroke="#769789" strokeWidth={3} dot/></LineChart></ResponsiveContainer></div> : <EmptyState title="No weekly data" text="A weekly trend will appear after attendance is recorded."/>}
        </section>
      </div>
      <div className="portal-grid">
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>My assigned classes</h2><p>Only classes assigned to your faculty account</p></div><span className="subtle-count">{assignments.length}</span></div>
          {assignments.length ? <div className="compact-list">{assignments.map((a) => <div className="compact-row" key={a.assignmentId}><div><strong>{a.subjectName} <span className="muted-inline">({a.subjectCode || '—'})</span></strong><p>{a.courseName} · Semester {a.semesterNumber} · Section {a.section} · {a.academicYear}</p></div><StatusBadge value={a.isActive ? 'ACTIVE' : 'INACTIVE'}/></div>)}</div> : <EmptyState title="No classes assigned" text="Your assigned subjects and classes will appear here once the administrator assigns them."/>}
        </section>
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Published notices</h2><p>Institution announcements</p></div><span className="subtle-count">{notices.length}</span></div>
          {notices.length ? <div className="compact-list">{notices.slice(0,5).map((n) => <div className="compact-row" key={n.noticeId}><div><strong>{n.title}</strong><p>{n.publishDate || 'Recently published'}</p></div><ArrowUpRight size={15}/></div>)}</div> : <EmptyState title="No visible notices" text="Published announcements will appear here."/>}
        </section>
      </div>
    </>}
  </div>;
}

function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [exams, setExams] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true); setError('');
    try {
      const [profileData, attendanceData, resultData, examData, noticeData] = await Promise.all([
        api.students.me(), api.attendance.mine(), api.exams.mine(), api.exams.list(), api.notices.list(),
      ]);
      setProfile(profileData); setAttendance(listItems(attendanceData)); setResults(listItems(resultData));
      setExams(listItems(examData)); setNotices(listItems(noticeData));
    } catch (requestError) { setError(getErrorMessage(requestError)); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  const present = attendance.filter((a) => a.status === 'PRESENT' || a.status === 'LATE').length;
  const attendanceRate = attendance.length ? Math.round((present / attendance.length) * 100) : 0;
  const subjectAttendance = useMemo(() => {
    const subjects = new Map();
    attendance.forEach((record) => {
      const name = record.subjectName || 'Subject';
      const totals = subjects.get(name) || { subject: name, attended: 0, total: 0 };
      totals.total += 1;
      if (record.status === 'PRESENT' || record.status === 'LATE') totals.attended += 1;
      subjects.set(name, totals);
    });
    return [...subjects.values()]
      .map((item) => ({ ...item, rate: Math.round(item.attended / item.total * 100) }))
      .sort((a, b) => a.subject.localeCompare(b.subject));
  }, [attendance]);
  const examPerformance = useMemo(() => {
    const exams = new Map();
    const subjects = new Set();
    [...results].reverse().forEach((result) => {
      const examKey = result.sessionId != null ? `session-${result.sessionId}` : `exam-${result.examName}`;
      const exam = exams.get(examKey) || { exam: result.sessionName || result.examName };
      const subject = result.subjectName || result.examName;
      subjects.add(subject);
      exam[subject] = Number(result.percentage || 0);
      exams.set(examKey, exam);
    });
    return { data: [...exams.values()], subjects: [...subjects] };
  }, [results]);
  const fullName = [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Student';
  return <div className="page-content">
    <PageTitle eyebrow="Student workspace" title={`Welcome, ${profile?.firstName || 'Student'}`} description="Your personal academic profile, attendance, results and campus updates." />
    {loading ? <LoadingState /> : error ? <ErrorState error={error} retry={load} /> : <>
      <section className="profile-hero panel">
        <div className="profile-avatar"><GraduationCap size={27}/></div>
        <div className="profile-hero-copy"><span className="eyebrow">Student profile</span><h2>{fullName}</h2><p>{profile?.courseName || 'Course not assigned'} · Section {profile?.section || '—'}</p></div>
        <div className="profile-code"><span>ENROLLMENT NUMBER</span><strong>{profile?.enrollmentNumber || '—'}</strong></div>
      </section>
      <div className="profile-detail-grid">
        <ProfileDetail icon={Mail} label="Email" value={profile?.email}/>
        <ProfileDetail icon={Phone} label="Phone" value={profile?.phone}/>
        <ProfileDetail icon={BookOpen} label="Course" value={profile?.courseName}/>
        <ProfileDetail icon={UsersRound} label="Section" value={profile?.section}/>
        <ProfileDetail icon={CalendarDays} label="Admission date" value={profile?.admissionDate}/>
        <ProfileDetail icon={UserRound} label="Student status" value={profile?.status}/>
      </div>
      <div className="stats-grid student-stats">
        <StatOverview title="Attendance rate" count={`${attendanceRate}%`} caption={`${present} present / late out of ${attendance.length}`} icon={ClipboardCheck}/>
        <StatOverview title="Attendance records" count={attendance.length} caption="Personal attendance history" icon={CalendarDays}/>
        <StatOverview title="Published results" count={results.length} caption="Results released for you" icon={BookOpen}/>
        <StatOverview title="Available exams" count={exams.length} caption="Institution examination list" icon={Landmark}/>
      </div>
      <div className="dashboard-chart-grid mb-3"><section className="panel chart-panel"><div className="panel-heading"><div><h2>My attendance distribution</h2><p>Present, absent, late and leave records</p></div></div>
        {attendance.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><PieChart><Pie data={['PRESENT','ABSENT','LATE','LEAVE'].map((status, i) => ({ name: status[0] + status.slice(1).toLowerCase(), value: attendance.filter((a) => a.status === status).length, color: ['#16A085','#E05D7A','#E39B36','#3977D5'][i] })).filter((x) => x.value)} dataKey="value" nameKey="name" innerRadius={56} outerRadius={84} paddingAngle={3}>{['PRESENT','ABSENT','LATE','LEAVE'].map((status, i) => ({name: status, color: ['#16A085','#E05D7A','#E39B36','#3977D5'][i]})).filter((x) => attendance.some((a) => a.status === x.name)).map((x) => <Cell key={x.name} fill={x.color}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div> : <EmptyState title="No attendance yet" text="Your attendance chart will appear after records are added."/>}
      </section>
        <section className="panel chart-panel"><div className="panel-heading"><div><h2>Attendance by subject</h2><p>Attended percentage for each subject</p></div></div>
          {subjectAttendance.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={230}><BarChart data={subjectAttendance} margin={{top:8,right:16,left:0,bottom:8}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="subject" interval={0} tick={{fontSize:10}}/><YAxis domain={[0,100]} tickFormatter={(value)=>`${value}%`}/><Tooltip formatter={(value)=>[`${value}%`,'Attendance']}/><Bar dataKey="rate" name="Attendance" radius={[5,5,0,0]}>{subjectAttendance.map((item,index)=><Cell key={item.subject} fill={palette[index%palette.length]}/>)}</Bar></BarChart></ResponsiveContainer></div> : <EmptyState title="No subject attendance yet" text="Subject comparisons will appear after attendance is recorded."/>}
        </section>
      </div>
      <section className="panel chart-panel mb-3"><div className="panel-heading"><div><h2>Examination performance</h2><p>Your published subject-wise percentage</p></div></div>
        {examPerformance.data.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}><LineChart data={examPerformance.data} margin={{top:8,right:18,left:4,bottom:8}}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="exam" interval={0} tick={{fontSize:10}}/><YAxis domain={[0,100]} tickFormatter={value=>`${value}%`}/><Tooltip formatter={value=>[`${Number(value).toFixed(2)}%`,'Percentage']}/><Legend/>{examPerformance.subjects.map((subject,index)=><Line key={subject} type="monotone" dataKey={subject} name={subject} stroke={palette[index%palette.length]} strokeWidth={3} dot={{r:4}} activeDot={{r:6}} connectNulls={false}/>)}</LineChart></ResponsiveContainer></div> : <EmptyState title="No published performance yet" text="Your performance chart will appear after results are published."/>}
      </section>
      <div className="portal-grid">
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Recent results</h2><p>Your published examination performance</p></div></div>
          {results.length ? <div className="compact-list">{results.slice(0,5).map((item) => <div className="compact-row" key={item.resultId}><div><strong>{item.examName}</strong><p>{item.obtainedMarks ?? '—'} / {item.maxMarks ?? '—'} marks · {item.grade ?? 'Grade pending'}</p></div><StatusBadge value={item.passed ? 'PASSED' : 'NOT_PASSED'}/></div>)}</div> : <EmptyState title="No results released" text="Your results will appear here after they are published."/>}
        </section>
        <section className="panel portal-panel"><div className="panel-heading"><div><h2>Recent attendance</h2><p>Your latest subject-wise attendance</p></div></div>
          {attendance.length ? <div className="compact-list">{attendance.slice(0,5).map((item) => <div className="compact-row" key={item.attendanceId}><div><strong>{item.subjectName || 'Subject'}</strong><p>{item.attendanceDate || '—'} · {item.facultyName || 'Faculty not listed'}</p></div><StatusBadge value={item.status}/></div>)}</div> : <EmptyState title="No attendance recorded" text="Attendance will appear when faculty marks it for your classes."/>}
        </section>
      </div>
    </>}
  </div>;
}

function ProfileDetail({ icon: Icon, label, value }) {
  return <div className="profile-detail"><span className="profile-detail-icon"><Icon size={16}/></span><div><span>{label}</span><strong>{value || 'Not provided'}</strong></div></div>;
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
