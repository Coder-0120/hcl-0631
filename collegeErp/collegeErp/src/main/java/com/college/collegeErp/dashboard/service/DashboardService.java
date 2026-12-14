package com.college.collegeErp.dashboard.service;
import com.college.collegeErp.attendance.enums.AttendanceStatus;
import com.college.collegeErp.course.repository.CourseRepository;
import com.college.collegeErp.department.repository.DepartmentRepository;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.faculty.repository.FacultyRepository;
import com.college.collegeErp.student.repository.StudentRepository;
import com.college.collegeErp.subject.repository.SubjectRepository;
import com.college.collegeErp.dashboard.repository.AttendanceCountRepository;
import com.college.collegeErp.dashboard.dto.DashboardSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
@Service @RequiredArgsConstructor
public class DashboardService {
 private final StudentRepository students; private final FacultyRepository faculty; private final DepartmentRepository departments; private final CourseRepository courses; private final SubjectRepository subjects; private final EnrollmentRepository enrollments; private final AttendanceCountRepository attendance;
 public DashboardSummary summary(){return new DashboardSummary(students.count(),faculty.count(),departments.count(),courses.count(),subjects.count(),enrollments.count(),attendance.count(),attendance.countByStatus(AttendanceStatus.PRESENT),attendance.countByStatus(AttendanceStatus.ABSENT),attendance.countByStatus(AttendanceStatus.LATE),attendance.countByStatus(AttendanceStatus.LEAVE));}
}
