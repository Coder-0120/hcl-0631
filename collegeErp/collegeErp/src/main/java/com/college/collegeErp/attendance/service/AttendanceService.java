package com.college.collegeErp.attendance.service;

import com.college.collegeErp.attendance.dto.AttendanceRequest;
import com.college.collegeErp.attendance.dto.AttendanceResponse;
import com.college.collegeErp.attendance.entity.Attendance;
import com.college.collegeErp.attendance.repository.AttendanceRepository;
import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.faculty.entity.Faculty;
import com.college.collegeErp.faculty.repository.FacultyRepository;
import com.college.collegeErp.facultySubject.entity.FacultySubjectAssignment;
import com.college.collegeErp.facultySubject.repository.FacultySubjectAssignmentRepository;
import com.college.collegeErp.student.entity.Student;
import com.college.collegeErp.student.repository.StudentRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final FacultySubjectAssignmentRepository assignmentRepository;
    private final FacultyRepository facultyRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository,
            EnrollmentRepository enrollmentRepository,
            FacultySubjectAssignmentRepository assignmentRepository,
            FacultyRepository facultyRepository) {

        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.facultyRepository = facultyRepository;
    }

    @Transactional
    public AttendanceResponse markAttendance(
            AttendanceRequest request,
            Authentication authentication) {
        System.out.println("========== SERVICE DEBUG ==========");
        System.out.println("Student ID: " + request.getStudentId());
        System.out.println("Assignment ID: " + request.getAssignmentId());
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        System.out.println("Admin check: " + isAdmin);
        System.out.println("Username: " + authentication.getName());
        System.out.println("Authorities: " + authentication.getAuthorities());
        System.out.println("===================================");
        Student student = studentRepository
                .findByStudentIdAndIsDeletedFalse(request.getStudentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student not found"));

        FacultySubjectAssignment assignment = assignmentRepository
                .findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(
                        request.getAssignmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Active faculty-subject assignment not found"));

        System.out.println("Before faculty access validation");

        validateFacultyAccess(assignment, authentication);

        System.out.println("After faculty access validation");
        Enrollment enrollment = enrollmentRepository
                .findFirstByStudentStudentIdAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(
                        student.getStudentId(), EnrollmentStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Student has no active semester enrollment"));

        System.out.println("Enrollment found: " + enrollment.getEnrollmentId());

        System.out.println("Enrollment semester: "
                + enrollment.getSemester().getSemesterId());

        System.out.println("Assignment semester: "
                + assignment.getSubject().getSemester().getSemesterId());

        System.out.println("Enrollment course: "
                + enrollment.getStudent().getCourse().getCourseId());

        System.out.println("Assignment course: "
                + assignment.getSubject().getCourse().getCourseId());
        // Student's current course and semester must match the assigned subject.
        if (!enrollment.getSemester().getSemesterId()
                .equals(assignment.getSubject().getSemester().getSemesterId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student is not enrolled in the semester of this subject");
        }

        if (!student.getCourse().getCourseId()
                .equals(assignment.getSubject().getCourse().getCourseId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Subject does not belong to the student's course");
        }

        if (attendanceRepository
                .existsByStudentStudentIdAndAssignmentAssignmentIdAndAttendanceDate(
                        student.getStudentId(),
                        assignment.getAssignmentId(),
                        request.getAttendanceDate())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Attendance has already been marked for this student on this date");
        }

        Attendance attendance = new Attendance();
        attendance.setStudent(student);
        attendance.setEnrollment(enrollment);
        attendance.setAssignment(assignment);
        attendance.setAttendanceDate(request.getAttendanceDate());
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());

// Debug 1: Before saving
        System.out.println("Before attendance save");

// Save attendance
        Attendance saved = attendanceRepository.save(attendance);

// Debug 2: After saving
        System.out.println("Attendance saved: " + saved.getAttendanceId());

// Convert saved entity into response
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAllAttendance() {
        return attendanceRepository.findAllByOrderByAttendanceDateDesc()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getStudentAttendance(Long studentId) {
        if (!studentRepository.findByStudentIdAndIsDeletedFalse(studentId).isPresent()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found");
        }

        return attendanceRepository
                .findByStudentStudentIdOrderByAttendanceDateDesc(studentId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getMyAttendance(String email) {
        Student student = studentRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student profile not found"));

        return getStudentAttendance(student.getStudentId());
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> getAssignmentAttendance(
            Long assignmentId,
            LocalDate date,
            Authentication authentication) {

        FacultySubjectAssignment assignment = assignmentRepository
                .findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Assignment not found"));

        validateFacultyAccess(assignment, authentication);

        List<Attendance> records;

        if (date != null) {
            records = attendanceRepository
                    .findByAssignmentAssignmentIdAndAttendanceDate(assignmentId, date);
        } else {
            records = attendanceRepository
                    .findByAssignmentAssignmentIdOrderByAttendanceDateDesc(assignmentId);
        }

        return records.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private void validateFacultyAccess(
            FacultySubjectAssignment assignment,
            Authentication authentication) {

        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        if (isAdmin) {
            return;
        }
        System.out.println("Logged-in user: " + authentication.getName());
        System.out.println("Authorities: " + authentication.getAuthorities());

        Faculty faculty = facultyRepository.findByUserEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "Faculty profile not found"));

        if (!faculty.getFacultyId().equals(
                assignment.getFaculty().getFacultyId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not assigned to teach this subject");
        }
    }

    private AttendanceResponse mapToResponse(Attendance attendance) {

        Student student = attendance.getStudent();
        FacultySubjectAssignment assignment = attendance.getAssignment();

        String studentName = student.getUser().getFirstName()
                + " " + student.getUser().getLastName();

        String facultyName = assignment.getFaculty().getUser().getFirstName()
                + " " + assignment.getFaculty().getUser().getLastName();

        return new AttendanceResponse(
                attendance.getAttendanceId(),
                student.getStudentId(),
                studentName,
                student.getEnrollmentNumber(),
                assignment.getAssignmentId(),
                assignment.getSubject().getSubjectName(),
                facultyName,
                attendance.getAttendanceDate(),
                attendance.getStatus(),
                attendance.getRemarks()
        );
    }
}