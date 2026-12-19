import { format } from 'date-fns';

export const resourceDefinitions = {
  students: {
    title: 'Students', description: 'Manage student records, admissions, and course placement.',
    apiKey: 'students', idField: 'studentId', createLabel: 'Add student', createdSecret: 'temporaryPassword', createdIdentifier: { label: 'Enrollment number', path: 'student.enrollmentNumber' },
    columns: [['enrollmentNumber', 'Enrollment no.'], ['fullName', 'Student'], ['email', 'Email'], ['phone', 'Phone'], ['courseName', 'Course'], ['section', 'Section'], ['admissionDate', 'Admission date'], ['status', 'Status']],
    fields: [
      { name: 'firstName', label: 'First name', required: true }, { name: 'lastName', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'phone', label: 'Phone', required: true },
      { name: 'dateOfBirth', label: 'Date of birth', type: 'date', required: true },
      { name: 'gender', label: 'Gender', type: 'select', required: true, options: ['MALE', 'FEMALE', 'OTHER'] },
      { name: 'admissionDate', label: 'Admission date', type: 'date', required: true },
      { name: 'guardianName', label: 'Guardian name', required: true }, { name: 'guardianPhone', label: 'Guardian phone', required: true },
      { name: 'guardianEmail', label: 'Guardian email', type: 'email' }, { name: 'guardianRelation', label: 'Guardian relation', required: true },
      { name: 'courseId', label: 'Course', type: 'select', source: 'courses', valueKey: 'courseId', labelKey: 'courseName', required: true },
      { name: 'semesterId', label: 'Admission semester (defaults to Semester 1)', type: 'select', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', dependsOn: 'courseId', filterKey: 'courseId' },
      { name: 'section', label: 'Section', placeholder: 'A (default)', defaultValue: 'A' },
    ],
    editFields: [
      'firstName', 'lastName', 'phone', 'dateOfBirth', 'gender', 'guardianName', 'guardianPhone', 'guardianEmail', 'guardianRelation', 'status', 'courseId', 'section',
    ],
    filters: [
      { name: 'status', label: 'All statuses', options: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'] },
      { name: 'courseId', label: 'All courses', source: 'courses', valueKey: 'courseId', labelKey: 'courseName' },
    ],
  },
  faculty: {
    title: 'Faculty', description: 'Maintain faculty profiles and department assignments.',
    apiKey: 'faculty', idField: 'facultyId', createLabel: 'Add faculty', createdSecret: 'temporaryPassword', createdIdentifier: { label: 'Employee code', path: 'faculty.employeeCode' },
    columns: [['employeeCode', 'Employee code'], ['fullName', 'Faculty member'], ['departmentName', 'Department'], ['designation', 'Designation'], ['email', 'Email'], ['status', 'Status']],
    fields: [
      { name: 'firstName', label: 'First name', required: true }, { name: 'lastName', label: 'Last name', required: true },
      { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'phone', label: 'Phone', required: true },
      { name: 'qualification', label: 'Qualification', required: true }, { name: 'specialization', label: 'Specialization' },
      { name: 'experience', label: 'Experience (years)', type: 'number', min: 0, max: 60, required: true },
      { name: 'joiningDate', label: 'Joining date', type: 'date', required: true },
      { name: 'designation', label: 'Designation', required: true }, { name: 'address', label: 'Address', type: 'textarea' },
      { name: 'departmentId', label: 'Department', type: 'select', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName', required: true },
    ],
    editFields: ['firstName', 'lastName', 'phone', 'qualification', 'specialization', 'experience', 'joiningDate', 'designation', 'address', 'status', 'departmentId'],
    filters: [
      { name: 'status', label: 'All statuses', options: ['ACTIVE', 'ON_LEAVE', 'INACTIVE', 'RESIGNED'] },
      { name: 'departmentId', label: 'All departments', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName' },
    ],
  },
  departments: {
    title: 'Departments', description: 'Organize academic units across the institution.',
    apiKey: 'departments', idField: 'departmentId', columns: [['departmentCode', 'Code'], ['departmentName', 'Department'], ['description', 'Description'], ['isActive', 'Status']],
    fields: [{ name: 'departmentName', label: 'Department name', required: true }, { name: 'departmentCode', label: 'Department code', required: true }, { name: 'description', label: 'Description', type: 'textarea' }],
    editFields: ['departmentName', 'departmentCode', 'description'],
    filters: [{ name: 'active', label: 'All statuses', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] }],
  },
  courses: {
    title: 'Courses', description: 'Create a course once. Its semester structure is generated automatically.',
    apiKey: 'courses', idField: 'courseId', columns: [['courseCode', 'Code'], ['courseName', 'Course'], ['degreeLevel', 'Level'], ['departmentName', 'Department'], ['durationYears', 'Years'], ['isActive', 'Status']],
    fields: [
      { name: 'courseName', label: 'Course name', required: true }, { name: 'courseCode', label: 'Course code', required: true },
      { name: 'description', label: 'Description', type: 'textarea' },
      { name: 'degreeLevel', label: 'Degree level', type: 'select', options: ['UG', 'PG', 'DIPLOMA', 'CERTIFICATE'], required: true },
      { name: 'durationYears', label: 'Duration (years)', type: 'number', min: 1, max: 10, required: true },
      { name: 'totalSemesters', label: 'Total semesters', type: 'number', min: 1, max: 20, required: true },
      { name: 'departmentId', label: 'Department', type: 'select', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName', required: true },
    ],
    editFields: ['courseName', 'courseCode', 'description', 'degreeLevel', 'durationYears', 'totalSemesters', 'isActive', 'departmentId'],
    filters: [
      { name: 'departmentId', label: 'All departments', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName' },
      { name: 'active', label: 'All statuses', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
    ],
  },
  semesters: {
    title: 'Semesters', description: 'Semesters are generated automatically when a course is created. Edit them here if needed.',
    apiKey: 'semesters', idField: 'semesterId', hideCreate: true, columns: [['courseName', 'Course'], ['semesterNumber', 'Number'], ['semesterName', 'Semester'], ['enrolledStudentCount', 'Enrolled students'], ['description', 'Description'], ['isActive', 'Status']],
    fields: [{ name: 'semesterNumber', label: 'Semester number', type: 'number', min: 1, max: 20, required: true }, { name: 'semesterName', label: 'Semester name', required: true }, { name: 'description', label: 'Description', type: 'textarea' }, { name: 'courseId', label: 'Course', type: 'select', source: 'courses', valueKey: 'courseId', labelKey: 'courseName', required: true }],
    editFields: ['semesterNumber', 'semesterName', 'description', 'isActive', 'courseId'],
    filters: [
      { name: 'courseId', label: 'All courses', source: 'courses', valueKey: 'courseId', labelKey: 'courseName' },
      { name: 'active', label: 'All statuses', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
    ],
  },
  subjects: {
    title: 'Subjects', description: 'Define course subjects, credits, and semester placement.',
    apiKey: 'subjects', idField: 'subjectId', columns: [['subjectCode', 'Code'], ['subjectName', 'Subject'], ['courseName', 'Course'], ['semesterName', 'Semester'], ['subjectType', 'Type'], ['credits', 'Credits'], ['isActive', 'Status']],
    fields: [
      { name: 'subjectName', label: 'Subject name', required: true }, { name: 'subjectCode', label: 'Subject code', required: true },
      { name: 'description', label: 'Description', type: 'textarea' }, { name: 'credits', label: 'Credits', type: 'number', min: 1, max: 20, required: true },
      { name: 'subjectType', label: 'Subject type', type: 'select', options: ['THEORY', 'PRACTICAL', 'PROJECT', 'ELECTIVE', 'LAB'], required: true },
      { name: 'courseId', label: 'Course', type: 'select', source: 'courses', valueKey: 'courseId', labelKey: 'courseName', required: true },
      { name: 'semesterId', label: 'Semester', type: 'select', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', dependsOn: 'courseId', filterKey: 'courseId', required: true },
    ],
    editFields: ['subjectName', 'subjectCode', 'description', 'credits', 'subjectType', 'isActive', 'courseId', 'semesterId'],
    filters: [
      { name: 'departmentId', label: 'All departments', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName' },
      { name: 'courseId', label: 'All courses', source: 'courses', valueKey: 'courseId', labelKey: 'courseName', dependsOn: 'departmentId', filterKey: 'departmentId' },
      { name: 'semesterId', label: 'All semesters', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', dependsOn: 'courseId', filterKey: 'courseId' },
      { name: 'subjectType', label: 'All types', options: ['THEORY', 'PRACTICAL', 'PROJECT', 'ELECTIVE', 'LAB'] },
      { name: 'active', label: 'All statuses', options: [{ value: 'true', label: 'Active' }, { value: 'false', label: 'Inactive' }] },
    ],
  },
  enrollments: {
    title: 'Enrollments', description: 'Track student progression and manage academic-year enrollment.',
    apiKey: 'enrollments', idField: 'enrollmentId', hideCreate: true,
    columns: [['enrollmentNumber', 'Enrollment no.'], ['studentName', 'Student'], ['courseName', 'Course'], ['semesterName', 'Semester'], ['academicYear', 'Academic year'], ['enrollmentDate', 'Enrollment date'], ['status', 'Status']],
    fields: [
      { name: 'studentId', label: 'Student', type: 'select', source: 'students', valueKey: 'studentId', labelKey: 'fullName', required: true },
      { name: 'semesterId', label: 'Semester', type: 'select', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', dependsOn: 'courseId', filterKey: 'courseId', required: true },
      { name: 'academicYear', label: 'Academic year (YYYY-YYYY)', placeholder: '2026-2027', pattern: '\\d{4}-\\d{4}', required: true },
      { name: 'enrollmentDate', label: 'Enrollment date', type: 'date', required: true },
    ],
    editFields: ['academicYear', 'enrollmentDate'],
    filters: [{ name: 'status', label: 'All statuses', options: ['ACTIVE', 'COMPLETED', 'CANCELLED'] }],
  },
  assignments: {
    title: 'Faculty assignments', description: 'Connect faculty members with subjects and academic sections.',
    apiKey: 'assignments', idField: 'assignmentId',
    columns: [['employeeCode', 'Faculty ID'], ['facultyName', 'Faculty'], ['subjectCode', 'Subject code'], ['subjectName', 'Subject'], ['courseName', 'Course'], ['semesterNumber', 'Semester'], ['academicYear', 'Academic year'], ['section', 'Section']],
    fields: [
      { name: 'departmentId', label: 'Department', type: 'select', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName', required: true },
      { name: 'facultyId', label: 'Faculty member', type: 'select', source: 'faculty', valueKey: 'facultyId', labelKey: 'fullName', dependsOn: 'departmentId', filterKey: 'departmentId', required: true },
      { name: 'subjectId', label: 'Subject', type: 'select', source: 'subjects', valueKey: 'subjectId', labelKey: 'subjectName', dependsOn: 'departmentId', filterKey: 'departmentId', required: true },
      { name: 'academicYear', label: 'Academic year (YYYY-YYYY)', placeholder: '2026-2027', pattern: '\\d{4}-\\d{4}', required: true },
      { name: 'section', label: 'Section', required: true }, { name: 'assignedDate', label: 'Assigned date', type: 'date', required: true },
    ],
    editFields: ['facultyId', 'subjectId', 'academicYear', 'section', 'assignedDate'],
    filters: [
      { name: 'departmentId', label: 'All departments', source: 'departments', valueKey: 'departmentId', labelKey: 'departmentName' },
      { name: 'courseId', label: 'All courses', source: 'courses', valueKey: 'courseId', labelKey: 'courseName', dependsOn: 'departmentId', filterKey: 'departmentId' },
      { name: 'semesterId', label: 'All semesters', source: 'semesters', valueKey: 'semesterId', labelKey: 'semesterName', dependsOn: 'courseId', filterKey: 'courseId' },
      { name: 'facultyId', label: 'All faculty', source: 'faculty', valueKey: 'facultyId', labelKey: 'fullName', dependsOn: 'departmentId', filterKey: 'departmentId' },
      { name: 'subjectId', label: 'All subjects', source: 'subjects', valueKey: 'subjectId', labelKey: 'subjectName', dependsOn: 'semesterId', filterKey: 'semesterId' },
      { name: 'academicYear', label: 'Academic year', type: 'text', placeholder: '2026-2027' },
    ],
  },
  notices: {
    title: 'Notices', description: 'Publish institutional announcements and review visibility dates.',
    apiKey: 'notices', idField: 'noticeId', createLabel: 'Publish notice', hideEdit: true,
    columns: [['title', 'Notice'], ['publishDate', 'Publish date'], ['expiryDate', 'Expires'], ['noticeState', 'Visibility'], ['createdBy', 'Created by']],
    fields: [{ name: 'title', label: 'Title', required: true, maxLength: 180 }, { name: 'content', label: 'Content', type: 'textarea', required: true }, { name: 'publishDate', label: 'Publish date', type: 'date' }, { name: 'expiryDate', label: 'Expiry date', type: 'date' }, { name: 'published', label: 'Published', type: 'checkbox', defaultValue: true }],
  },
};

export function getFieldValue(record, key) {
  if (key === 'fullName' && !record.fullName) return [record.firstName, record.lastName].filter(Boolean).join(' ');
  if (key === 'noticeState') {
    if (!record.published) return 'DRAFT';
    const today = format(new Date(), 'yyyy-MM-dd');
    if (record.expiryDate && record.expiryDate < today) return 'EXPIRED';
    if (record.publishDate && record.publishDate > today) return 'SCHEDULED';
    return 'PUBLISHED';
  }
  if (key === 'semesterLabel') return `${record.semesterName || 'Semester'}${record.semesterNumber ? ` ${record.semesterNumber}` : ''}${record.courseName ? ` · ${record.courseName}` : ''}`;
  return record[key];
}
