import axiosInstance from './axiosInstance'

export const markAttendance = (attendance) =>
  axiosInstance.post('/v1/user/api/attendance/markattendance', attendance)

export const getMonthlyAttendance = (employeeId, month, year) =>
  axiosInstance.get(
    `/v1/user/api/attendance/employee/${encodeURIComponent(employeeId)}/monthly`,
    { params: { month, year } },
  )
