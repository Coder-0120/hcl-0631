package com.college.collegeErp.enrollment.service;

import com.college.collegeErp.enrollment.dto.*;
import com.college.collegeErp.enrollment.entity.Enrollment;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.semester.entity.Semester;
import com.college.collegeErp.semester.service.SemesterService;
import com.college.collegeErp.student.entity.Student;
import com.college.collegeErp.student.service.StudentService;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentService studentService;
    private final SemesterService semesterService;

    // CREATE ENROLLMENT
    public EnrollmentResponse createEnrollment(EnrollmentRequest request) {

        Student student = studentService.getActiveStudent(request.studentId());
        Semester semester = semesterService.getActiveSemester(request.semesterId());

        validateSemesterForStudent(student, semester);

        if (enrollmentRepository
                .existsByStudentStudentIdAndStatusAndIsDeletedFalse(
                        student.getStudentId(), EnrollmentStatus.ACTIVE)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student already has an active enrollment. Complete it before assigning another semester."
            );
        }

        checkDuplicateHistory(
                student.getStudentId(),
                semester.getSemesterId(),
                request.academicYear()
        );

        Enrollment enrollment = Enrollment.builder()
                .student(student)
                .semester(semester)
                .academicYear(request.academicYear())
                .enrollmentDate(request.enrollmentDate())
                .status(EnrollmentStatus.ACTIVE)
                .isDeleted(false)
                .build();

        return mapToResponse(enrollmentRepository.saveAndFlush(enrollment));
    }

    // GET ALL ENROLLMENTS
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getAllEnrollments() {

        return enrollmentRepository.findAllByIsDeletedFalse()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET SINGLE ENROLLMENT
    @Transactional(readOnly = true)
    public EnrollmentResponse getEnrollment(Long id) {
        return mapToResponse(getActiveEnrollment(id));
    }

    // GET STUDENT ENROLLMENT HISTORY
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getStudentHistory(Long studentId) {

        studentService.getActiveStudent(studentId);

        return enrollmentRepository
                .findAllByStudentStudentIdAndIsDeletedFalseOrderByEnrollmentDateDesc(
                        studentId
                )
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY STATUS
    @Transactional(readOnly = true)
    public List<EnrollmentResponse> getByStatus(EnrollmentStatus status) {

        return enrollmentRepository.findAllByStatusAndIsDeletedFalse(status)
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // UPDATE ENROLLMENT
    public EnrollmentResponse updateEnrollment(
            Long id, EnrollmentUpdateRequest request) {

        Enrollment enrollment = getActiveEnrollment(id);

        if (request.status() == EnrollmentStatus.ACTIVE) {

            boolean anotherActiveExists = enrollmentRepository
                    .findAllByStudentStudentIdAndIsDeletedFalseOrderByEnrollmentDateDesc(
                            enrollment.getStudent().getStudentId()
                    )
                    .stream()
                    .anyMatch(item ->
                            !item.getEnrollmentId().equals(id)
                                    && item.getStatus() == EnrollmentStatus.ACTIVE
                    );

            if (anotherActiveExists) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Student already has another active enrollment"
                );
            }
        }

        enrollment.setAcademicYear(request.academicYear());
        enrollment.setEnrollmentDate(request.enrollmentDate());
        enrollment.setStatus(request.status());
        enrollment.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(
                enrollmentRepository.saveAndFlush(enrollment)
        );
    }

    // COMPLETE CURRENT SEMESTER
    public EnrollmentResponse completeEnrollment(Long id) {

        Enrollment enrollment = getActiveEnrollment(id);

        if (enrollment.getStatus() != EnrollmentStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only active enrollments can be completed"
            );
        }

        enrollment.setStatus(EnrollmentStatus.COMPLETED);
        enrollment.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(
                enrollmentRepository.saveAndFlush(enrollment)
        );
    }

    // PROMOTE STUDENT TO NEXT SEMESTER
    public EnrollmentResponse promoteStudent(
            Long currentEnrollmentId,
            PromotionRequest request) {

        Enrollment current = getActiveEnrollment(currentEnrollmentId);

        if (current.getStatus() != EnrollmentStatus.ACTIVE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only an active enrollment can be promoted"
            );
        }

        Student student = current.getStudent();

        Semester nextSemester = semesterService.getActiveSemester(
                request.nextSemesterId()
        );

        validateSemesterForStudent(student, nextSemester);

        if (nextSemester.getSemesterNumber()
                <= current.getSemester().getSemesterNumber()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Promotion must be to a higher semester"
            );
        }

        checkDuplicateHistory(
                student.getStudentId(),
                nextSemester.getSemesterId(),
                request.academicYear()
        );

        // Complete old semester first
        current.setStatus(EnrollmentStatus.COMPLETED);
        current.setUpdatedAt(LocalDateTime.now());

        enrollmentRepository.saveAndFlush(current);

        // Create new active enrollment
        Enrollment next = Enrollment.builder()
                .student(student)
                .semester(nextSemester)
                .academicYear(request.academicYear())
                .enrollmentDate(request.enrollmentDate())
                .status(EnrollmentStatus.ACTIVE)
                .isDeleted(false)
                .build();

        return mapToResponse(
                enrollmentRepository.saveAndFlush(next)
        );
    }

    // SOFT DELETE
    public void deleteEnrollment(Long id) {

        Enrollment enrollment = getActiveEnrollment(id);

        enrollment.setIsDeleted(true);
        enrollment.setUpdatedAt(LocalDateTime.now());

        enrollmentRepository.save(enrollment);
    }

    // RESTORE
    public EnrollmentResponse restoreEnrollment(Long id) {

        Enrollment enrollment = enrollmentRepository
                .findByEnrollmentIdAndIsDeletedTrue(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Deleted enrollment not found"
                ));

        Student student = studentService.getActiveStudent(
                enrollment.getStudent().getStudentId()
        );

        Semester semester = semesterService.getActiveSemester(
                enrollment.getSemester().getSemesterId()
        );

        validateSemesterForStudent(student, semester);

        if (enrollment.getStatus() == EnrollmentStatus.ACTIVE
                && enrollmentRepository
                .existsByStudentStudentIdAndStatusAndIsDeletedFalse(
                        student.getStudentId(), EnrollmentStatus.ACTIVE)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student already has an active enrollment"
            );
        }

        enrollment.setIsDeleted(false);
        enrollment.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(
                enrollmentRepository.saveAndFlush(enrollment)
        );
    }

    // HELPER METHODS
    @Transactional(readOnly = true)
    public Enrollment getActiveEnrollment(Long id) {

        return enrollmentRepository
                .findByEnrollmentIdAndIsDeletedFalse(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Enrollment not found"
                ));
    }

    private void validateSemesterForStudent(
            Student student, Semester semester) {

        Long studentCourseId = student.getCourse().getCourseId();
        Long semesterCourseId = semester.getCourse().getCourseId();

        if (!studentCourseId.equals(semesterCourseId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Selected semester does not belong to student's course"
            );
        }
    }

    private void checkDuplicateHistory(
            Long studentId, Long semesterId, String academicYear) {

        if (enrollmentRepository
                .existsByStudentStudentIdAndSemesterSemesterIdAndAcademicYearAndIsDeletedFalse(
                        studentId, semesterId, academicYear)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Student already has an enrollment for this semester and academic year"
            );
        }
    }

    private EnrollmentResponse mapToResponse(Enrollment enrollment) {

        Student student = enrollment.getStudent();
        Semester semester = enrollment.getSemester();

        String studentName = student.getUser().getFirstName()
                + " " + student.getUser().getLastName();

        return new EnrollmentResponse(
                enrollment.getEnrollmentId(),
                student.getStudentId(),
                student.getEnrollmentNumber(),
                studentName,
                semester.getSemesterId(),
                semester.getSemesterName(),
                semester.getSemesterNumber(),
                student.getCourse().getCourseId(),
                student.getCourse().getCourseName(),
                enrollment.getAcademicYear(),
                enrollment.getEnrollmentDate(),
                enrollment.getStatus(),
                enrollment.getCreatedAt(),
                enrollment.getUpdatedAt()
        );
    }
}