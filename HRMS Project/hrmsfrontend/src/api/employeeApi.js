import axiosInstance from './axiosInstance'

export const addEmployee = (employee) => axiosInstance.post('/v1/user/api/addemp', employee)

export const getEmployeeById = (employeeId) =>
  axiosInstance.get(`/v1/user/api/findbyid/${encodeURIComponent(employeeId)}`)
