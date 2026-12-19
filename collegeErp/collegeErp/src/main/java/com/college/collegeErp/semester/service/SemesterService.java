package com.college.collegeErp.semester.service;

import com.college.collegeErp.course.entity.Course;
import com.college.collegeErp.course.service.CourseService;
import com.college.collegeErp.semester.dto.*;
import com.college.collegeErp.semester.entity.Semester;
import com.college.collegeErp.semester.repository.SemesterRepository;
import com.college.collegeErp.enrollment.repository.EnrollmentRepository;
import com.college.collegeErp.enrollment.enums.EnrollmentStatus;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional
public class SemesterService {

    private final SemesterRepository semesterRepository;
    private final CourseService courseService;
    private final EnrollmentRepository enrollmentRepository;

    // CREATE
    public SemesterResponse createSemester(SemesterRequest request) {

        Course course = getValidCourse(request.courseId());

        validateSemesterNumber(
                course.getCourseId(),
                request.semesterNumber(),
                null
        );

        if (request.semesterNumber() > course.getTotalSemesters()) {
            throw new IllegalArgumentException(
                    "Semester number cannot exceed the course's total semesters"
            );
        }

        Semester semester = Semester.builder()
                .semesterNumber(request.semesterNumber())
                .semesterName(request.semesterName().trim())
                .description(request.description())
                .course(course)
                .isActive(true)
                .isDeleted(false)
                .build();

        return mapToResponse(semesterRepository.save(semester));
    }

    // UPDATE
    public SemesterResponse updateSemester(
            Long semesterId,
            SemesterUpdateRequest request
    ) {

        Semester semester = getActiveSemester(semesterId);

        Course course = getValidCourse(request.courseId());

        validateSemesterNumber(
                course.getCourseId(),
                request.semesterNumber(),
                semesterId
        );

        if (request.semesterNumber() > course.getTotalSemesters()) {
            throw new IllegalArgumentException(
                    "Semester number cannot exceed the course's total semesters"
            );
        }

        semester.setSemesterNumber(request.semesterNumber());
        semester.setSemesterName(request.semesterName().trim());
        semester.setDescription(request.description());
        semester.setIsActive(request.isActive());
        semester.setCourse(course);
        semester.setUpdatedAt(LocalDateTime.now());

        return mapToResponse(semesterRepository.saveAndFlush(semester));
    }

    // GET BY ID
    @Transactional(readOnly = true)
    public SemesterResponse getSemesterById(Long semesterId) {

        return mapToResponse(getActiveSemester(semesterId));
    }

    // GET ALL WITH FILTERING AND PAGINATION
    @Transactional(readOnly = true)
    public Page<SemesterResponse> getSemesters(
            String keyword,
            Boolean active,
            Long courseId,
            Pageable pageable
    ) {

        String searchKeyword =
                (keyword == null || keyword.isBlank())
                        ? null
                        : keyword.trim();

        return semesterRepository.searchSemesters(
                searchKeyword,
                active,
                courseId,
                pageable
        ).map(this::mapToResponse);
    }

    // SOFT DELETE
    public void deleteSemester(Long semesterId) {

        Semester semester = getActiveSemester(semesterId);

        semester.setIsDeleted(true);

        semesterRepository.save(semester);
    }

    // RESTORE
    public SemesterResponse restoreSemester(Long semesterId) {

        Semester semester = semesterRepository.findById(semesterId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Semester not found")
                );

        if (!Boolean.TRUE.equals(semester.getIsDeleted())) {
            throw new IllegalArgumentException("Semester is not deleted");
        }

        Course course = getValidCourse(
                semester.getCourse().getCourseId()
        );

        validateSemesterNumber(
                course.getCourseId(),
                semester.getSemesterNumber(),
                semesterId
        );

        semester.setCourse(course);
        semester.setIsDeleted(false);

        return mapToResponse(semesterRepository.saveAndFlush(semester));
    }

    // GET ACTIVE SEMESTER
    @Transactional(readOnly = true)
    public Semester getActiveSemester(Long semesterId) {

        return semesterRepository
                .findBySemesterIdAndIsDeletedFalse(semesterId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Semester not found")
                );
    }

    // VALIDATE COURSE
    private Course getValidCourse(Long courseId) {

        Course course = courseService.getActiveCourse(courseId);

        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot assign semester to an inactive course"
            );
        }

        return course;
    }

    // CHECK DUPLICATE SEMESTER NUMBER
    private void validateSemesterNumber(
            Long courseId,
            Integer semesterNumber,
            Long semesterId
    ) {

        boolean exists;

        if (semesterId == null) {
            exists = semesterRepository
                    .existsByCourseCourseIdAndSemesterNumberAndIsDeletedFalse(
                            courseId,
                            semesterNumber
                    );
        } else {
            exists = semesterRepository
                    .existsByCourseCourseIdAndSemesterNumberAndIsDeletedFalseAndSemesterIdNot(
                            courseId,
                            semesterNumber,
                            semesterId
                    );
        }

        if (exists) {
            throw new IllegalArgumentException(
                    "This semester number already exists for the selected course"
            );
        }
    }

    // ENTITY TO RESPONSE
    private SemesterResponse mapToResponse(Semester semester) {

        Course course = semester.getCourse();

        return new SemesterResponse(
                semester.getSemesterId(),
                semester.getSemesterNumber(),
                semester.getSemesterName(),
                semester.getDescription(),
                semester.getIsActive(),
                course.getCourseId(),
                course.getCourseName(),
                course.getCourseCode(),
                enrollmentRepository.countBySemesterSemesterIdAndStatusAndIsDeletedFalse(semester.getSemesterId(), EnrollmentStatus.ACTIVE),
                semester.getCreatedAt(),
                semester.getUpdatedAt()
        );
    }
}