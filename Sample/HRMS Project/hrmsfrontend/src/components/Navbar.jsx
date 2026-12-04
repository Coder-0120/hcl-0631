import { useState } from 'react'
import { FiChevronDown, FiMenu, FiMoon, FiSun } from 'react-icons/fi'
import { useLocation } from 'react-router-dom'

const pageTitles = {
  '/dashboard': ['Dashboard', 'Your HR overview'],
  '/employees': ['Employees', 'Manage employee records'],
  '/attendance': ['Attendance', 'Record and review attendance'],
  '/salary-structure': ['Salary structure', 'Manage employee compensation'],
  '/payroll': ['Payroll', 'Calculate employee payroll'],
  '/payroll-history': ['Payroll history', 'Review calculated payroll'],
}

function Navbar({ onMenuClick, darkMode, onThemeToggle }) {
  const { pathname } = useLocation()
  const [title, subtitle] = pageTitles[pathname] || ['Employee details', 'Employee record']
  const [profileOpen, setProfileOpen] = useState(false)

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <button className="icon-button mobile-menu-button" onClick={onMenuClick} aria-label="Open navigation">
          <FiMenu />
        </button>
        <div>
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          className="icon-button theme-toggle"
          onClick={onThemeToggle}
          aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
          title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
        >
          {darkMode ? <FiSun /> : <FiMoon />}
        </button>
        <div className="topbar-divider" />
        <div className="profile-menu">
          <button
            type="button"
            className="profile-button"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            onClick={() => setProfileOpen((open) => !open)}
          >
            <span className="profile-avatar">HR</span>
            <span className="profile-name">HR Admin<small>Administrator</small></span>
            <FiChevronDown className="profile-chevron" />
          </button>
          {profileOpen && (
            <div className="profile-dropdown" role="menu">
              <span className="profile-dropdown-name">HR Admin</span>
              <span className="profile-dropdown-role">Administrator</span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
