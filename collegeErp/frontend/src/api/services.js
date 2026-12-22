import { http } from './http.js';

const resource = (path) => ({
  list: (params) => http.get(path, { params }).then((r) => r.data),
  one: (id) => http.get(`${path}/${id}`).then((r) => r.data),
  create: (data) => http.post(path, data).then((r) => r.data),
  update: (id, data) => http.put(`${path}/${id}`, data).then((r) => r.data),
  remove: (id) => http.delete(`${path}/${id}`).then((r) => r.data),
  restore: (id) => http.patch(`${path}/${id}/restore`).then((r) => r.data),
});

export const api = {
  assistant: { chat: (message) => http.post('/assistant/chat', { message }).then((r) => r.data) },
  login: (credentials) => http.post('/auth/login', credentials).then((r) => r.data),
  profile: () => http.get('/users/me').then((r) => r.data),
  logout: () => http.post('/auth/logout'),
  changePassword: (body) => http.post('/auth/change-password', body).then((r) => r.data),
  dashboard: () => http.get('/dashboard/summary').then((r) => r.data),
  students: {
    ...resource('/students'),
    me: () => http.get('/students/me').then((r) => r.data),
    byCourse: (id) => http.get(`/students/course/${id}`).then((r) => r.data),
    byStatus: (status) => http.get(`/students/status/${status}`).then((r) => r.data),
  },
  faculty: { ...resource('/faculty'), me: () => http.get('/faculty/me').then((r) => r.data) },
  departments: resource('/departments'),
  courses: resource('/courses'),
  semesters: resource('/semesters'),
  subjects: resource('/subjects'),
  enrollments: {
    ...resource('/enrollments'),
    byStudent: (id) => http.get(`/enrollments/student/${id}`).then((r) => r.data),
    byStatus: (status) => http.get(`/enrollments/status/${status}`).then((r) => r.data),
    complete: (id) => http.patch(`/enrollments/${id}/complete`).then((r) => r.data),
    promote: (id, body) => http.post(`/enrollments/${id}/promote`, body).then((r) => r.data),
  },
  assignments: {
    ...resource('/faculty-subject-assignments'),
    byFaculty: (id) => http.get(`/faculty-subject-assignments/faculty/${id}`).then((r) => r.data),
    mine: () => http.get('/faculty-subject-assignments/my').then((r) => r.data),
    bySubject: (id) => http.get(`/faculty-subject-assignments/subject/${id}`).then((r) => r.data),
    byYear: (year) => http.get(`/faculty-subject-assignments/academic-year/${encodeURIComponent(year)}`).then((r) => r.data),
  },
  attendance: {
    mark: (body) => http.post('/attendance', body).then((r) => r.data),
    list: () => http.get('/attendance').then((r) => r.data),
    byStudent: (id) => http.get(`/attendance/student/${id}`).then((r) => r.data),
    mine: () => http.get('/attendance/me').then((r) => r.data),
    byAssignment: (id, date) => http.get(`/attendance/assignment/${id}`, { params: date ? { date } : undefined }).then((r) => r.data),
    roster: (id, date) => http.get(`/attendance/assignment/${id}/roster`, { params: { date } }).then((r) => r.data),
    markBulk: (body) => http.post('/attendance/bulk', body).then((r) => r.data),
  },
  exams: {
    list: () => http.get('/exams').then((r) => r.data),
    one: (id) => http.get(`/exams/${id}`).then((r) => r.data),
    create: (data) => http.post('/exams', data).then((r) => r.data),
    setStatus: (id, status) => http.patch(`/exams/${id}/status`, null, { params: { status } }).then((r) => r.data),
    results: (id) => http.get(`/exams/${id}/results`).then((r) => r.data),
    roster: (id) => http.get(`/exams/${id}/roster`).then((r) => r.data),
    saveResult: (id, body) => http.post(`/exams/${id}/results`, body).then((r) => r.data),
    mine: () => http.get('/results/me').then((r) => r.data),
    sessions: () => http.get('/exams/sessions').then((r) => r.data),
    createSession: (data) => http.post('/exams/sessions', data).then((r) => r.data),
    submit: (id) => http.post(`/exams/${id}/submit`).then((r) => r.data),
    review: (id, decision) => http.patch(`/exams/${id}/review`, null, { params: { decision } }).then((r) => r.data),
    publishSession: (id) => http.post(`/exams/sessions/${id}/publish`).then((r) => r.data),
  },
  notices: {
    list: () => http.get('/notices').then((r) => r.data),
    admin: () => http.get('/notices/admin').then((r) => r.data),
    create: (data) => http.post('/notices', data).then((r) => r.data),
    remove: (id) => http.delete(`/notices/${id}`).then((r) => r.data),
  },
};

export function listItems(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  return [];
}
