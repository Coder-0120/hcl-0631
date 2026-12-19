package com.college.collegeErp.attendance.service;

import com.college.collegeErp.attendance.dto.AttendanceRequest;
import com.college.collegeErp.attendance.dto.AttendanceResponse;
import com.college.collegeErp.attendance.dto.BulkAttendanceRequest;
import com.college.collegeErp.attendance.dto.AttendanceRosterRow;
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
        if (request.getAttendanceDate() == null || request.getAttendanceDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Attendance can only be marked for today or an earlier date");
        }
        Student student = studentRepository
                .findByStudentIdAndIsDeletedFalse(request.getStudentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Student not found"));

        FacultySubjectAssignment assignment = assignmentRepository
                .findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(
                        request.getAssignmentId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Active faculty-subject assignment not found"));

        validateFacultyAccess(assignment, authentication);
        Enrollment enrollment = enrollmentRepository
                .findFirstByStudentStudentIdAndStatusAndIsDeletedFalseOrderByCreatedAtDesc(
                        student.getStudentId(), EnrollmentStatus.ACTIVE)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Student has no active semester enrollment"));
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

        String studentSection = student.getSection() == null ? "A" : student.getSection();
        if (!studentSection.equalsIgnoreCase(assignment.getSection())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Student does not belong to the section assigned to this faculty member");
        }
        if (!enrollment.getAcademicYear().equals(assignment.getAcademicYear())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Student is not enrolled for the academic year of this class");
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


// Save attendance
        Attendance saved = attendanceRepository.save(attendance);


// Convert saved entity into response
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRosterRow> getRoster(Long assignmentId, LocalDate date, Authentication authentication) {
        FacultySubjectAssignment assignment = assignmentRepository
                .findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));
        validateFacultyAccess(assignment, authentication);
        List<Attendance> existing = attendanceRepository.findByAssignmentAssignmentIdAndAttendanceDate(assignmentId, date);
        java.util.Map<Long, Attendance> byStudent = existing.stream().collect(java.util.stream.Collectors.toMap(a -> a.getStudent().getStudentId(), a -> a));
        return enrollmentRepository.findAllByIsDeletedFalse().stream()
                .filter(e -> e.getStatus() == EnrollmentStatus.ACTIVE)
                .filter(e -> e.getSemester().getSemesterId().equals(assignment.getSubject().getSemester().getSemesterId()))
                .filter(e -> e.getStudent().getCourse().getCourseId().equals(assignment.getSubject().getCourse().getCourseId()))
                .filter(e -> (e.getStudent().getSection() == null ? "A" : e.getStudent().getSection()).equalsIgnoreCase(assignment.getSection()))
                .filter(e -> e.getAcademicYear().equals(assignment.getAcademicYear()))
                .filter(e -> !Boolean.TRUE.equals(e.getStudent().getIsDeleted()) && e.getStudent().getStatus().name().equals("ACTIVE"))
                .map(e -> {
                    Student student = e.getStudent();
                    Attendance marked = byStudent.get(student.getStudentId());
                    return new AttendanceRosterRow(student.getStudentId(), student.getEnrollmentNumber(),
                            student.getUser().getFirstName() + " " + student.getUser().getLastName(),
                            marked == null ? null : marked.getStatus(), marked == null ? null : marked.getRemarks());
                }).distinct().sorted(java.util.Comparator.comparing(AttendanceRosterRow::studentName)).toList();
    }

    @Transactional
    public List<AttendanceResponse> markBulkAttendance(BulkAttendanceRequest request, Authentication authentication) {
        if (request.attendanceDate() == null || request.attendanceDate().isAfter(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Attendance can only be marked for today or an earlier date");
        }
        FacultySubjectAssignment assignment = assignmentRepository
                .findByAssignmentIdAndIsDeletedFalseAndIsActiveTrue(request.assignmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));
        validateFacultyAccess(assignment, authentication);
        java.util.Set<Long> seen = new java.util.HashSet<>();
        List<AttendanceResponse> saved = new java.util.ArrayList<>();
        for (BulkAttendanceRequest.StudentAttendance row : request.records()) {
            if (!seen.add(row.studentId())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Duplicate student in attendance request");
            var existing = attendanceRepository.findByStudentStudentIdAndAssignmentAssignmentIdAndAttendanceDate(
                    row.studentId(), request.assignmentId(), request.attendanceDate());
            if (existing.isPresent()) {
                // Existing records are intentionally updated when an authorized user resubmits the roster.
                Attendance attendance = existing.get();
                attendance.setStatus(row.status());
                attendance.setRemarks(row.remarks());
                saved.add(mapToResponse(attendanceRepository.save(attendance)));
            } else {
                AttendanceRequest single = new AttendanceRequest();
                single.setStudentId(row.studentId()); single.setAssignmentId(request.assignmentId());
                single.setAttendanceDate(request.attendanceDate()); single.setStatus(row.status()); single.setRemarks(row.remarks());
                saved.add(markAttendance(single, authentication));
            }
        }
        return saved;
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
                .anyMatch(authority -> authority.getAuthority().equals("ROLE_ADMIN"));
        if (isAdmin) {
            return;
        }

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