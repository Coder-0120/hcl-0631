import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, BarChart3, BookOpen, CalendarDays, Check, ChevronDown, ClipboardCheck, GraduationCap, Landmark, Menu, ShieldCheck, UsersRound, X } from 'lucide-react';
import { format } from 'date-fns';
import { ThemeToggle, Brand } from '../components/common.jsx';

const reveal = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0.65, 0.3, 0.9] } },
};

function MotionSection({ children, className = '', id }) {
  const reduce = useReducedMotion();
  return <motion.section id={id} className={className} variants={reduce ? undefined : reveal} initial={reduce ? false : 'hidden'} whileInView={reduce ? undefined : 'visible'} viewport={{ once: true, amount: 0.14 }}>{children}</motion.section>;
}

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(0);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const links = [['Features', '#features'], ['Solutions', '#solutions'], ['Modules', '#modules'], ['Analytics', '#analytics'], ['About', '#about'], ['Contact', '#contact']];
  const closeMenu = () => setMenuOpen(false);
  return <div className="public-page">
    <motion.div className="scroll-progress" style={{ scaleX: scrollProgress }} aria-hidden="true" />
    <header className="public-nav">
      <a href="#home" className="brand-link" aria-label="CollegeERP home"><Brand /></a>
      <nav className={`public-links ${menuOpen ? 'public-links-open' : ''}`} aria-label="Main navigation">
        <a href="#home" onClick={closeMenu}>Home</a>{links.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
      </nav>
      <div className="nav-actions"><ThemeToggle /><Link className="button button-primary nav-login" to="/login">Login <ArrowUpRight size={15} /></Link>
        <button className="mobile-menu-toggle" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={21} /> : <Menu size={21} />}</button>
      </div>
    </header>

    <main>
      <section id="home" className="hero-section">
        <div className="hero-grain" />
        <motion.div className="hero-copy" initial={reduce ? false : { opacity: 0, x: -18 }} animate={reduce ? undefined : { opacity: 1, x: 0 }} transition={{ duration: .65, ease: 'easeOut' }}>
          <div className="hero-kicker"><span /> INSTITUTIONAL OPERATIONS, REIMAGINED</div>
          <h1>Empowering Institutions.<br /><em>Simplifying Education.</em></h1>
          <p>A smarter, connected and efficient way to manage academic operations, students, faculty and institutional performance.</p>
          <div className="hero-actions"><Link to="/login" className="button button-gold">Get started <ArrowRight size={16} /></Link><a className="button button-hero-outline" href="#features">Explore features <ArrowDown size={16} /></a></div>
          <div className="hero-trust"><ShieldCheck size={16} /><span>Role-aware access</span><i /> <span>One connected academic record</span></div>
        </motion.div>
        <motion.div className="hero-visual" aria-label="Illustration of the CollegeERP academic dashboard" initial={reduce ? false : { opacity: 0, y: 16 }} animate={reduce ? undefined : { opacity: 1, y: 0 }} transition={{ duration: .7, delay: .12, ease: 'easeOut' }}>
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <motion.div className="floating-seal" animate={reduce ? undefined : { y: [0, -5, 0] }} transition={reduce ? undefined : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}><GraduationCap size={23} /><span>LEARNING<br />IN MOTION</span></motion.div>
          <div className="dashboard-mock">
            <div className="mock-top"><Brand compact /><span>Institution overview</span><span className="mock-avatar">A</span></div>
            <div className="mock-welcome"><div><small>{format(new Date(), 'EEEE, dd MMMM').toUpperCase()}</small><h3>Institution overview</h3></div><span className="mock-period">Academic year</span></div>
            <div className="mock-stat-row"><div><small>Students</small><strong>—</strong><span>Current records</span></div><div><small>Faculty</small><strong>—</strong><span>Current records</span></div><div><small>Attendance</small><strong>—</strong><span>Recorded entries</span></div></div>
            <div className="mock-lower"><div className="mock-chart"><div className="mock-heading">Attendance distribution <small>LIVE DATA</small></div><div className="mock-chart-body"><div className="mock-donut"><span>—<small>records</small></span></div><div className="mock-legend"><i /> Present<i /> Absent<i /> Other</div></div></div><div className="mock-quote"><span>“</span><p>Clear records.<br />Confident decisions.</p><small>THE ACADEMIC OFFICE</small></div></div>
          </div>
            <div className="visual-caption">Designed around the work of higher education</div>
          </motion.div>
      </section>

      <section className="proof-strip">
        <div><span className="proof-icon"><Landmark size={17} /></span><div><strong>One connected record</strong><small>Academic data, in context</small></div></div>
        <div><span className="proof-icon"><ShieldCheck size={17} /></span><div><strong>Role-aware workflows</strong><small>Purposeful access by role</small></div></div>
        <div><span className="proof-icon"><BarChart3 size={17} /></span><div><strong>Live institutional view</strong><small>Powered by your backend data</small></div></div>
      </section>

      <MotionSection id="about" className="split-section about-section">
        <div className="editorial-art"><div className="art-arch"><div className="art-column" /><div className="art-column" /><div className="art-arch-top"><BookOpen size={44} strokeWidth={1.3} /></div><div className="art-step" /><div className="art-step art-step-two" /></div><div className="art-note"><span>ACADEMIC OFFICE</span><strong>Better systems<br />for better learning.</strong></div></div>
        <div className="section-copy"><div className="eyebrow">ABOUT COLLEGEERP</div><h2>More time for education.<br /><em>Less time chasing information.</em></h2><p>CollegeERP brings the everyday work of an institution into a single, considered workspace. Student records, faculty assignments, attendance, examinations and notices stay connected to the processes that use them.</p><p>Built around the real responsibilities of academic teams, it makes essential information easier to find and routine administration easier to manage.</p><a className="text-link" href="#solutions">See how it works <ArrowRight size={16} /></a></div>
      </MotionSection>

      <MotionSection id="features" className="feature-section">
        <div className="section-intro center-intro"><div className="eyebrow">WHY COLLEGEERP</div><h2>Institutional work,<br /><em>with more clarity.</em></h2><p>One coherent platform for the people and processes that keep an institution moving.</p></div>
        <div className="feature-grid">
          <Feature icon={UsersRound} number="01" title="A complete student record" text="Admissions, course placement, enrollment and attendance are connected to the student record." />
          <Feature icon={BookOpen} number="02" title="Academic structures that make sense" text="Departments, courses, semesters and subjects reflect the way your institution is organized." />
          <Feature icon={BarChart3} number="03" title="Insight from actual activity" text="View current institutional totals and attendance distributions drawn from the backend—not imagined trends." />
          <Feature icon={ShieldCheck} number="04" title="Access with purpose" text="Separate administrator, faculty and student experiences follow the permissions enforced by your API." />
        </div>
      </MotionSection>

      <MotionSection id="solutions" className="solutions-section">
        <div className="solutions-heading"><div className="eyebrow">DESIGNED FOR THE WHOLE INSTITUTION</div><h2>One platform.<br /><em>Many connected roles.</em></h2><p>Every role gets a focused view of the information they are permitted to use.</p></div>
        <div className="role-cards">
          <RoleCard number="01" title="Institution administrators" text="Oversee people, academic structures, enrollments, examinations and institutional notices from a single operational workspace." icon={Landmark} />
          <RoleCard number="02" title="Faculty" text="Review examination schedules, view published notices and record attendance through backend-authorized workflows." icon={GraduationCap} />
          <RoleCard number="03" title="Students" text="See your own attendance and published results, along with available examinations and institutional notices." icon={BookOpen} />
        </div>
      </MotionSection>

      <MotionSection id="modules" className="modules-section">
        <div className="modules-intro"><div className="eyebrow">ACADEMIC MANAGEMENT MODULES</div><h2>The details that<br /><em>keep learning on track.</em></h2><p>Purpose-built records for the essential flow of academic administration.</p><Link className="text-link" to="/login">Enter your workspace <ArrowRight size={16} /></Link></div>
        <div className="module-list">
          {[
            ['01', 'Student management', 'Admissions, course placement and student records'],
            ['02', 'Faculty management', 'Faculty profiles and department assignments'],
            ['03', 'Academic structure', 'Departments, courses, semesters and subjects'],
            ['04', 'Enrollment & progression', 'Academic-year records and semester promotion'],
            ['05', 'Attendance', 'Role-aware attendance marking and student history'],
            ['06', 'Examinations & results', 'Schedules, marks, grades and published results'],
            ['07', 'Institutional notices', 'Time-aware announcements for your community'],
          ].map(([number, title, detail]) => <div className="module-row" key={number}><span>{number}</span><div><strong>{title}</strong><small>{detail}</small></div><ArrowUpRight size={16} /></div>)}
        </div>
      </MotionSection>

      <MotionSection className="showcase-section student-showcase">
        <div className="showcase-card showcase-student">
          <div className="showcase-panel-top"><span className="showcase-kicker">STUDENT MANAGEMENT</span><span className="showcase-mark"><UsersRound size={16} /></span></div>
          <h3>Every student,<br /><em>seen in full.</em></h3>
          <p>Keep admission details, guardian contacts, course placement, and enrollment status together in a secure student record.</p>
          <div className="student-record-art"><div className="record-avatar">ST</div><div className="record-line wide" /><div className="record-line" /><div className="record-tag">ACTIVE · COURSE RECORD</div><div className="record-side"><span>ENROLLMENT</span><strong>Connected</strong></div></div>
        </div>
        <div className="showcase-card showcase-faculty">
          <div className="showcase-panel-top"><span className="showcase-kicker">FACULTY MANAGEMENT</span><span className="showcase-mark"><GraduationCap size={16} /></span></div>
          <h3>Give faculty<br /><em>a clear path.</em></h3>
          <p>Maintain staff profiles, qualifications, department affiliations and teaching assignments in the same academic system.</p>
          <div className="faculty-art"><div className="faculty-column"><span>DEPARTMENT</span><strong>Academic unit</strong><i /><i /><i /></div><div className="faculty-card"><GraduationCap size={25} /><small>FACULTY PROFILE</small><span>Role-aware</span></div><div className="faculty-connector" /></div>
        </div>
      </MotionSection>

      <MotionSection className="showcase-section attendance-exam-showcase">
        <div className="showcase-card attendance-showcase">
          <div className="showcase-panel-top"><span className="showcase-kicker">ATTENDANCE MANAGEMENT</span><span className="showcase-mark"><CalendarDays size={16} /></span></div>
          <h3>Presence, recorded<br /><em>with context.</em></h3>
          <p>Mark attendance against a student and faculty assignment, with date, status and remarks validated by the backend.</p>
          <div className="attendance-art"><div className="attendance-art-head"><span>BACKEND STATUS VALUES</span><strong>Attendance record</strong></div><div className="attendance-row"><span>Student attendance</span><i className="attendance-check">P</i><small>Present</small></div><div className="attendance-row"><span>Student attendance</span><i className="attendance-check attendance-late">L</i><small>Late</small></div><div className="attendance-row"><span>Student attendance</span><i className="attendance-check attendance-absent">A</i><small>Absent</small></div></div>
        </div>
        <div className="showcase-card examination-showcase">
          <div className="showcase-panel-top"><span className="showcase-kicker">EXAMINATIONS & RESULTS</span><span className="showcase-mark"><ClipboardCheck size={16} /></span></div>
          <h3>Results with<br /><em>the full picture.</em></h3>
          <p>Keep examination schedules, marks, percentages, grades and pass outcomes together—without inventing transcripts or GPA metrics.</p>
          <div className="exam-art"><div className="exam-art-header"><span>RESULT SUMMARY</span><b>Grade from response</b></div><div className="exam-art-score"><strong>—</strong><small>marks from backend</small></div><div className="exam-art-bar" /><div className="exam-art-meta"><span>Outcome</span><strong>Backend reported</strong></div></div>
        </div>
      </MotionSection>

      <MotionSection id="analytics" className="analytics-section">
        <div className="analytics-copy"><div className="eyebrow">ANALYTICS & REPORTING</div><h2>See what is happening.<br /><em>Not what we made up.</em></h2><p>CollegeERP visualizes the aggregate totals the backend actually provides. Attendance distributions and institutional counts are clearly labeled as current totals—never disguised as historical growth.</p><div className="integrity-note"><Check size={16} /> No fabricated trends. No synthetic records. Only what your system reports.</div></div>
        <div className="analytics-preview"><div className="preview-head"><div><small>INSTITUTION OVERVIEW</small><strong>Attendance distribution</strong></div><span>CURRENT TOTALS</span></div><div className="preview-chart"><div className="preview-donut"><div><strong>Live</strong><small>API totals</small></div></div><div className="preview-legend"><span><i className="legend-present" /> Present</span><span><i className="legend-absent" /> Absent</span><span><i className="legend-late" /> Late</span><span><i className="legend-leave" /> Leave</span></div></div><div className="preview-footer"><span>Attendance records</span><strong>Updates from your institution</strong></div></div>
      </MotionSection>

      <MotionSection className="security-section">
        <div className="security-icon"><ShieldCheck size={27} /></div><div><div className="eyebrow">SECURITY & AUTHENTICATION</div><h2>Access grounded in<br /><em>institutional responsibility.</em></h2><p>CollegeERP uses your backend’s bearer-token authentication and role permissions. The interface follows those boundaries; the server remains the source of truth.</p></div><div className="security-points"><span><Check size={15} /> Authenticated API requests</span><span><Check size={15} /> Admin, faculty and student experiences</span><span><Check size={15} /> Mandatory password-change flow</span><span><Check size={15} /> Logout and revoked-session handling</span></div>
      </MotionSection>

      <MotionSection className="benefit-section">
        <div className="eyebrow">THE COLLEGEERP ADVANTAGE</div><h2>Make room for<br /><em>the work that matters.</em></h2>
        <div className="benefit-grid"><div><span>01</span><strong>Less administrative friction</strong><p>Give staff a consistent way to maintain and find the records behind everyday decisions.</p></div><div><span>02</span><strong>Shared academic context</strong><p>Connect people, courses and attendance to the academic structures they belong to.</p></div><div><span>03</span><strong>Clearer next steps</strong><p>Put schedules, announcements and institutional totals in the right role’s hands.</p></div></div>
      </MotionSection>

      <MotionSection className="faq-section">
        <div className="faq-heading"><div className="eyebrow">FREQUENTLY ASKED QUESTIONS</div><h2>Good to know<br /><em>before you begin.</em></h2><p>Practical answers about using CollegeERP with your institution’s backend.</p></div>
        <div className="faq-list">{[
          ['Who can use CollegeERP?', 'The backend defines three roles: administrator, faculty, and student. Each authenticated role receives a focused experience, and the backend remains authoritative for access.'],
          ['Where does the dashboard data come from?', 'The administrator dashboard reads the live /dashboard/summary response. It shows current aggregate totals and does not invent historical trends or records.'],
          ['Can I change my password?', 'Yes. The secure password-change page submits the backend’s currentPassword and newPassword fields. After a successful change, the backend asks you to sign in again.'],
          ['What happens if I cannot access a feature?', 'The interface reports authorization errors from the server. Some backend operations are intentionally restricted; the client does not bypass those permissions.'],
          ['How do I connect a different backend?', 'Set VITE_API_BASE_URL in your environment file. The default is http://localhost:8080/api/v1.'],
        ].map(([question, answer], index) => <div className={`faq-item ${faqOpen === index ? 'faq-item-open' : ''}`} key={question}><button onClick={() => setFaqOpen(faqOpen === index ? -1 : index)} aria-expanded={faqOpen === index}><strong>{question}</strong><ChevronDown size={18} /></button>{faqOpen === index && <p>{answer}</p>}</div>)}</div>
      </MotionSection>

      <MotionSection id="contact" className="contact-section">
        <div className="contact-mark"><GraduationCap size={32} /></div><div className="eyebrow">A BETTER ACADEMIC WORKDAY STARTS HERE</div><h2>Bring your institution<br /><em>into clearer focus.</em></h2><p>Sign in to your CollegeERP workspace to continue.</p><Link className="button button-gold" to="/login">Go to login <ArrowRight size={16} /></Link>
      </MotionSection>
    </main>
    <footer className="public-footer"><div className="footer-main"><Brand /><p>Academic operations, made clear.</p><a href="#home">Back to top ↑</a></div><div className="footer-bottom"><span>© {new Date().getFullYear()} CollegeERP</span><span>Built for thoughtful academic administration</span><Link to="/login">Institution login</Link></div></footer>
  </div>;
}

function Feature({ icon: Icon, number, title, text }) {
  return <article className="feature-card"><div className="feature-top"><span><Icon size={19} /></span><small>{number}</small></div><h3>{title}</h3><p>{text}</p></article>;
}
function RoleCard({ number, title, text, icon: Icon }) {
  return <article className="role-card"><div className="role-card-head"><span>{number}</span><Icon size={19} /></div><h3>{title}</h3><p>{text}</p><a href="#modules" aria-label={`View ${title} modules`}><ArrowUpRight size={17} /></a></article>;
}

export default LandingPage;
