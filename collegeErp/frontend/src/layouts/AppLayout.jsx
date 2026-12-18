import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Bell, BookOpen, Building2, CalendarCheck, CalendarDays, ChevronDown, ChevronRight, ClipboardList, GraduationCap, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck, UsersRound, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Brand, ThemeToggle } from '../components/common.jsx';

const navigation = {
  ADMIN: [
    { label: 'Dashboard', to: '/app', icon: LayoutDashboard },
    { section: 'ACADEMIC STRUCTURE' },
    { label: 'Departments', to: '/app/departments', icon: Building2 },
    { label: 'Courses', to: '/app/courses', icon: BookOpen },
    { label: 'Semesters', to: '/app/semesters', icon: CalendarDays },
    { label: 'Subjects', to: '/app/subjects', icon: ClipboardList },
    { section: 'PEOPLE & OPERATIONS' },
    { label: 'Students', to: '/app/students', icon: UsersRound },
    { label: 'Faculty', to: '/app/faculty', icon: GraduationCap },
    { label: 'Enrollments', to: '/app/enrollments', icon: CalendarCheck },
    { label: 'Assignments', to: '/app/assignments', icon: BookOpen },
    { label: 'Attendance', to: '/app/attendance', icon: CalendarCheck },
    { label: 'Examinations', to: '/app/exams', icon: ClipboardList },
    { label: 'Notices', to: '/app/notices', icon: Bell },
    { label: 'Results', to: '/app/results', icon: BookOpen },
  ],
  FACULTY: [
    { label: 'Dashboard', to: '/app', icon: LayoutDashboard },
    { section: 'TEACHING' },
    { label: 'Attendance', to: '/app/attendance', icon: CalendarCheck },
    { label: 'Examinations', to: '/app/exams', icon: ClipboardList },
    { label: 'Results', to: '/app/results', icon: BookOpen },
    { label: 'Notices', to: '/app/notices', icon: Bell },
  ],
  STUDENT: [
    { label: 'Dashboard', to: '/app', icon: LayoutDashboard },
    { section: 'MY ACADEMICS' },
    { label: 'My attendance', to: '/app/attendance', icon: CalendarCheck },
    { label: 'Examinations', to: '/app/exams', icon: ClipboardList },
    { label: 'My results', to: '/app/results', icon: BookOpen },
    { label: 'Notices', to: '/app/notices', icon: Bell },
  ],
};

const titles = {
  '/app': 'Dashboard', '/app/students': 'Students', '/app/faculty': 'Faculty',
  '/app/departments': 'Departments', '/app/courses': 'Courses', '/app/semesters': 'Semesters',
  '/app/subjects': 'Subjects', '/app/enrollments': 'Enrollments', '/app/assignments': 'Faculty assignments',
  '/app/attendance': 'Attendance', '/app/exams': 'Examinations', '/app/notices': 'Notices',
  '/app/results': 'Results',
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [openSections, setOpenSections] = useState({});
  const items = navigation[user?.role] || [];
  const title = titles[location.pathname] || 'CollegeERP';
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || 'Account';

  async function signOut() {
    try { await logout(); navigate('/login', { replace: true }); }
    catch { toast.error('The backend could not confirm logout. Your local session has been cleared.'); navigate('/login', { replace: true }); }
  }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'mobile-sidebar-open' : ''}`}>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <aside className="sidebar">
      <div className="sidebar-brand"><Link to="/app" aria-label="CollegeERP dashboard"><Brand compact={collapsed} /></Link><button className="sidebar-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={18} /></button></div>
      {!collapsed && <div className="sidebar-user"><span className="user-avatar">{fullName.slice(0, 1).toUpperCase()}</span><div><strong>{fullName}</strong><span>{user?.role || 'USER'}</span></div></div>}
      {collapsed && <div className="sidebar-user sidebar-user-compact" title={`${fullName} · ${user?.role}`}><span className="user-avatar">{fullName.slice(0, 1).toUpperCase()}</span></div>}
      <nav className="side-nav" aria-label="Application navigation">
        {items.map((item, index) => item.section
          ? <button className="side-section-label" key={item.section} onClick={() => setOpenSections((current) => ({ ...current, [item.section]: current[item.section] === false }))} aria-expanded={openSections[item.section] !== false} title={collapsed ? item.section : undefined}>{!collapsed && <><span>{item.section}</span><ChevronDown size={12} className={openSections[item.section] === false ? 'section-chevron section-chevron-closed' : 'section-chevron'} /></>}</button>
          : <NavLink key={item.to} to={item.to} end={item.to === '/app'} onClick={() => setMobileOpen(false)} title={collapsed ? item.label : undefined} className={({ isActive }) => `side-link ${isActive ? 'side-link-active' : ''}`}>
            <item.icon size={18} strokeWidth={1.8} /><span>{item.label}</span>
          </NavLink>).map((entry, index) => {
            const item = items[index];
            if (!item.section || collapsed) return entry;
            let section = '';
            for (let cursor = index; cursor >= 0; cursor -= 1) {
              if (items[cursor].section) { section = items[cursor].section; break; }
            }
            if (section && openSections[section] === false) return item.section ? entry : null;
            return entry;
          })}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-secure"><ShieldCheck size={16} /><span>Institutional access</span></div>
        <button className="side-link sidebar-logout" onClick={signOut}><LogOut size={18} /><span>Sign out</span></button>
        <button className="collapse-toggle" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <PanelLeftOpen size={16} /> : <><PanelLeftClose size={16} /><span>Collapse menu</span></>}</button>
      </div>
    </aside>
    <div className="app-main">
      <header className="app-topbar">
        <div className="topbar-start"><button className="mobile-menu-toggle app-mobile-toggle" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumbs"><span>CollegeERP</span><ChevronRight size={14} /><strong>{title}</strong></div></div>
        <div className="topbar-actions"><button className="icon-button" onClick={() => navigate('/app/notices')} aria-label="Open notices" title="Notices"><Bell size={17} /></button><ThemeToggle />
          <div className="profile-menu-wrap"><button className="profile-menu-button" onClick={() => setProfileOpen(!profileOpen)} aria-expanded={profileOpen}><span className="user-avatar user-avatar-small">{fullName.slice(0, 1).toUpperCase()}</span><span className="profile-menu-name"><strong>{fullName}</strong><small>{user?.role}</small></span><ChevronDown size={15} /></button>
            {profileOpen && <><button className="dropdown-dismiss" onClick={() => setProfileOpen(false)} aria-label="Close profile menu" /><div className="profile-dropdown"><div className="dropdown-profile"><strong>{fullName}</strong><span>{user?.email}</span><small>{user?.role} account</small></div><button onClick={signOut}><LogOut size={15} /> Sign out</button></div></>}
          </div>
        </div>
      </header>
      <main className="app-page"><Outlet /></main>
      <footer className="app-footer"><span>CollegeERP</span><span>Academic operations, made clear.</span></footer>
    </div>
  </div>;
}
