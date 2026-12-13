import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Loading from '../components/Loading'
import DashboardLayout from '../layouts/DashboardLayout'

const Attendance = lazy(() => import('../pages/Attendance'))
const Dashboard = lazy(() => import('../pages/Dashboard'))
const EmployeeDetails = lazy(() => import('../pages/EmployeeDetails'))
const Employees = lazy(() => import('../pages/Employees'))
const NotFound = lazy(() => import('../pages/NotFound'))
const Payroll = lazy(() => import('../pages/Payroll'))
const PayrollHistory = lazy(() => import('../pages/PayrollHistory'))
const SalaryStructure = lazy(() => import('../pages/SalaryStructure'))

function AppRoutes() {
  return (
    <Suspense fallback={<Loading label="Loading workspace…" size="sm" />}>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="employees" element={<Employees />} />
          <Route path="employees/:employeeId" element={<EmployeeDetails />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="salary-structure" element={<SalaryStructure />} />
          <Route path="payroll" element={<Payroll />} />
          <Route path="payroll-history" element={<PayrollHistory />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default AppRoutes
