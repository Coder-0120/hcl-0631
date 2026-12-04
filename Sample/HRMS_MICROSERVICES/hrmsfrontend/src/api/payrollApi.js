import axiosInstance from './axiosInstance'

export const addSalaryStructure = (structure) => axiosInstance.post('/api/payroll/structure', structure)

export const getSalaryStructure = (employeeId) =>
  axiosInstance.get(`/api/payroll/structure/${encodeURIComponent(employeeId)}`)

export const calculatePayrollFromAttendance = (params) =>
  axiosInstance.post('/api/payroll/calculate-from-attendance', null, { params })

export const getPayrollHistory = (employeeId) =>
  axiosInstance.get(`/api/payroll/history/${encodeURIComponent(employeeId)}`)
