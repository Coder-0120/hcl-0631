import { NavLink } from 'react-router-dom'
import {
  FiActivity,
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiGrid,
  FiUsers,
} from 'react-icons/fi'

const sections = [
  {
    title: 'Workspace',
    links: [
      { label: 'Dashboard', path: '/dashboard', icon: FiGrid },
      { label: 'Employees', path: '/employees', icon: FiUsers },
      { label: 'Attendance', path: '/attendance', icon: FiClock },
    ],
  },
  {
    title: 'Compensation',
    links: [
      { label: 'Salary structure', path: '/salary-structure', icon: FiDollarSign },
      { label: 'Payroll', path: '/payroll', icon: FiActivity },
      { label: 'Payroll history', path: '/payroll-history', icon: FiCalendar },
    ],
  },
]

function Sidebar({ open, onNavigate }) {
  return (
    <>
      {open && <button className="sidebar-backdrop d-lg-none" aria-label="Close navigation" onClick={onNavigate} />}
      <aside className={`app-sidebar ${open ? 'sidebar-open' : ''}`}>
        <NavLink to="/dashboard" className="brand-lockup" onClick={onNavigate}>
          <span className="brand-mark"><FiBriefcase /></span>
          <span>
            <strong>PeopleDesk</strong>
            <small>HR management</small>
          </span>
        </NavLink>

        <div className="sidebar-menu">
          {sections.map((section) => (
            <div className="nav-section" key={section.title}>
              <div className="nav-section-title">{section.title}</div>
              {section.links.map(({ label, path, icon: Icon }) => (
                <NavLink
                  key={path}
                  to={path}
                  onClick={onNavigate}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                >
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <span>Gateway target</span>
          <span className="service-status">localhost:8080</span>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
