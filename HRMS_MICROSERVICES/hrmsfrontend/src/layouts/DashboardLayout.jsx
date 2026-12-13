import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('hrms-theme') === 'dark')

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    localStorage.setItem('hrms-theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  return (
    <div className="app-shell">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      <div className="app-main">
        <Navbar
          onMenuClick={() => setSidebarOpen((open) => !open)}
          darkMode={darkMode}
          onThemeToggle={() => setDarkMode((enabled) => !enabled)}
        />
        <main className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>PeopleDesk HRMS</span>
          <span>Connected through API Gateway</span>
        </footer>
      </div>
    </div>
  )
}

export default DashboardLayout
